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
  const day = Number(row.day_number) || 1;
  const weekIdx = Math.floor((day - 1) / 7) % 4;
  const studioFrame = 'centered 3D commercial product photography on dark obsidian studio pedestal, dramatic neon purple and emerald-cyan rim lighting, clean dark background at top and bottom, ultra-realistic 8K, Octane render, no text, no letters, no words, no logos, no watermarks, no people';

  if (style.includes('split') || style.includes('comparison')) {
    const scenes = [
      'Sleek modern touchscreen POS billing terminal with thermal receipt printer on dark glass counter',
      'Modern dual-screen enterprise ERP workstation on dark obsidian desk with glowing purple and cyan accents',
      'Sleek black tablet and smartphone displaying clean geometric UI cards on dark studio surface',
      'Minimalist dark hardware payment terminal and laptop side-by-side on glowing purple podium',
    ];
    return `${scenes[weekIdx]}, ${studioFrame}`;
  }
  if (style.includes('cyber') || style.includes('glassmorphic')) {
    const scenes = [
      'Glowing 3D laptop on dark stone pedestal surrounded by four floating neon purple and cyan glass app icon cards',
      'Futuristic 3D smartphone floating above dark obsidian surface with glowing WhatsApp-style chat bubbles and AI bot orb',
      '3D holographic analytics cube hovering above sleek dark laptop with rising neon emerald growth bars',
      'Floating crystalline 3D automation nodes connected by glowing purple and cyan fiber-optic lines',
    ];
    return `${scenes[weekIdx]}, ${studioFrame}`;
  }
  if (style.includes('checklist') || style.includes('audit')) {
    const scenes = [
      'Sleek modern laptop and iPhone side-by-side showcasing clean purple e-commerce product cards on dark studio desk',
      'Minimalist dark glass tablet showing clean UI wireframes with glowing purple and emerald accents',
      'Modern ultrawide curved monitor on dark matte desk with subtle purple ambient backlighting',
      'Sleek dark aluminum laptop angled at 30 degrees with glowing purple screen reflection on obsidian surface',
    ];
    return `${scenes[weekIdx]}, ${studioFrame}`;
  }
  if (style.includes('metric') || style.includes('stat')) {
    const scenes = [
      '3D glowing ascending bar chart and neon cyan arrow rising behind a sleek dark laptop on obsidian pedestal',
      'Futuristic 3D speedometer gauge and glowing emerald-purple light trails in dark studio',
      'Sleek dark smartphone and laptop with 3D glowing upward growth curve hovering above',
      'Abstract 3D precision purple and cyan glass ribbons sweeping upward in dark studio space',
    ];
    return `${scenes[weekIdx]}, ${studioFrame}`;
  }
  if (style.includes('blueprint') || style.includes('tech')) {
    const scenes = [
      'Isometric 3D glowing glass cloud server modules connected by neon purple and cyan laser pathways',
      'Sleek dark laptop connected to floating 3D database and API shield icons on obsidian surface',
      'Futuristic 3D architectural tech blueprint grid with glowing violet circuit lines on dark slate',
      'Modern dark server rack core with luminous purple and electric cyan optical fiber glow',
    ];
    return `${scenes[weekIdx]}, ${studioFrame}`;
  }
  if (style.includes('quote') || style.includes('insight')) {
    const scenes = [
      'Sleek touchscreen retail POS terminal with coffee cup in warm-dark luxury cafe background',
      'Minimalist dark brushed-metal desk with sleek closed laptop and glowing purple ambient spotlight',
      'Modern executive dark marble desk with tablet, stylus, and subtle violet rim lighting',
      'Luxury dark architectural studio podium with glowing purple glass prism centerpiece',
    ];
    return `${scenes[weekIdx]}, ${studioFrame}`;
  }
  const execScenes = [
    'Modern luxury startup office desk at golden hour with sleek laptop, coffee mug, and indoor plant overlooking city skyline',
    'Sleek 3D laptop on circular dark stone pedestal with glowing purple screen and subtle cyan studio rim light',
    'Bright sunlit founder studio desk with aluminum laptop, ceramic cup, and modern glass partition',
    'Contemporary executive workspace at sunset with sleek laptop, warm amber light, and panoramic city view',
  ];
  return `${execScenes[weekIdx]}, ultra-realistic 8K, commercial photography, no text, no letters, no logos, no watermarks, no people`;
}

