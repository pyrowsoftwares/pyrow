/**
 * creative_studio.mjs — PyRow Agency-Grade 1080x1080 Showcase Suite
 *
 * Matches PyRow's signature dark-obsidian & neon purple/emerald product showcase aesthetic:
 *  - Top Header: Official PyRow Icon + Wordmark (left) & Category Pill (right)
 *  - Hero Headline: Bold White Line 1 + Purple-to-Emerald/Cyan Gradient Line 2 + Slogan
 *  - Centerpiece: FLUX.1-schnell 3D Product/Tech Studio Render blended with smooth dark vignettes
 *  - 2 Metric / Trust Pills + Glowing Gradient CTA Button + pyrow.in | +91 73581 63590 Footer
 */

import sharp from 'sharp';
import { readFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ICON_PATH = path.join(__dirname, 'assets', 'pyrow-icon-transparent.png');

const W = 1080;
const H = 1080;

function stripEmojis(str) {
  return String(str ?? '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{1F000}-\u{1F2FF}\u{2600}-\u{27BF}]/gu, '')
    .replace(/[\uD800-\uDFFF]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function esc(str) {
  return stripEmojis(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function truncate(text, maxChars) {
  const s = stripEmojis(text);
  if (s.length <= maxChars) return s;
  return s.slice(0, maxChars - 1).trim() + '…';
}

function wrapToLines(text, maxCharsPerLine, maxLines = 2) {
  const words = stripEmojis(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (test.length <= maxCharsPerLine) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

const THEMES = {
  executive_strategy: {
    gradStart: '#A855F7',
    gradEnd: '#10B981',
    pillBorder: '#8B5CF6',
    ctaStart: '#7C3AED',
    ctaEnd: '#06B6D4',
    m1Val: '100%',
    m1Lbl: 'Client Focus',
    m2Val: 'Real Growth',
    m2Lbl: 'Real Results',
  },
  split_comparison: {
    gradStart: '#A855F7',
    gradEnd: '#34D399',
    pillBorder: '#10B981',
    ctaStart: '#7C3AED',
    ctaEnd: '#6366F1',
    m1Val: '0.8s',
    m1Lbl: 'Fast Execution',
    m2Val: '100% Cloud',
    m2Lbl: 'Zero Manual Chaos',
  },
  cyber_glassmorphic: {
    gradStart: '#C084FC',
    gradEnd: '#22D3EE',
    pillBorder: '#38BDF8',
    ctaStart: '#7C3AED',
    ctaEnd: '#22D3EE',
    m1Val: '30s',
    m1Lbl: 'Instant Response',
    m2Val: '24/7 AI',
    m2Lbl: 'Auto Lead Sync',
  },
  checklist_audit: {
    gradStart: '#A855F7',
    gradEnd: '#10B981',
    pillBorder: '#A855F7',
    ctaStart: '#6D28D9',
    ctaEnd: '#10B981',
    m1Val: '< 0.6s',
    m1Lbl: 'Load Speed',
    m2Val: '1-Click',
    m2Lbl: 'UPI & Billing',
  },
  metric_callout: {
    gradStart: '#C084FC',
    gradEnd: '#10B981',
    pillBorder: '#10B981',
    ctaStart: '#7C3AED',
    ctaEnd: '#10B981',
    m1Val: '98/100',
    m1Lbl: 'Speed Score',
    m2Val: '+42%',
    m2Lbl: 'Conversion Lift',
  },
  tech_blueprint: {
    gradStart: '#818CF8',
    gradEnd: '#22D3EE',
    pillBorder: '#38BDF8',
    ctaStart: '#4F46E5',
    ctaEnd: '#06B6D4',
    m1Val: '99.9%',
    m1Lbl: 'Cloud Uptime',
    m2Val: '100% IP',
    m2Lbl: 'Source Ownership',
  },
  bold_quote_insight: {
    gradStart: '#A855F7',
    gradEnd: '#34D399',
    pillBorder: '#A855F7',
    ctaStart: '#7C3AED',
    ctaEnd: '#8B5CF6',
    m1Val: '0.8s',
    m1Lbl: 'Fast Billing',
    m2Val: '100% Offline',
    m2Lbl: 'Reliable Sync',
  },
};

const WEEKLY_SCHEDULE = [
  'executive_strategy',
  'split_comparison',
  'cyber_glassmorphic',
  'checklist_audit',
  'metric_callout',
  'tech_blueprint',
  'bold_quote_insight',
];

function buildShowcaseSvg({ headlineMain, headlineHighlight, slogan, ctaBadge, category, theme }) {
  const line1 = truncate(headlineMain || 'Scale Your Business', 30);
  const line2 = truncate(headlineHighlight || 'With Custom Software', 30);
  const sub = truncate(slogan || 'Custom Websites, Apps, ERP & Growth Marketing under one Team', 68);
  const cat = esc((category || 'SOFTWARE & DIGITAL GROWTH').toUpperCase());
  const cta = esc(truncate(ctaBadge || 'Start Your Project', 32));

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <linearGradient id="topDark" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#060312" stop-opacity="0.98"/>
      <stop offset="68%" stop-color="#060312" stop-opacity="0.88"/>
      <stop offset="100%" stop-color="#060312" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="bottomDark" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#060312" stop-opacity="0"/>
      <stop offset="35%" stop-color="#060312" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="#05020E" stop-opacity="0.98"/>
    </linearGradient>
    <linearGradient id="hlGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${theme.gradStart}"/>
      <stop offset="100%" stop-color="${theme.gradEnd}"/>
    </linearGradient>
    <linearGradient id="ctaGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${theme.ctaStart}"/>
      <stop offset="100%" stop-color="${theme.ctaEnd}"/>
    </linearGradient>
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="10" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>

  <!-- Top & Bottom Dark Studio Vignettes + Radial Studio Glow -->
  <rect x="0" y="0" width="${W}" height="320" fill="url(#topDark)"/>
  <rect x="0" y="700" width="${W}" height="380" fill="url(#bottomDark)"/>

  <!-- Top Header: Wordmark + Category Pill -->
  <text x="122" y="84" font-family="'Segoe UI', 'Arial Black', sans-serif" font-size="38" font-weight="900" fill="#FFFFFF" letter-spacing="1.5">PYROW</text>
  <rect x="640" y="44" width="390" height="46" rx="23" fill="rgba(12, 8, 30, 0.9)" stroke="${theme.pillBorder}" stroke-width="1.8"/>
  <text x="835" y="73" font-family="'Segoe UI', Arial, sans-serif" font-size="14" font-weight="800" fill="#F1F5F9" text-anchor="middle" letter-spacing="1.2">${cat}</text>

  <!-- Hero 2-Line Headline & Subheadline -->
  <text x="${W / 2}" y="176" font-family="'Segoe UI', 'Arial Black', sans-serif" font-size="60" font-weight="900" fill="#FFFFFF" text-anchor="middle" letter-spacing="-1.2">${esc(line1)}</text>
  <text x="${W / 2}" y="244" font-family="'Segoe UI', 'Arial Black', sans-serif" font-size="58" font-weight="900" fill="url(#hlGrad)" text-anchor="middle" letter-spacing="-1.2">${esc(line2)}</text>
  <text x="${W / 2}" y="292" font-family="'Segoe UI', Arial, sans-serif" font-size="21" font-weight="700" fill="rgba(255,255,255,0.92)" text-anchor="middle">${esc(sub)}</text>

  <!-- Crisp Floating Callout Badges (Vector SVG, never blurry AI text) -->
  <g filter="url(#glow)">
    <rect x="745" y="340" width="275" height="66" rx="18" fill="rgba(10, 14, 30, 0.92)" stroke="${theme.gradEnd}" stroke-width="2"/>
  </g>
  <text x="882" y="369" font-family="'Segoe UI', Arial, sans-serif" font-size="20" font-weight="900" fill="${theme.gradEnd}" text-anchor="middle">${esc(theme.m1Val)}  ${esc(theme.m1Lbl)}</text>
  <text x="882" y="392" font-family="'Segoe UI', Arial, sans-serif" font-size="13" font-weight="700" fill="#CBD5E1" text-anchor="middle">VERIFIED PERFORMANCE</text>

  <g filter="url(#glow)">
    <rect x="60" y="645" width="270" height="64" rx="18" fill="rgba(10, 14, 30, 0.92)" stroke="${theme.pillBorder}" stroke-width="2"/>
  </g>
  <text x="195" y="674" font-family="'Segoe UI', Arial, sans-serif" font-size="19" font-weight="900" fill="#FFFFFF" text-anchor="middle">${esc(theme.m2Val)}</text>
  <text x="195" y="696" font-family="'Segoe UI', Arial, sans-serif" font-size="13" font-weight="700" fill="${theme.gradEnd}" text-anchor="middle">${esc(theme.m2Lbl.toUpperCase())}</text>

  <!-- 2 Metric / Trust Pills -->
  <rect x="145" y="766" width="375" height="68" rx="34" fill="rgba(12, 8, 28, 0.9)" stroke="${theme.pillBorder}" stroke-width="1.5"/>
  <text x="332" y="796" font-family="'Segoe UI', Arial, sans-serif" font-size="22" font-weight="900" fill="${theme.gradEnd}" text-anchor="middle">${esc(theme.p1Val || theme.m1Val)}</text>
  <text x="332" y="820" font-family="'Segoe UI', Arial, sans-serif" font-size="14" font-weight="600" fill="#CBD5E1" text-anchor="middle">${esc(theme.p1Lbl || theme.m1Lbl)}</text>

  <rect x="560" y="766" width="375" height="68" rx="34" fill="rgba(12, 8, 28, 0.9)" stroke="${theme.pillBorder}" stroke-width="1.5"/>
  <text x="747" y="796" font-family="'Segoe UI', Arial, sans-serif" font-size="22" font-weight="900" fill="${theme.gradEnd}" text-anchor="middle">${esc(theme.p2Val || theme.m2Val)}</text>
  <text x="747" y="820" font-family="'Segoe UI', Arial, sans-serif" font-size="14" font-weight="600" fill="#CBD5E1" text-anchor="middle">${esc(theme.p2Lbl || theme.m2Lbl)}</text>

  <!-- Glowing CTA Pill -->
  <g filter="url(#glow)">
    <rect x="250" y="860" width="580" height="72" rx="36" fill="url(#ctaGrad)"/>
  </g>
  <text x="${W / 2}" y="905" font-family="'Segoe UI', Arial, sans-serif" font-size="24" font-weight="900" fill="#FFFFFF" text-anchor="middle" letter-spacing="0.4">${cta}  →</text>

  <!-- Bottom Contact Bar -->
  <line x1="70" y1="984" x2="255" y2="984" stroke="rgba(168, 85, 247, 0.45)" stroke-width="1.5"/>
  <text x="${W / 2}" y="992" font-family="'Segoe UI', Arial, sans-serif" font-size="20" font-weight="700" fill="#E2E8F0" text-anchor="middle">support@pyrow.in   |   +91 73581 63590</text>
  <line x1="825" y1="984" x2="1010" y2="984" stroke="rgba(168, 85, 247, 0.45)" stroke-width="1.5"/>
</svg>`;
}

export async function compositeAd({
  fluxImageData,
  headlineMain,
  headlineHighlight,
  slogan,
  ctaBadge,
  category,
  adStyle,
  dayNumber,
  aiBrief,
  outputPath,
}) {
  const imgBuf = typeof fluxImageData === 'string'
    ? Buffer.from(fluxImageData, 'base64')
    : fluxImageData;

  // Resize base product/tech render to 1080x1080
  const base = await sharp(imgBuf)
    .resize(W, H, { fit: 'cover', position: 'centre' })
    .png()
    .toBuffer();

  const explicitStyle = String(adStyle ?? '').toLowerCase();
  let selectedTemplate = WEEKLY_SCHEDULE[((Number(dayNumber) || 1) - 1) % WEEKLY_SCHEDULE.length];
  if (THEMES[explicitStyle]) {
    selectedTemplate = explicitStyle;
  }
  const baseTheme = THEMES[selectedTemplate] || THEMES.executive_strategy;
  const theme = {
    ...baseTheme,
    ...(aiBrief?.metric_1_val ? { m1Val: truncate(aiBrief.metric_1_val, 14) } : {}),
    ...(aiBrief?.metric_1_lbl ? { m1Lbl: truncate(aiBrief.metric_1_lbl, 20) } : {}),
    ...(aiBrief?.metric_2_val ? { m2Val: truncate(aiBrief.metric_2_val, 14) } : {}),
    ...(aiBrief?.metric_2_lbl ? { m2Lbl: truncate(aiBrief.metric_2_lbl, 20) } : {}),
    ...(aiBrief?.pill_1_val ? { p1Val: truncate(aiBrief.pill_1_val, 14) } : {}),
    ...(aiBrief?.pill_1_lbl ? { p1Lbl: truncate(aiBrief.pill_1_lbl, 20) } : {}),
    ...(aiBrief?.pill_2_val ? { p2Val: truncate(aiBrief.pill_2_val, 14) } : {}),
    ...(aiBrief?.pill_2_lbl ? { p2Lbl: truncate(aiBrief.pill_2_lbl, 20) } : {}),
  };

  const svgText = buildShowcaseSvg({
    headlineMain: aiBrief?.short_headline_1 || headlineMain,
    headlineHighlight: aiBrief?.short_headline_2 || headlineHighlight,
    slogan: aiBrief?.short_slogan || slogan,
    ctaBadge: aiBrief?.short_cta || ctaBadge,
    category,
    theme,
  });

  // Resize PyRow rounded icon for top-left header
  const iconSrc = readFileSync(ICON_PATH);
  const iconResized = await sharp(iconSrc)
    .resize(62, 62, { fit: 'contain' })
    .png()
    .toBuffer();

  const result = await sharp(base)
    .composite([
      { input: Buffer.from(svgText), top: 0, left: 0 },
      { input: iconResized, top: 40, left: 46, blend: 'over' },
    ])
    .png({ quality: 95, compressionLevel: 7 })
    .toFile(outputPath);

  console.log(`[creative_studio] ✅ Saved ${outputPath} (Theme: ${selectedTemplate}, ${(result.size / 1024).toFixed(0)} KB)`);
  return outputPath;
}
