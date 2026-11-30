/**
 * main.mjs — PyRow Social Media Auto-Post Pipeline
 *
 * Flow:
 *  1. Fetch next "pending" row from Supabase social_content_calendar
 *  2. Generate AI image via Cloudflare Workers AI FLUX.1-schnell (free)
 *  3. Composite PyRow logo + headline text using sharp (creative_studio.mjs)
 *  4. Upload final PNG to Supabase Storage → get public URL
 *  5. Post via Buffer API (addToQueue) to LinkedIn + Instagram
 *  6. Mark row as "completed" in Supabase with image_url + buffer IDs
 *
 * DRY_RUN=true  → skips Buffer post, skips Supabase status update
 * DRY_RUN=false → full live run
 */

import { createClient } from '@supabase/supabase-js';
import { readFileSync, writeFileSync, unlinkSync, existsSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { compositeAd } from './creative_studio.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ── Auto-load .env ────────────────────────────────────────────────────────────
function loadEnv() {
  const envPath = path.join(__dirname, '.env');
  if (!existsSync(envPath)) return;
  const lines = readFileSync(envPath, 'utf-8').split(/\r?\n/);
  for (const line of lines) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const idx = t.indexOf('=');
    if (idx < 0) continue;
    const key = t.slice(0, idx).trim();
    const val = t.slice(idx + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  }
}
loadEnv();

// ── Load env ─────────────────────────────────────────────────────────────────
const ENV = process.env;
const DRY_RUN = ENV.DRY_RUN === 'true';

const SUPABASE_URL = ENV.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = ENV.SUPABASE_SERVICE_ROLE_KEY;
const CF_ACCOUNT_ID = ENV.CLOUDFLARE_ACCOUNT_ID;
const CF_TOKEN = ENV.CLOUDFLARE_API_TOKEN;
const BUFFER_TOKEN = ENV.BUFFER_ACCESS_TOKEN;
const BUFFER_LINKEDIN_ID = ENV.BUFFER_LINKEDIN_CHANNEL_ID;
const BUFFER_INSTAGRAM_ID = ENV.BUFFER_INSTAGRAM_CHANNEL_ID;
const BUFFER_MODE = ENV.BUFFER_POST_MODE || 'addToQueue';

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('❌  Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}
if (!CF_ACCOUNT_ID || !CF_TOKEN) {
  console.error('❌  Missing CLOUDFLARE_ACCOUNT_ID or CLOUDFLARE_API_TOKEN');
  process.exit(1);
}

// ── Supabase client ───────────────────────────────────────────────────────────
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
  global: { headers: { Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}` } },
});

// ── Step 1: Fetch next pending row ────────────────────────────────────────────
async function fetchPendingRow() {
  const { data, error } = await supabase
    .from('social_content_calendar')
    .select('*')
    .eq('status', 'pending')
    .order('day_number', { ascending: true })
    .limit(1)
    .single();

  if (error) throw new Error(`Supabase fetch error: ${error.message}`);
  if (!data) throw new Error('No pending rows found in social_content_calendar');
  return data;
}

// ── Step 2: Generate FLUX image via Cloudflare Workers AI ────────────────────
// Tailor FLUX scene to match the specific template layout of the day
function buildPyRowPrompt(row) {
  const style = String(row.ad_style || '').toLowerCase();
  const day = (Number(row.day_number) || 1);

  if (style.includes('split') || style.includes('comparison')) {
    // Template 2: Dramatic dual atmosphere for comparison layout
    return `Dark luxury tech studio, cinematic dual lighting with subtle amber glow on left and vibrant neon purple and cyan raytracing on right, sleek reflective black glass desk, minimal composition, 8k resolution, Octane render, photorealistic, no text, no letters, no logos, no watermarks, no people`;
  }

  if (style.includes('cyber') || style.includes('glassmorphic')) {
    // Template 3: Cyber SaaS / Linear dark aesthetic with glowing 3D nodes
    return `Futuristic 3D luxury tech digital art of floating crystalline geometric glass nodes, illuminated by vibrant glowing neon purple, ultraviolet and electric cyan laser lines, dark obsidian reflective surface, volumetric lighting, Octane render, 8k, Unreal Engine 5 aesthetic, photorealistic, no text, no letters, no logos, no watermarks, no people`;
  }

  if (style.includes('checklist') || style.includes('audit')) {
    // Template 6: Luxury corporate boardroom with warm ambient skyline reflection
    return `Modern luxury corporate executive glass boardroom at sunset, soft violet ambient reflections, clean reflective conference table, floor-to-ceiling glass windows overlooking skyscraper skyline, shallow depth of field, 8k, commercial photography, no text, no logos, no people`;
  }

  if (style.includes('metric') || style.includes('callout') || style.includes('stat')) {
    // Template 5: 3D isometric glowing tech grid with laser beams
    return `Futuristic 3D isometric glowing tech grid with luminous purple laser rays and cyan light pulses, dark glossy obsidian floor, volumetric light reflections, Octane render, 8k resolution, luxury tech commercial visual, no text, no logos, no people`;
  }

  if (style.includes('quote') || style.includes('insight')) {
    // Template 7: Minimalist luxury dark studio with purple rim lighting
    return `Minimalist luxury dark studio with dramatic neon purple rim lighting and deep obsidian reflective surface, subtle volumetric violet smoke aura, clean center composition, 8k, cinematic lighting, no text, no letters, no logos, no people`;
  }

  if (style.includes('matrix') || style.includes('quadrant')) {
    // Template 8: Futuristic 3D datacenter core
    return `Futuristic 3D glowing datacenter server core module, luminous violet and electric cyan fiber optic pathways, dark obsidian environment, Unreal Engine 5, 8k, raytracing, no text, no logos, no people`;
  }

  if (style.includes('blueprint') || style.includes('tech')) {
    // Template 4: High-tech architectural schematic / isometric infrastructure
    return `Futuristic 3D isometric glowing tech architecture blueprint, floating glass crystal circuit modules, illuminated by neon purple and deep cyan fiber optics, dark obsidian luxury background, cinematic raytracing, Octane render, 8k, no text, no letters, no logos, no people`;
  }

  // Template 1 / Default (executive_strategy): Sunlit golden-hour modern startup workspace
  return `Modern high-end startup office workspace at golden hour, commercial advertising photography. On the right side of the clean white desk sits a sleek modern laptop with glowing purple screen, coffee mug, and indoor green plant. Large floor-to-ceiling windows show a stunning modern city skyline bathed in warm sunset golden light. The left side of the scene has clean open sunlit space with soft morning light, ultra-realistic 8K, luxury corporate aesthetic, shallow depth of field, sharp focus, clean composition, no text, no letters, no logos on desk, no people, no watermarks`;
}

async function generateFluxImage(row) {
  const fullPrompt = buildPyRowPrompt(row);
  console.log(`[FLUX] Prompt: "${fullPrompt.substring(0, 110)}..."`);

  const url = `https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/ai/run/@cf/black-forest-labs/flux-1-schnell`;

  const resp = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${CF_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ prompt: fullPrompt }),
  });

  if (!resp.ok) {
    const txt = await resp.text();
    throw new Error(`Cloudflare AI error ${resp.status}: ${txt}`);
  }

  const json = await resp.json();

  // Cloudflare returns: { result: { image: "<base64>" }, success: true }
  const b64 = json?.result?.image;
  if (!b64) throw new Error(`No image in Cloudflare response: ${JSON.stringify(json).substring(0, 200)}`);

  console.log(`[FLUX] ✅ Image received (${b64.length} base64 chars)`);
  return b64; // base64 string
}

// ── Step 3: Composite ad creative ────────────────────────────────────────────
async function buildAdCreative(row, fluxBase64) {
  const outPath = path.join(__dirname, `day_${row.day_number}_ad.png`);

  await compositeAd({
    fluxImageData: fluxBase64,
    headlineMain: row.headline_main || 'Scale Your Business',
    headlineHighlight: row.headline_highlight || 'with PyRow',
    slogan: row.slogan || 'Smart automation for modern teams',
    ctaBadge: row.cta_badge || '🚀 Book a Free Demo',
    category: row.category || 'Enterprise Tech',
    adStyle: row.ad_style || 'executive_strategy',
    dayNumber: row.day_number,
    outputPath: outPath,
  });

  return outPath;
}

// ── Step 4: Upload to Supabase Storage ───────────────────────────────────────
async function uploadToSupabase(localPath, dayNumber) {
  const fileName = `posts/day_${dayNumber}_${Date.now()}.png`;
  const fileBuffer = readFileSync(localPath);

  const { data, error } = await supabase.storage
    .from('social_assets')
    .upload(fileName, fileBuffer, {
      contentType: 'image/png',
      upsert: true,
    });

  if (error) throw new Error(`Supabase upload error: ${error.message}`);

  const { data: pub } = supabase.storage
    .from('social_assets')
    .getPublicUrl(fileName);

  const publicUrl = pub.publicUrl;
  console.log(`[Supabase] ✅ Uploaded → ${publicUrl}`);
  return publicUrl;
}

// ── Step 5a: Post via Buffer GraphQL API ──────────────────────────────────────
async function bufferPost(channelId, imageUrl, caption, isInstagram = false, retryAttempt = 0) {
  const mutation = `
    mutation CreatePost($input: CreatePostInput!) {
      createPost(input: $input) {
        ... on PostActionSuccess {
          post {
            id
            status
          }
        }
        ... on InvalidInputError {
          message
        }
        ... on UnauthorizedError {
          message
        }
        ... on LimitReachedError {
          message
        }
        ... on UnexpectedError {
          message
        }
        ... on RestProxyError {
          message
        }
      }
    }
  `;

  // Prevent Buffer duplicate post spam filter on Redos / Reposts:
  const symList = ['·', '✦', '⚡', '✨', '🔹', '▫️', '🚀', '💡'];
  const randSym = symList[Math.floor(Math.random() * symList.length)];
  const attemptText = retryAttempt === 0 ? `${caption}\n\n${randSym}` : `${caption}\n\n${randSym} ${'·'.repeat(retryAttempt + 1)}`;

  const input = {
    channelId,
    mode: BUFFER_MODE || 'shareNow',
    needsApproval: false,
    schedulingType: 'automatic',
    text: attemptText,
    assets: [
      {
        image: {
          url: imageUrl,
        },
      },
    ],
  };

  if (isInstagram) {
    input.metadata = {
      instagram: {
        type: 'post',
        shouldShareToFeed: true,
      },
    };
  }

  const resp = await fetch('https://api.buffer.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${BUFFER_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query: mutation, variables: { input } }),
  });

  const json = await resp.json();
  if (!resp.ok) {
    throw new Error(`Buffer HTTP error ${resp.status}: ${JSON.stringify(json)}`);
  }
  if (json.errors && json.errors.length > 0) {
    throw new Error(`Buffer GraphQL error: ${json.errors.map((e) => e.message).join(', ')}`);
  }

  const payload = json.data?.createPost;
  if (payload?.message) {
    if (payload.message.includes('already got this one') && retryAttempt < 3) {
      console.log(`[Buffer] Duplicate detected, auto-retrying with variation ${retryAttempt + 1}...`);
      return bufferPost(channelId, imageUrl, caption, isInstagram, retryAttempt + 1);
    }
    throw new Error(`Buffer Action error: ${payload.message}`);
  }

  const postId = payload?.post?.id || null;
  console.log(`[Buffer] ✅ Dispatched to channel ${channelId} (status: ${payload?.post?.status || 'sent'}) → post ID: ${postId}`);
  return postId;
}

async function postToBothChannels(imageUrl, caption) {
  if (!BUFFER_TOKEN || !BUFFER_LINKEDIN_ID || !BUFFER_INSTAGRAM_ID) {
    throw new Error('Missing Buffer credentials in .env');
  }

  const [liId, igId] = await Promise.all([
    bufferPost(BUFFER_LINKEDIN_ID, imageUrl, caption, false),
    bufferPost(BUFFER_INSTAGRAM_ID, imageUrl, caption, true),
  ]);

  return { linkedinUpdateId: liId, instagramUpdateId: igId };
}

// ── Step 6: Update Supabase row ───────────────────────────────────────────────
async function markCompleted(rowId, imageUrl, linkedinUpdateId, instagramUpdateId) {
  const { error } = await supabase
    .from('social_content_calendar')
    .update({
      status: 'completed',
      image_url: imageUrl,
      published_at: new Date().toISOString(),
      buffer_linkedin_id: linkedinUpdateId,
      buffer_instagram_id: instagramUpdateId,
      updated_at: new Date().toISOString(),
    })
    .eq('id', rowId);

  if (error) throw new Error(`Supabase update error: ${error.message}`);
  console.log(`[Supabase] ✅ Row ${rowId} marked completed`);
}

// ── Cleanup temp file ─────────────────────────────────────────────────────────
function cleanup(filePath) {
  try {
    if (existsSync(filePath)) unlinkSync(filePath);
  } catch (_) { }
}

// ── MAIN ──────────────────────────────────────────────────────────────────────
async function run() {
  console.log('\n═══════════════════════════════════════════════════');
  console.log('  PyRow Social Bot — Daily Post Pipeline');
  console.log(`  Mode: ${DRY_RUN ? '🧪 DRY RUN (no live posts)' : '🚀 LIVE'}`);
  console.log('═══════════════════════════════════════════════════\n');

  // 1. Fetch pending row
  console.log('[1/6] Fetching next pending row from Supabase...');
  const row = await fetchPendingRow();
  console.log(`      → Day ${row.day_number}: "${row.headline_main}" | category: ${row.category}`);

  // 2. Generate FLUX image
  console.log('\n[2/6] Generating AI image via Cloudflare FLUX.1 (PyRow Brand Aesthetics)...');
  const fluxBase64 = await generateFluxImage(row);

  // 3. Build ad creative
  console.log('\n[3/6] Compositing PyRow ad creative (logo + text)...');
  let localPath;
  try {
    localPath = await buildAdCreative(row, fluxBase64);
    console.log(`      → Saved to: ${localPath}`);
  } catch (err) {
    throw new Error(`Creative compositing failed: ${err.message}`);
  }

  // 4. Upload to Supabase Storage
  console.log('\n[4/6] Uploading to Supabase Storage...');
  const publicImageUrl = await uploadToSupabase(localPath, row.day_number);

  // 5. Post via Buffer (or skip on dry run)
  let linkedinUpdateId = null;
  let instagramUpdateId = null;

  if (DRY_RUN) {
    console.log('\n[5/6] ⏭  DRY RUN — skipping Buffer post');
    console.log(`      → Image URL would be: ${publicImageUrl}`);
  } else {
    console.log('\n[5/6] Posting via Buffer to LinkedIn + Instagram...');
    const caption = buildCaption(row);
    ({ linkedinUpdateId, instagramUpdateId } = await postToBothChannels(publicImageUrl, caption));
  }

  // 6. Mark completed (skip on dry run)
  if (DRY_RUN) {
    console.log('\n[6/6] ⏭  DRY RUN — skipping Supabase status update');
  } else {
    console.log('\n[6/6] Marking row as completed in Supabase...');
    await markCompleted(row.id, publicImageUrl, linkedinUpdateId, instagramUpdateId);
  }

  // Cleanup local file (only on live run)
  if (!DRY_RUN) {
    cleanup(localPath);
  }

  console.log('\n═══════════════════════════════════════════════════');
  console.log(`  ✅  Day ${row.day_number} ${DRY_RUN ? '(dry run)' : 'LIVE'} complete!`);
  console.log(`  📸  Image: ${publicImageUrl}`);
  if (!DRY_RUN) {
    console.log(`  💼  LinkedIn update: ${linkedinUpdateId}`);
    console.log(`  📸  Instagram update: ${instagramUpdateId}`);
  }
  console.log('═══════════════════════════════════════════════════\n');
}

// ── Caption builder ───────────────────────────────────────────────────────────
function buildCaption(row) {
  const parts = [];

  // Main message
  if (row.headline_main) parts.push(`${row.headline_main} ${row.headline_highlight || ''}`);
  if (row.slogan) parts.push(`\n${row.slogan}`);

  parts.push('\n');

  // Caption body
  if (row.caption) parts.push(row.caption);

  parts.push('\n');

  // CTA
  if (row.cta_badge) parts.push(`👉 ${row.cta_badge}`);
  parts.push('\n🌐 pyrow.in  |  📧 hello@pyrow.in');

  // Hashtags
  if (row.hashtags) parts.push(`\n\n${row.hashtags}`);

  return parts.join('\n').trim();
}

// ── Run ───────────────────────────────────────────────────────────────────────
run().catch(err => {
  console.error('\n❌  Pipeline failed:', err.message);
  process.exit(1);
});