async function generateCreativeBrief(row) {
  const apiKey = ENV.OPENROUTER_API_KEY;
  if (!apiKey) return null;
  try {
    const sys = `You are a senior Creative Art Director for PyRow (an enterprise software, AI automation, POS, and growth agency). Given a social post topic, output ONLY valid JSON (no markdown) with:
- "short_headline_1": punchy 2-4 word white headline (MAX 22 chars, complete words, NO ellipsis)
- "short_headline_2": punchy 2-4 word gradient headline (MAX 22 chars, complete words, NO ellipsis)
- "short_slogan": crisp 1-line subheadline (MAX 55 chars, complete sentence, NO ellipsis)
- "short_cta": punchy 2-3 word button text (MAX 20 chars, e.g. "Book Live Demo", "Upgrade Your Site")
- "flux_scene_prompt": a 30-45 word futuristic, highly innovative 3D commercial product render on a dark obsidian studio pedestal — featuring levitating sleek tech devices, glowing holographic glass orbits, rising 3D neon purple & emerald-cyan light arrows, or interconnected floating 3D nodes, filling 75% of the frame with dynamic depth and energy. NEVER use plain static boxes, plain server racks, dashboards, landing pages, or words. Always end with "abstract glowing aura, no text, no letters, no words, no numbers, no logos, no watermarks, no people"
- "metric_1_val": short stat (e.g. "98/100", "0.8s", "30s", "3x")
- "metric_1_lbl": 2-word label (e.g. "Speed Score")
- "metric_2_val": short stat (e.g. "+42%", "100%")
- "metric_2_lbl": 2-word label (e.g. "Conversion Lift")
- "pill_1_val": short stat
- "pill_1_lbl": 2-word label
- "pill_2_val": short stat
- "pill_2_lbl": 2-word label`;
    const usr = `Topic: ${row.headline_main} ${row.headline_highlight || ''}\nCategory: ${row.category}\nSlogan: ${row.slogan}`;
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: ENV.OPENROUTER_MODEL || 'openrouter/free',
        messages: [{ role: 'system', content: sys }, { role: 'user', content: usr }],
        temperature: 0.7,
      }),
    });
    const json = await res.json();
    const raw = json?.choices?.[0]?.message?.content || '';
    const match = raw.match(/\{[\s\S]*\}/);
    if (!match) return null;
    const parsed = JSON.parse(match[0]);
    console.log(`[ArtDirector] ✅ Generated unique brief for Day #${row.day_number}`);
    return parsed;
  } catch (err) {
    console.warn('[ArtDirector] Fallback to static theme:', err.message);
    return null;
  }
}

async function generateFluxImage(row, aiBrief) {
  const fullPrompt = aiBrief?.flux_scene_prompt || buildPyRowPrompt(row);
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
async function buildAdCreative(row, fluxBase64, aiBrief) {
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
    aiBrief,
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

  let publicImageUrl = row.image_url;
  let localPath = null;

  if (publicImageUrl) {
    console.log(`\n[2-4/6] Using existing verified image_url: ${publicImageUrl}`);
  } else {
    // 2. AI Creative Art Director + FLUX image
    console.log('\n[2/6] Designing unique creative brief (OpenRouter) & generating FLUX.1 scene...');
    const aiBrief = await generateCreativeBrief(row);
    const fluxBase64 = await generateFluxImage(row, aiBrief);

    // 3. Build ad creative
    console.log('\n[3/6] Compositing PyRow ad creative (logo + text)...');
    try {
      localPath = await buildAdCreative(row, fluxBase64, aiBrief);
      console.log(`      → Saved to: ${localPath}`);
    } catch (err) {
      throw new Error(`Creative compositing failed: ${err.message}`);
    }

    // 4. Upload to Supabase Storage
    console.log('\n[4/6] Uploading to Supabase Storage...');
    publicImageUrl = await uploadToSupabase(localPath, row.day_number);
  }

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
  parts.push('\n🌐 pyrow.in  |  📧 support@pyrow.in');

  // Hashtags
  if (row.hashtags) parts.push(`\n\n${row.hashtags}`);

  return parts.join('\n').trim();
}

// ── Run ───────────────────────────────────────────────────────────────────────
run().catch(err => {
  console.error('\n❌  Pipeline failed:', err.message);
  process.exit(1);
});
