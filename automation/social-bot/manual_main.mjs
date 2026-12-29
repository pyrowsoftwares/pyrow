/**
 * manual_main.mjs — PyRow Manual Social Post Queue Publisher
 *
 * Publishes user-uploaded images and captions from `manual_social_posts`
 * to LinkedIn and/or Instagram via the Buffer GraphQL API.
 *
 * Env:
 *   SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY
 *   BUFFER_ACCESS_TOKEN
 *   BUFFER_LINKEDIN_CHANNEL_ID
 *   BUFFER_INSTAGRAM_CHANNEL_ID
 *   BUFFER_POST_MODE          (default: shareNow)
 *   TARGET_POST_ID            (optional: publish one specific row by UUID)
 *   DRY_RUN                   ('true' skips Buffer post & Supabase update)
 */

import { createClient } from '@supabase/supabase-js';
import { readFileSync, existsSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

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

const ENV = process.env;
const DRY_RUN = ENV.DRY_RUN === 'true';
const TARGET_POST_ID = (ENV.TARGET_POST_ID || '').trim();
const SUPABASE_URL = ENV.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = ENV.SUPABASE_SERVICE_ROLE_KEY;
const BUFFER_TOKEN = ENV.BUFFER_ACCESS_TOKEN;
const BUFFER_LINKEDIN_ID = ENV.BUFFER_LINKEDIN_CHANNEL_ID;
const BUFFER_INSTAGRAM_ID = ENV.BUFFER_INSTAGRAM_CHANNEL_ID;
const BUFFER_MODE = ENV.BUFFER_POST_MODE || 'shareNow';

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('❌  Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
  global: { headers: { Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}` } },
});

function getNowISTParts() {
  const now = new Date();
  const ist = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
  const iso = ist.toISOString();
  return {
    date: iso.slice(0, 10),
    time: iso.slice(11, 16), // HH:MM in 24h IST
  };
}

function getTodayIST() {
  return getNowISTParts().date;
}

async function fetchDuePosts() {
  if (TARGET_POST_ID) {
    const { data, error } = await supabase
      .from('manual_social_posts')
      .select('*')
      .eq('id', TARGET_POST_ID)
      .single();
    if (error) throw new Error(`Supabase fetch error for ${TARGET_POST_ID}: ${error.message}`);
    return data ? [data] : [];
  }

  const { date: todayIst, time: nowTimeIst } = getNowISTParts();
  const { data, error } = await supabase
    .from('manual_social_posts')
    .select('*')
    .eq('status', 'pending')
    .lte('scheduled_date', todayIst)
    .order('scheduled_date', { ascending: true })
    .order('scheduled_time', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) throw new Error(`Supabase fetch error: ${error.message}`);
  const rows = data || [];
  return rows.filter((r) => {
    const postTime = (r.scheduled_time || '09:00').slice(0, 5);
    return r.scheduled_date < todayIst || (r.scheduled_date === todayIst && postTime <= nowTimeIst);
  });
}

function buildManualCaption(row) {
  const parts = [];
  if (row.caption && row.caption.trim()) parts.push(row.caption.trim());
  if (row.hashtags && row.hashtags.trim()) parts.push(row.hashtags.trim());
  return parts.join('\n\n').trim();
}

async function bufferPost(channelId, imageUrls, caption, isInstagram = false, retryAttempt = 0) {
  const urls = Array.isArray(imageUrls) ? imageUrls.filter(Boolean) : [imageUrls].filter(Boolean);
  const mutation = `
    mutation CreatePost($input: CreatePostInput!) {
      createPost(input: $input) {
        ... on PostActionSuccess {
          post {
            id
            status
          }
        }
        ... on InvalidInputError { message }
        ... on UnauthorizedError { message }
        ... on LimitReachedError { message }
        ... on UnexpectedError { message }
        ... on RestProxyError { message }
      }
    }
  `;

  const attemptText = retryAttempt === 0 ? caption : `${caption}\n\n${'·'.repeat(retryAttempt)}`;

  const input = {
    channelId,
    mode: BUFFER_MODE,
    needsApproval: false,
    schedulingType: 'automatic',
    text: attemptText,
    assets: urls.map((u) => ({ image: { url: u } })),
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
  if (!resp.ok) throw new Error(`Buffer HTTP error ${resp.status}: ${JSON.stringify(json)}`);
  if (json.errors?.length) {
    throw new Error(`Buffer GraphQL error: ${json.errors.map((e) => e.message).join(', ')}`);
  }

  const payload = json.data?.createPost;
  if (payload?.message) {
    if (payload.message.includes('already got this one') && retryAttempt < 2) {
      return bufferPost(channelId, urls, caption, isInstagram, retryAttempt + 1);
    }
    throw new Error(`Buffer Action error: ${payload.message}`);
  }

  const postId = payload?.post?.id || null;
  console.log(`[Buffer] ✅ Posted (${urls.length} image(s)) to ${isInstagram ? 'Instagram' : 'LinkedIn'} → ID: ${postId}`);
  return postId;
}

async function publishPost(row) {
  const imageUrls =
    Array.isArray(row.image_urls) && row.image_urls.filter(Boolean).length > 0
      ? row.image_urls.filter(Boolean)
      : row.image_url
        ? [row.image_url]
        : [];

  console.log(`\n→ Post: ${row.title || row.id} | Scheduled: ${row.scheduled_date} ${(row.scheduled_time || '09:00').slice(0, 5)} IST`);
  console.log(`→ Slides (${imageUrls.length}): ${imageUrls.join(', ')}`);

  const platforms = Array.isArray(row.platforms) && row.platforms.length > 0
    ? row.platforms
    : ['linkedin', 'instagram'];
  const fullCaption = buildManualCaption(row);

  if (imageUrls.length === 0) throw new Error('Manual post is missing image_url / image_urls');
  if (!fullCaption) throw new Error('Manual post is missing caption');

  let linkedinId = null;
  let instagramId = null;

  if (DRY_RUN) {
    console.log('⏭  DRY RUN — skipping Buffer publish and Supabase update.');
    return;
  }

  try {
    if (!BUFFER_TOKEN) throw new Error('Missing BUFFER_ACCESS_TOKEN');

    if (platforms.includes('linkedin')) {
      if (!BUFFER_LINKEDIN_ID) throw new Error('Missing BUFFER_LINKEDIN_CHANNEL_ID');
      linkedinId = await bufferPost(BUFFER_LINKEDIN_ID, imageUrls, fullCaption, false);
    }

    if (platforms.includes('instagram')) {
      if (!BUFFER_INSTAGRAM_ID) throw new Error('Missing BUFFER_INSTAGRAM_CHANNEL_ID');
      instagramId = await bufferPost(BUFFER_INSTAGRAM_ID, imageUrls, fullCaption, true);
    }

    const { error: updErr } = await supabase
      .from('manual_social_posts')
      .update({
        status: 'completed',
        buffer_linkedin_id: linkedinId,
        buffer_instagram_id: instagramId,
        published_at: new Date().toISOString(),
        error_message: null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', row.id);

    if (updErr) throw new Error(`Supabase update error: ${updErr.message}`);
    console.log(`✅  Manual post ${row.id} published and marked completed!`);
  } catch (err) {
    await supabase
      .from('manual_social_posts')
      .update({
        status: 'failed',
        error_message: err.message,
        updated_at: new Date().toISOString(),
      })
      .eq('id', row.id);
    throw err;
  }
}

async function run() {
  const { date, time } = getNowISTParts();
  console.log('\n═══════════════════════════════════════════════════');
  console.log('  PyRow Manual Social Queue — Auto-Post Runner');
  console.log(`  Mode: ${DRY_RUN ? '🧪 DRY RUN' : '🚀 LIVE'} | Now (IST): ${date} ${time}`);
  console.log('═══════════════════════════════════════════════════\n');

  const duePosts = await fetchDuePosts();
  if (duePosts.length === 0) {
    console.log('ℹ️  No pending manual post due right now. Exiting cleanly.');
    return;
  }

  console.log(`📦 Found ${duePosts.length} due manual post(s) to publish.`);

  let failures = 0;
  for (const row of duePosts) {
    try {
      await publishPost(row);
    } catch (err) {
      failures += 1;
      console.error(`❌  Failed to publish manual post ${row.id}:`, err.message);
    }
  }

  if (failures > 0) {
    throw new Error(`${failures} of ${duePosts.length} due manual post(s) failed to publish.`);
  }
}

run().catch((err) => {
  console.error('\n❌  Manual social autopost failed:', err.message);
  process.exit(1);
});
