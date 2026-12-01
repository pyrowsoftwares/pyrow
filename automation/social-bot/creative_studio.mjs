/**
 * creative_studio.mjs — PyRow 8-Template Creative Suite
 *
 * Full 7-Day Weekly Rotation (Followed 4 times a month):
 *  1. Day 1 (Mon): executive_strategy    — Golden-hour startup workspace banner
 *  2. Day 2 (Tue): split_comparison      — "Without PyRow" vs "With PyRow" side-by-side
 *  3. Day 3 (Wed): cyber_glassmorphic    — Dark SaaS floating card with 3 metric chips
 *  4. Day 4 (Thu): checklist_audit       — Executive 3-point problem & solution checklist
 *  5. Day 5 (Fri): metric_callout        — Big bold high-impact KPI number showcase
 *  6. Day 6 (Sat): tech_blueprint        — 3-step connected workflow schematic
 *  7. Day 7 (Sun): bold_quote_insight    — Editorial thought-leadership statement
 *  8. Bonus:       feature_matrix        — 4-quadrant enterprise architecture grid
 *
 * All 8 templates are 100% unified with:
 * - Official metallic 3D PyRow logo
 * - PyRow brand purple/violet/cyan palette
 * - Absolute pixel alignment (zero overflow, zero truncation)
 */

import sharp from 'sharp';
import { readFileSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOGO_PATH = path.join(__dirname, 'assets', 'pyrow-logo-transparent.png');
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
  const words = stripEmojis(text).split(/\s+/);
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

  const remainingIndex = words.indexOf(current.split(' ')[0]);
  if (remainingIndex !== -1 && lines.length === maxLines - 1) {
    const remainder = words.slice(remainingIndex).join(' ');
    lines.push(remainder.length > maxCharsPerLine + 10 ? remainder.slice(0, maxCharsPerLine).trim() : remainder);
  } else if (current && lines.length < maxLines) {
    lines.push(current);
  }

  return lines;
}

// ── Shared SVG Definitions ───────────────────────────────────────────────────
const SHARED_DEFS = `
  <defs>
    <linearGradient id="purpleGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#6B21A8"/><stop offset="50%" stop-color="#7C3AED"/><stop offset="100%" stop-color="#9333EA"/>
    </linearGradient>
    <linearGradient id="brandTextGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#C084FC"/><stop offset="50%" stop-color="#E879F9"/><stop offset="100%" stop-color="#38BDF8"/>
    </linearGradient>
    <linearGradient id="ctaGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#581C87"/><stop offset="50%" stop-color="#7C3AED"/><stop offset="100%" stop-color="#9333EA"/>
    </linearGradient>
    <linearGradient id="topVignette" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#06040E" stop-opacity="0.95"/><stop offset="100%" stop-color="#06040E" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="cardDark" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0E0B22" stop-opacity="0.92"/><stop offset="100%" stop-color="#06040F" stop-opacity="0.98"/>
    </linearGradient>
    <filter id="purpleGlow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="6" stdDeviation="16" flood-color="#9333EA" flood-opacity="0.45"/>
    </filter>
    <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="6" stdDeviation="14" flood-color="#7C3AED" flood-opacity="0.45"/>
    </filter>
  </defs>
`;

function buildCategoryBadge(category) {
  const catText = esc(`⚡ ${(category || 'ENTERPRISE TECH').toUpperCase()}`);
  const catW = Math.min(Math.max(catText.length * 9.5 + 36, 210), 320);
  const catX = W - 45 - catW;
  return `
    <rect x="${catX}" y="42" width="${catW}" height="42" rx="21"
          fill="rgba(15, 12, 35, 0.85)" stroke="rgba(168, 85, 247, 0.5)" stroke-width="1.5"/>
    <text x="${catX + catW / 2}" y="69" font-family="'Segoe UI', Arial, sans-serif" font-size="13" font-weight="700"
          fill="#C084FC" letter-spacing="1.2" text-anchor="middle">${catText}</text>
  `;
}

function buildBottomCtaPill(ctaBadge, y = 940) {
  const ctaRaw = String(ctaBadge || 'SCALE YOUR BUSINESS WITH PyRow')
    .trim().replace(/[🚀👉⚡→>]/g, '').trim().toUpperCase();
  return `
    <g filter="url(#neonGlow)">
      <rect x="50" y="${y}" width="980" height="84" rx="42" fill="url(#ctaGrad)" stroke="#C084FC" stroke-width="2"/>
      <g stroke="#E879F9" stroke-width="2.5" stroke-linecap="round">
        <line x1="95" y1="${y + 42}" x2="82" y2="${y + 32}"/><line x1="90" y1="${y + 42}" x2="76" y2="${y + 42}"/><line x1="95" y1="${y + 42}" x2="82" y2="${y + 52}"/>
      </g>
      <text x="520" y="${y + 53}" font-family="'Segoe UI', 'Arial Black', sans-serif"
            font-size="23" font-weight="900" fill="#FFFFFF" letter-spacing="0.5" text-anchor="middle">${esc(ctaRaw)}</text>
      <circle cx="975" cy="${y + 42}" r="26" fill="#FFFFFF"/>
      <path d="M 967 ${y + 42} L 983 ${y + 42} M 977 ${y + 36} L 983 ${y + 42} L 977 ${y + 48}"
            stroke="#6B21A8" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    </g>
  `;
}

// ═══════════════════════════════════════════════════════════════════════════════
// TEMPLATE 1: Executive Strategy (Sunlit Golden-Hour Magazine Split)
// ═══════════════════════════════════════════════════════════════════════════════
function renderExecutiveStrategy({ headlineMain, headlineHighlight, slogan, ctaBadge, category }) {
  const mainWords = String(headlineMain ?? '').trim().split(/\s+/);
  let line1 = '', line2 = '';
  if (mainWords.length > 4) {
    const splitPoint = Math.ceil(mainWords.length * 0.6);
    line1 = mainWords.slice(0, splitPoint).join(' ');
    line2 = mainWords.slice(splitPoint).join(' ');
  } else {
    line1 = headlineMain;
    line2 = '';
  }

  const hookRaw = String(headlineHighlight ?? '').trim();
  const hookFontSize = hookRaw.length > 24 ? 36 : hookRaw.length > 18 ? 40 : 44;
  const hookPillW = Math.min(Math.max(hookRaw.length * (hookFontSize * 0.58) + 70, 360), 680);
  const hookPillH = 76;
  const sloganLines = wrapToLines(String(slogan ?? '').replace(/[.…]+$/, '').trim(), 52, 2);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <linearGradient id="purpleGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#6B21A8"/><stop offset="50%" stop-color="#7C3AED"/><stop offset="100%" stop-color="#9333EA"/></linearGradient>
    <linearGradient id="ctaGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#581C87"/><stop offset="50%" stop-color="#7C3AED"/><stop offset="100%" stop-color="#9333EA"/></linearGradient>
    <linearGradient id="softBackdropX" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.95"/><stop offset="42%" stop-color="#FFFFFF" stop-opacity="0.90"/><stop offset="65%" stop-color="#FFFFFF" stop-opacity="0.45"/><stop offset="85%" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>
    <linearGradient id="softBackdropY" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#FFFFFF" stop-opacity="1"/><stop offset="78%" stop-color="#FFFFFF" stop-opacity="1"/><stop offset="100%" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>
    <mask id="contentZoneMask"><rect x="0" y="0" width="${W}" height="520" fill="url(#softBackdropY)"/></mask>
    <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="6" stdDeviation="14" flood-color="#7C3AED" flood-opacity="0.45"/></filter>
    <filter id="subtleShadow"><feDropShadow dx="0" dy="3" stdDeviation="5" flood-color="#000000" flood-opacity="0.12"/></filter>
  </defs>

  <rect x="0" y="0" width="${W}" height="520" fill="url(#softBackdropX)" mask="url(#contentZoneMask)"/>
  ${buildCategoryBadge(category)}

  <g stroke="#9333EA" stroke-width="3" stroke-linecap="round"><line x1="55" y1="175" x2="48" y2="163"/><line x1="68" y1="170" x2="68" y2="157"/><line x1="81" y1="175" x2="88" y2="163"/></g>
  <text x="50" y="235" font-family="'Segoe UI', 'Arial Black', sans-serif" font-size="52" font-weight="900" fill="#0F0F1A" letter-spacing="-0.5">${esc(line1)}</text>
  ${line2 ? `<text x="50" y="305" font-family="'Segoe UI', 'Arial Black', sans-serif" font-size="52" font-weight="900" font-style="italic" fill="#7C3AED" letter-spacing="-0.5">${esc(line2)}</text>` : ''}

  <g filter="url(#neonGlow)">
    <rect x="45" y="${line2 ? 342 : 272}" width="${hookPillW}" height="${hookPillH}" rx="${hookPillH / 2}" fill="url(#purpleGrad)"/>
    <text x="${45 + hookPillW / 2}" y="${(line2 ? 342 : 272) + 52}" font-family="'Segoe UI', 'Arial Black', sans-serif" font-size="${hookFontSize}" font-weight="900" fill="#FFFFFF" text-anchor="middle">${esc(hookRaw)}</text>
  </g>

  <text x="52" y="${(line2 ? 342 : 272) + hookPillH + 48}" font-family="'Segoe UI', Arial, sans-serif" font-size="22" font-weight="600" fill="#334155">${esc(sloganLines[0] || '')}</text>
  ${sloganLines[1] ? `<text x="52" y="${(line2 ? 342 : 272) + hookPillH + 82}" font-family="'Segoe UI', Arial, sans-serif" font-size="22" font-weight="800" fill="#6B21A8">${esc(sloganLines[1])}</text>` : ''}

  ${buildBottomCtaPill(ctaBadge)}
</svg>`;
}

// ═══════════════════════════════════════════════════════════════════════════════
// TEMPLATE 2: Split Comparison (The "Before vs After" Pain/Solution Cards)
// ═══════════════════════════════════════════════════════════════════════════════
function renderSplitComparison({ headlineMain, headlineHighlight, slogan, ctaBadge, category }) {
  const hLines = wrapToLines(`${headlineMain} ${headlineHighlight}`.replace(/[❌⏳⚡]/g, ''), 26, 2);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  ${SHARED_DEFS}
  <rect x="0" y="0" width="${W}" height="280" fill="url(#topVignette)"/>
  ${buildCategoryBadge(category)}

  <text x="${W / 2}" y="175" font-family="'Segoe UI', 'Arial Black', sans-serif" font-size="44" font-weight="900" fill="#FFFFFF" text-anchor="middle" letter-spacing="-0.5">${esc(hLines[0] || '')}</text>
  ${hLines[1] ? `<text x="${W / 2}" y="230" font-family="'Segoe UI', 'Arial Black', sans-serif" font-size="44" font-weight="900" fill="#E879F9" text-anchor="middle" letter-spacing="-0.5">${esc(hLines[1])}</text>` : ''}

  <!-- Left Card: The Problem -->
  <rect x="50" y="280" width="470" height="480" rx="24" fill="#14070B" fill-opacity="0.94" stroke="rgba(239, 68, 68, 0.45)" stroke-width="1.5"/>
  <rect x="80" y="315" width="230" height="38" rx="19" fill="rgba(239, 68, 68, 0.18)" stroke="rgba(239, 68, 68, 0.4)" stroke-width="1"/>
  <text x="195" y="340" font-family="'Segoe UI', Arial, sans-serif" font-size="14" font-weight="800" fill="#F87171" text-anchor="middle">❌ WITHOUT PYROW</text>
  <text x="80" y="410" font-family="'Segoe UI', Arial, sans-serif" font-size="20" font-weight="700" fill="#FECACA">• 12 Disjointed Excel Sheets</text>
  <text x="96" y="440" font-family="'Segoe UI', Arial, sans-serif" font-size="16" fill="rgba(255,255,255,0.6)">Data isolated in messy tabs</text>
  <text x="80" y="500" font-family="'Segoe UI', Arial, sans-serif" font-size="20" font-weight="700" fill="#FECACA">• Costly Formula &amp; Data Errors</text>
  <text x="96" y="530" font-family="'Segoe UI', Arial, sans-serif" font-size="16" fill="rgba(255,255,255,0.6)">Billing leaks and lost invoices</text>
  <text x="80" y="590" font-family="'Segoe UI', Arial, sans-serif" font-size="20" font-weight="700" fill="#FECACA">• Slow Human Bottlenecks</text>
  <text x="96" y="620" font-family="'Segoe UI', Arial, sans-serif" font-size="16" fill="rgba(255,255,255,0.6)">Hours wasted on copy-pasting</text>
  <text x="80" y="680" font-family="'Segoe UI', Arial, sans-serif" font-size="20" font-weight="700" fill="#EF4444">• Scalability Trapped</text>
  <text x="96" y="710" font-family="'Segoe UI', Arial, sans-serif" font-size="16" fill="rgba(255,255,255,0.6)">Breaks as soon as team grows</text>

  <!-- Right Card: PyRow Solution -->
  <g filter="url(#purpleGlow)">
    <rect x="560" y="280" width="470" height="480" rx="24" fill="#110826" fill-opacity="0.95" stroke="#C084FC" stroke-width="2"/>
    <rect x="590" y="315" width="220" height="38" rx="19" fill="rgba(168, 85, 247, 0.28)" stroke="#C084FC" stroke-width="1.2"/>
    <text x="700" y="340" font-family="'Segoe UI', Arial, sans-serif" font-size="14" font-weight="800" fill="#E879F9" text-anchor="middle">✅ WITH PYROW</text>
    <text x="590" y="410" font-family="'Segoe UI', Arial, sans-serif" font-size="20" font-weight="800" fill="#FFFFFF">• 1 Unified Cloud Database</text>
    <text x="606" y="440" font-family="'Segoe UI', Arial, sans-serif" font-size="16" fill="#C084FC">Single real-time source of truth</text>
    <text x="590" y="500" font-family="'Segoe UI', Arial, sans-serif" font-size="20" font-weight="800" fill="#FFFFFF">• Automated Rules &amp; Triggers</text>
    <text x="606" y="530" font-family="'Segoe UI', Arial, sans-serif" font-size="16" fill="#C084FC">Zero manual billing mistakes</text>
    <text x="590" y="590" font-family="'Segoe UI', Arial, sans-serif" font-size="20" font-weight="800" fill="#FFFFFF">• Instant 1-Click Operations</text>
    <text x="606" y="620" font-family="'Segoe UI', Arial, sans-serif" font-size="16" fill="#C084FC">Workflows run automatically 24/7</text>
    <text x="590" y="680" font-family="'Segoe UI', Arial, sans-serif" font-size="20" font-weight="800" fill="#38BDF8">• Built to Scale 10x</text>
    <text x="606" y="710" font-family="'Segoe UI', Arial, sans-serif" font-size="16" fill="#C084FC">Production-grade custom code</text>
  </g>

  <!-- Slogan Banner -->
  <rect x="50" y="795" width="980" height="70" rx="18" fill="rgba(14, 11, 34, 0.88)" stroke="rgba(168, 85, 247, 0.35)" stroke-width="1"/>
  <text x="${W / 2}" y="838" font-family="'Segoe UI', Arial, sans-serif" font-size="20" font-weight="700" fill="#FFFFFF" text-anchor="middle">💡 ${esc(truncate(slogan, 85))}</text>

  ${buildBottomCtaPill(ctaBadge, 895)}
  <text x="${W / 2}" y="1025" font-family="'Segoe UI', Arial, sans-serif" font-size="15" font-weight="600" fill="rgba(255,255,255,0.5)" text-anchor="middle">pyrow.in • Custom Software • Automation • Cloud</text>
</svg>`;
}

// ═══════════════════════════════════════════════════════════════════════════════
// TEMPLATE 3: Cyber Glassmorphic (Modern SaaS Floating HUD Card)
// ═══════════════════════════════════════════════════════════════════════════════
function renderCyberGlassmorphic({ headlineMain, headlineHighlight, slogan, ctaBadge, category }) {
  const hLines = wrapToLines(`${headlineMain} ${headlineHighlight}`.replace(/[⚡⏳]/g, ''), 24, 2);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  ${SHARED_DEFS}
  <rect x="0" y="0" width="${W}" height="180" fill="url(#topVignette)"/>
  ${buildCategoryBadge(category)}

  <g filter="url(#purpleGlow)">
    <rect x="55" y="470" width="970" height="495" rx="30" fill="url(#cardDark)" stroke="#A855F7" stroke-width="1.8"/>
  </g>

  <rect x="100" y="515" width="260" height="32" rx="16" fill="rgba(168, 85, 247, 0.2)" stroke="#C084FC" stroke-width="1.2"/>
  <text x="230" y="536" font-family="'Segoe UI', Arial, sans-serif" font-size="13" font-weight="800" fill="#E879F9" text-anchor="middle">⚡ INSTANT LEAD CONVERSION</text>

  <text x="100" y="605" font-family="'Segoe UI', 'Arial Black', sans-serif" font-size="48" font-weight="900" fill="#FFFFFF" letter-spacing="-0.5">${esc(hLines[0] || '')}</text>
  ${hLines[1] ? `<text x="100" y="665" font-family="'Segoe UI', 'Arial Black', sans-serif" font-size="48" font-weight="900" fill="url(#brandTextGrad)" letter-spacing="-0.5">${esc(hLines[1])}</text>` : ''}

  <line x1="100" y1="705" x2="980" y2="705" stroke="rgba(168, 85, 247, 0.3)" stroke-width="1"/>
  <text x="100" y="750" font-family="'Segoe UI', Arial, sans-serif" font-size="22" font-weight="500" fill="rgba(255,255,255,0.85)">${esc(truncate(slogan, 75))}</text>

  <g>
    <rect x="100" y="785" width="260" height="46" rx="23" fill="rgba(168, 85, 247, 0.18)" stroke="#C084FC" stroke-width="1"/>
    <text x="230" y="814" font-family="'Segoe UI', Arial, sans-serif" font-size="14" font-weight="700" fill="#FFFFFF" text-anchor="middle">🚀 30s WhatsApp API</text>
    <rect x="380" y="785" width="260" height="46" rx="23" fill="rgba(168, 85, 247, 0.18)" stroke="#C084FC" stroke-width="1"/>
    <text x="510" y="814" font-family="'Segoe UI', Arial, sans-serif" font-size="14" font-weight="700" fill="#FFFFFF" text-anchor="middle">📊 Real-Time CRM Sync</text>
    <rect x="660" y="785" width="260" height="46" rx="23" fill="rgba(168, 85, 247, 0.18)" stroke="#38BDF8" stroke-width="1"/>
    <text x="790" y="814" font-family="'Segoe UI', Arial, sans-serif" font-size="14" font-weight="700" fill="#38BDF8" text-anchor="middle">📈 3x More Closed Deals</text>
  </g>

  ${buildBottomCtaPill(ctaBadge, 865)}
  <text x="${W / 2}" y="1025" font-family="'Segoe UI', Arial, sans-serif" font-size="15" font-weight="700" fill="rgba(255,255,255,0.6)" text-anchor="middle">pyrow.in • Enterprise Software • Automation • Cloud</text>
</svg>`;
}

// ═══════════════════════════════════════════════════════════════════════════════
// TEMPLATE 4: Tech Blueprint (Architectural Schematic Flow)
// ═══════════════════════════════════════════════════════════════════════════════
function renderTechBlueprint({ headlineMain, headlineHighlight, slogan, ctaBadge, category }) {
  const line1 = String(headlineMain || '').replace(/[🌟🚀]/g, '').trim();
  const line2 = String(headlineHighlight || '').replace(/[🌟🚀]/g, '').trim();
  const hLines = (line1 && line2)
    ? [truncate(line1, 40), truncate(line2, 42)]
    : wrapToLines(`${line1} ${line2}`.trim(), 38, 2);

  const renderCardLines = (x, startY, text) => {
    const lines = wrapToLines(text, 24, 3);
    return lines
      .map(
        (ln, i) =>
          `<text x="${x}" y="${startY + i * 24}" font-family="'Segoe UI', Arial, sans-serif" font-size="15" fill="rgba(255,255,255,0.78)">${esc(ln)}</text>`
      )
      .join('\n  ');
  };

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  ${SHARED_DEFS}
  <rect x="0" y="0" width="${W}" height="260" fill="url(#topVignette)"/>
  ${buildCategoryBadge(category)}

  <text x="55" y="185" font-family="'Segoe UI', 'Arial Black', sans-serif" font-size="38" font-weight="900" fill="#FFFFFF" letter-spacing="-0.5">${esc(hLines[0] || '')}</text>
  ${hLines[1] ? `<text x="55" y="236" font-family="'Segoe UI', 'Arial Black', sans-serif" font-size="38" font-weight="900" fill="#C084FC" letter-spacing="-0.5">${esc(hLines[1])}</text>` : ''}

  <!-- Step 1 -->
  <rect x="55" y="310" width="280" height="340" rx="20" fill="#110826" fill-opacity="0.94" stroke="#A855F7" stroke-width="1.5"/>
  <text x="85" y="362" font-family="'Segoe UI', Arial, sans-serif" font-size="14" font-weight="800" fill="#C084FC">01 • CLIENT PORTAL</text>
  <text x="85" y="408" font-family="'Segoe UI', Arial, sans-serif" font-size="21" font-weight="800" fill="#FFFFFF">VIP Client Portal</text>
  ${renderCardLines(85, 448, 'Instant secure access to project milestones, docs & assets in one place.')}
  <rect x="85" y="580" width="130" height="30" rx="15" fill="rgba(168, 85, 247, 0.2)" stroke="#C084FC" stroke-width="1"/>
  <text x="150" y="600" font-family="'Segoe UI', Arial, sans-serif" font-size="12" font-weight="800" fill="#E879F9" text-anchor="middle">ZERO EMAILS</text>

  <text x="365" y="480" font-family="'Segoe UI', Arial, sans-serif" font-size="36" font-weight="900" fill="#C084FC" text-anchor="middle">→</text>

  <!-- Step 2 -->
  <rect x="400" y="310" width="280" height="340" rx="20" fill="#110826" fill-opacity="0.94" stroke="#A855F7" stroke-width="1.5"/>
  <text x="430" y="362" font-family="'Segoe UI', Arial, sans-serif" font-size="14" font-weight="800" fill="#38BDF8">02 • PAYMENTS</text>
  <text x="430" y="408" font-family="'Segoe UI', Arial, sans-serif" font-size="21" font-weight="800" fill="#FFFFFF">1-Click Billing</text>
  ${renderCardLines(430, 448, 'Automated GST invoices, UPI/Stripe payments & instant verification.')}
  <rect x="430" y="580" width="140" height="30" rx="15" fill="rgba(56, 189, 248, 0.2)" stroke="#38BDF8" stroke-width="1"/>
  <text x="500" y="600" font-family="'Segoe UI', Arial, sans-serif" font-size="12" font-weight="800" fill="#38BDF8" text-anchor="middle">INSTANT PAY</text>

  <text x="710" y="480" font-family="'Segoe UI', Arial, sans-serif" font-size="36" font-weight="900" fill="#C084FC" text-anchor="middle">→</text>

  <!-- Step 3 -->
  <rect x="745" y="310" width="280" height="340" rx="20" fill="#110826" fill-opacity="0.94" stroke="#C084FC" stroke-width="2"/>
  <text x="775" y="362" font-family="'Segoe UI', Arial, sans-serif" font-size="14" font-weight="800" fill="#E879F9">03 • TRACKING</text>
  <text x="775" y="408" font-family="'Segoe UI', Arial, sans-serif" font-size="21" font-weight="800" fill="#FFFFFF">Realtime Status</text>
  ${renderCardLines(775, 448, 'Clients track live sprints without asking for manual updates.')}
  <rect x="775" y="580" width="150" height="30" rx="15" fill="rgba(168, 85, 247, 0.2)" stroke="#C084FC" stroke-width="1"/>
  <text x="850" y="600" font-family="'Segoe UI', Arial, sans-serif" font-size="12" font-weight="800" fill="#E879F9" text-anchor="middle">100% RETENTION</text>

  <!-- Slogan Banner -->
  <rect x="55" y="700" width="970" height="74" rx="20" fill="rgba(14, 11, 34, 0.88)" stroke="rgba(168, 85, 247, 0.35)" stroke-width="1"/>
  <text x="${W / 2}" y="745" font-family="'Segoe UI', Arial, sans-serif" font-size="20" font-weight="600" fill="#FFFFFF" text-anchor="middle">${esc(truncate(slogan, 85))}</text>

  ${buildBottomCtaPill(ctaBadge, 815)}
  <text x="${W / 2}" y="955" font-family="'Segoe UI', Arial, sans-serif" font-size="16" font-weight="700" fill="rgba(255,255,255,0.6)" text-anchor="middle">pyrow.in • Custom Software • Automation • Cloud</text>
</svg>`;
}

// ═══════════════════════════════════════════════════════════════════════════════
// TEMPLATE 5: Metric Callout (The Big Number / Stat Showcase)
// ═══════════════════════════════════════════════════════════════════════════════
function renderMetricCallout({ headlineMain, headlineHighlight, slogan, ctaBadge, category }) {
  const line1 = String(headlineMain || '').replace(/[\u{1F300}-\u{1FAFF}]/gu, '').trim();
  const line2 = String(headlineHighlight || '').replace(/[\u{1F300}-\u{1FAFF}]/gu, '').trim();
  const hLines = (line1 && line2)
    ? [truncate(line1, 38), truncate(line2, 40)]
    : wrapToLines(`${line1} ${line2}`.trim(), 36, 2);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  ${SHARED_DEFS}
  <rect x="0" y="0" width="${W}" height="220" fill="url(#topVignette)"/>
  ${buildCategoryBadge(category)}

  <!-- Big Hero Stat Card -->
  <g filter="url(#purpleGlow)">
    <rect x="55" y="170" width="970" height="340" rx="28" fill="url(#cardDark)" stroke="#A855F7" stroke-width="2"/>
  </g>

  <rect x="95" y="210" width="220" height="34" rx="17" fill="rgba(168, 85, 247, 0.25)" stroke="#C084FC" stroke-width="1.2"/>
  <text x="205" y="233" font-family="'Segoe UI', Arial, sans-serif" font-size="13" font-weight="800" fill="#E879F9" text-anchor="middle">⚡ MEASURED IMPACT</text>

  <!-- Big Stat Numbers -->
  <text x="95" y="360" font-family="'Segoe UI', 'Arial Black', sans-serif" font-size="110" font-weight="900" fill="url(#brandTextGrad)" letter-spacing="-2">0.7s</text>
  <text x="460" y="320" font-family="'Segoe UI', Arial, sans-serif" font-size="28" font-weight="800" fill="#FFFFFF">Average Page Load Time</text>
  <text x="460" y="355" font-family="'Segoe UI', Arial, sans-serif" font-size="20" font-weight="500" fill="rgba(255,255,255,0.75)">Down from industry slow 4.2s benchmark</text>

  <!-- Two KPI Pills -->
  <rect x="95" y="415" width="410" height="52" rx="26" fill="rgba(56, 189, 248, 0.15)" stroke="#38BDF8" stroke-width="1.2"/>
  <text x="300" y="448" font-family="'Segoe UI', Arial, sans-serif" font-size="17" font-weight="800" fill="#38BDF8" text-anchor="middle">📈 +35% Lift in Conversion Rate</text>

  <rect x="535" y="415" width="450" height="52" rx="26" fill="rgba(168, 85, 247, 0.15)" stroke="#C084FC" stroke-width="1.2"/>
  <text x="760" y="448" font-family="'Segoe UI', Arial, sans-serif" font-size="17" font-weight="800" fill="#E879F9" text-anchor="middle">📉 -58% Drop in Bounced Ad Traffic</text>

  <!-- Headline & Context -->
  <rect x="55" y="550" width="970" height="240" rx="24" fill="#0E0820" fill-opacity="0.95" stroke="rgba(168, 85, 247, 0.4)" stroke-width="1.5"/>
  <text x="95" y="620" font-family="'Segoe UI', 'Arial Black', sans-serif" font-size="38" font-weight="900" fill="#FFFFFF">${esc(hLines[0] || '')}</text>
  ${hLines[1] ? `<text x="95" y="675" font-family="'Segoe UI', 'Arial Black', sans-serif" font-size="38" font-weight="900" fill="#C084FC">${esc(hLines[1])}</text>` : ''}
  <text x="95" y="740" font-family="'Segoe UI', Arial, sans-serif" font-size="20" font-weight="500" fill="rgba(255,255,255,0.85)">${esc(truncate(slogan, 80))}</text>

  ${buildBottomCtaPill(ctaBadge, 830)}
  <text x="${W / 2}" y="960" font-family="'Segoe UI', Arial, sans-serif" font-size="16" font-weight="700" fill="rgba(255,255,255,0.6)" text-anchor="middle">pyrow.in • Custom Software • Automation • Cloud</text>
</svg>`;
}

// ═══════════════════════════════════════════════════════════════════════════════
// TEMPLATE 6: Checklist Audit (Executive 3-Point Problem & Solution)
// ═══════════════════════════════════════════════════════════════════════════════
function renderChecklistAudit({ headlineMain, headlineHighlight, slogan, ctaBadge, category }) {
  const hLines = wrapToLines(`${headlineMain} ${headlineHighlight}`.replace(/[❌⏳⚡]/g, ''), 26, 2);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  ${SHARED_DEFS}
  <rect x="0" y="0" width="${W}" height="240" fill="url(#topVignette)"/>
  ${buildCategoryBadge(category)}

  <!-- Header -->
  <text x="55" y="175" font-family="'Segoe UI', 'Arial Black', sans-serif" font-size="44" font-weight="900" fill="#FFFFFF">${esc(hLines[0] || '')}</text>
  ${hLines[1] ? `<text x="55" y="230" font-family="'Segoe UI', 'Arial Black', sans-serif" font-size="44" font-weight="900" fill="#E879F9">${esc(hLines[1])}</text>` : ''}

  <!-- Main Checklist Card -->
  <g filter="url(#purpleGlow)">
    <rect x="55" y="275" width="970" height="490" rx="26" fill="url(#cardDark)" stroke="#A855F7" stroke-width="2"/>
  </g>

  <!-- Item 1 -->
  <rect x="95" y="315" width="890" height="78" rx="18" fill="rgba(239, 68, 68, 0.12)" stroke="rgba(239, 68, 68, 0.35)" stroke-width="1"/>
  <circle cx="145" cy="354" r="22" fill="rgba(239, 68, 68, 0.25)"/>
  <text x="145" y="362" font-family="'Segoe UI', Arial, sans-serif" font-size="20" font-weight="900" fill="#EF4444" text-anchor="middle">✕</text>
  <text x="195" y="347" font-family="'Segoe UI', Arial, sans-serif" font-size="20" font-weight="800" fill="#FFFFFF">Disjointed spreadsheets leaking customer data &amp; invoices</text>
  <text x="195" y="374" font-family="'Segoe UI', Arial, sans-serif" font-size="15" fill="#FECACA">Human error causes 20% of quotation &amp; billing friction</text>

  <!-- Item 2 -->
  <rect x="95" y="415" width="890" height="78" rx="18" fill="rgba(239, 68, 68, 0.12)" stroke="rgba(239, 68, 68, 0.35)" stroke-width="1"/>
  <circle cx="145" cy="454" r="22" fill="rgba(239, 68, 68, 0.25)"/>
  <text x="145" y="462" font-family="'Segoe UI', Arial, sans-serif" font-size="20" font-weight="900" fill="#EF4444" text-anchor="middle">✕</text>
  <text x="195" y="447" font-family="'Segoe UI', Arial, sans-serif" font-size="20" font-weight="800" fill="#FFFFFF">Slow 4-second page load speeds dropping paid ad leads</text>
  <text x="195" y="474" font-family="'Segoe UI', Arial, sans-serif" font-size="15" fill="#FECACA">Over 50% of ad clicks bounce before seeing your pricing</text>

  <!-- Item 3 -->
  <rect x="95" y="515" width="890" height="78" rx="18" fill="rgba(239, 68, 68, 0.12)" stroke="rgba(239, 68, 68, 0.35)" stroke-width="1"/>
  <circle cx="145" cy="554" r="22" fill="rgba(239, 68, 68, 0.25)"/>
  <text x="145" y="562" font-family="'Segoe UI', Arial, sans-serif" font-size="20" font-weight="900" fill="#EF4444" text-anchor="middle">✕</text>
  <text x="195" y="547" font-family="'Segoe UI', Arial, sans-serif" font-size="20" font-weight="800" fill="#FFFFFF">Manual WhatsApp follow-ups taking 3 hours instead of 30 seconds</text>
  <text x="195" y="574" font-family="'Segoe UI', Arial, sans-serif" font-size="15" fill="#FECACA">Hot prospects buy from whoever responds first</text>

  <!-- Solution Banner Inside Card -->
  <rect x="95" y="620" width="890" height="110" rx="20" fill="rgba(168, 85, 247, 0.22)" stroke="#C084FC" stroke-width="1.8"/>
  <circle cx="145" cy="675" r="24" fill="#9333EA"/>
  <text x="145" y="684" font-family="'Segoe UI', Arial, sans-serif" font-size="22" font-weight="900" fill="#FFFFFF" text-anchor="middle">✓</text>
  <text x="195" y="662" font-family="'Segoe UI', Arial, sans-serif" font-size="22" font-weight="900" fill="#FFFFFF">THE PYROW SOLUTION:</text>
  <text x="195" y="696" font-family="'Segoe UI', Arial, sans-serif" font-size="18" font-weight="600" fill="#38BDF8">Replace all 3 leaks with 1 custom unified software platform built for scale.</text>

  ${buildBottomCtaPill(ctaBadge, 815)}
  <text x="${W / 2}" y="955" font-family="'Segoe UI', Arial, sans-serif" font-size="16" font-weight="700" fill="rgba(255,255,255,0.6)" text-anchor="middle">pyrow.in • Custom Software • Automation • Cloud</text>
</svg>`;
}

// ═══════════════════════════════════════════════════════════════════════════════
// TEMPLATE 7: Bold Quote Insight (Editorial Thought Leadership)
// ═══════════════════════════════════════════════════════════════════════════════
function renderBoldQuoteInsight({ headlineMain, headlineHighlight, slogan, ctaBadge, category }) {
  const quoteLines = wrapToLines(`${headlineMain} ${headlineHighlight}`.replace(/[🌟🚀💡]/g, ''), 28, 3);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  ${SHARED_DEFS}
  <defs>
    <linearGradient id="quoteBottomDark" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#070412" stop-opacity="0"/>
      <stop offset="55%" stop-color="#070412" stop-opacity="0.72"/>
      <stop offset="100%" stop-color="#05030D" stop-opacity="0.96"/>
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="${W}" height="200" fill="url(#topVignette)"/>
  <rect x="0" y="540" width="${W}" height="540" fill="url(#quoteBottomDark)"/>
  ${buildCategoryBadge(category)}

  <!-- Big Decorative Quotation Mark -->
  <text x="80" y="270" font-family="'Segoe UI', 'Georgia', serif" font-size="180" font-weight="900" fill="#7C3AED" fill-opacity="0.5">“</text>

  <!-- Editorial Main Quote Text -->
  <g filter="url(#purpleGlow)">
    <text x="80" y="320" font-family="'Segoe UI', 'Arial Black', sans-serif" font-size="52" font-weight="900" fill="#FFFFFF" letter-spacing="-0.5">${esc(quoteLines[0] || '')}</text>
    ${quoteLines[1] ? `<text x="80" y="390" font-family="'Segoe UI', 'Arial Black', sans-serif" font-size="52" font-weight="900" fill="#FFFFFF" letter-spacing="-0.5">${esc(quoteLines[1])}</text>` : ''}
    ${quoteLines[2] ? `<text x="80" y="460" font-family="'Segoe UI', 'Arial Black', sans-serif" font-size="52" font-weight="900" fill="url(#brandTextGrad)" letter-spacing="-0.5">${esc(quoteLines[2])}</text>` : ''}
  </g>

  <!-- Slogan Card below Quote -->
  <rect x="80" y="530" width="920" height="150" rx="22" fill="#0E0822" fill-opacity="0.94" stroke="#A855F7" stroke-width="1.5"/>
  <text x="130" y="585" font-family="'Segoe UI', Arial, sans-serif" font-size="22" font-weight="600" fill="rgba(255,255,255,0.9)">
    ${esc(truncate(slogan, 80))}
  </text>
  <text x="130" y="635" font-family="'Segoe UI', Arial, sans-serif" font-size="18" font-weight="800" fill="#C084FC">
    — PyRow Systems Architecture Team
  </text>

  <!-- 3 Trust Chips -->
  <g>
    <rect x="80" y="720" width="280" height="46" rx="23" fill="rgba(168, 85, 247, 0.2)" stroke="#C084FC" stroke-width="1"/>
    <text x="220" y="749" font-family="'Segoe UI', Arial, sans-serif" font-size="14" font-weight="700" fill="#FFFFFF" text-anchor="middle">⚡ Production-Grade Code</text>

    <rect x="400" y="720" width="280" height="46" rx="23" fill="rgba(168, 85, 247, 0.2)" stroke="#C084FC" stroke-width="1"/>
    <text x="540" y="749" font-family="'Segoe UI', Arial, sans-serif" font-size="14" font-weight="700" fill="#FFFFFF" text-anchor="middle">🔒 SOC2 Level Security</text>

    <rect x="720" y="720" width="280" height="46" rx="23" fill="rgba(168, 85, 247, 0.2)" stroke="#38BDF8" stroke-width="1"/>
    <text x="860" y="749" font-family="'Segoe UI', Arial, sans-serif" font-size="14" font-weight="700" fill="#38BDF8" text-anchor="middle">🚀 100% IP Ownership</text>
  </g>

  ${buildBottomCtaPill(ctaBadge, 820)}
  <text x="${W / 2}" y="960" font-family="'Segoe UI', Arial, sans-serif" font-size="16" font-weight="700" fill="rgba(255,255,255,0.6)" text-anchor="middle">pyrow.in • Custom Software • Automation • Cloud</text>
</svg>`;
}

// ═══════════════════════════════════════════════════════════════════════════════
// TEMPLATE 8: Feature Matrix (4-Quadrant Enterprise Grid)
// ═══════════════════════════════════════════════════════════════════════════════
function renderFeatureMatrix({ headlineMain, headlineHighlight, slogan, ctaBadge, category }) {
  const hLines = wrapToLines(`${headlineMain} ${headlineHighlight}`.replace(/[🌟🚀🔒]/g, ''), 26, 2);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  ${SHARED_DEFS}
  <rect x="0" y="0" width="${W}" height="220" fill="url(#topVignette)"/>
  ${buildCategoryBadge(category)}

  <text x="55" y="170" font-family="'Segoe UI', 'Arial Black', sans-serif" font-size="44" font-weight="900" fill="#FFFFFF">${esc(hLines[0] || '')}</text>
  ${hLines[1] ? `<text x="55" y="225" font-family="'Segoe UI', 'Arial Black', sans-serif" font-size="44" font-weight="900" fill="#C084FC">${esc(hLines[1])}</text>` : ''}

  <!-- 4 Quadrants (Short, punchy, wrapped inside cards) -->
  <!-- Quad 1 -->
  <g>
    <rect x="55" y="270" width="470" height="235" rx="22" fill="#0E0822" fill-opacity="0.95" stroke="#A855F7" stroke-width="1.5"/>
    <text x="90" y="325" font-family="'Segoe UI', Arial, sans-serif" font-size="30">⚡</text>
    <text x="135" y="325" font-family="'Segoe UI', Arial, sans-serif" font-size="22" font-weight="800" fill="#FFFFFF">Sub-Second Speed</text>
    <text x="90" y="375" font-family="'Segoe UI', Arial, sans-serif" font-size="16" font-weight="600" fill="#FFFFFF">• Edge caching &amp; index tuning</text>
    <text x="90" y="405" font-family="'Segoe UI', Arial, sans-serif" font-size="15" fill="#C084FC">• Loads every screen under 800ms</text>
    <rect x="90" y="440" width="130" height="28" rx="14" fill="rgba(168, 85, 247, 0.2)" stroke="#C084FC" stroke-width="1"/>
    <text x="155" y="459" font-family="'Segoe UI', Arial, sans-serif" font-size="12" font-weight="800" fill="#E879F9" text-anchor="middle">&lt; 800MS SPEED</text>
  </g>

  <!-- Quad 2 -->
  <g>
    <rect x="555" y="270" width="470" height="235" rx="22" fill="#0E0822" fill-opacity="0.95" stroke="#A855F7" stroke-width="1.5"/>
    <text x="590" y="325" font-family="'Segoe UI', Arial, sans-serif" font-size="30">🔒</text>
    <text x="635" y="325" font-family="'Segoe UI', Arial, sans-serif" font-size="22" font-weight="800" fill="#FFFFFF">Enterprise Security</text>
    <text x="590" y="375" font-family="'Segoe UI', Arial, sans-serif" font-size="16" font-weight="600" fill="#FFFFFF">• Role-based access controls</text>
    <text x="590" y="405" font-family="'Segoe UI', Arial, sans-serif" font-size="15" fill="#C084FC">• Bank-grade data encryption at rest</text>
    <rect x="590" y="440" width="130" height="28" rx="14" fill="rgba(168, 85, 247, 0.2)" stroke="#C084FC" stroke-width="1"/>
    <text x="655" y="459" font-family="'Segoe UI', Arial, sans-serif" font-size="12" font-weight="800" fill="#E879F9" text-anchor="middle">SOC2 SECURE</text>
  </g>

  <!-- Quad 3 -->
  <g>
    <rect x="55" y="530" width="470" height="235" rx="22" fill="#0E0822" fill-opacity="0.95" stroke="#A855F7" stroke-width="1.5"/>
    <text x="90" y="585" font-family="'Segoe UI', Arial, sans-serif" font-size="30">🤖</text>
    <text x="135" y="585" font-family="'Segoe UI', Arial, sans-serif" font-size="22" font-weight="800" fill="#FFFFFF">Automated Pipelines</text>
    <text x="90" y="635" font-family="'Segoe UI', Arial, sans-serif" font-size="16" font-weight="600" fill="#FFFFFF">• WhatsApp, CRM &amp; billing sync</text>
    <text x="90" y="665" font-family="'Segoe UI', Arial, sans-serif" font-size="15" fill="#C084FC">• Zero manual human bottlenecks</text>
    <rect x="90" y="700" width="140" height="28" rx="14" fill="rgba(56, 189, 248, 0.2)" stroke="#38BDF8" stroke-width="1"/>
    <text x="160" y="719" font-family="'Segoe UI', Arial, sans-serif" font-size="12" font-weight="800" fill="#38BDF8" text-anchor="middle">24/7 AUTOMATION</text>
  </g>

  <!-- Quad 4 -->
  <g>
    <rect x="555" y="530" width="470" height="235" rx="22" fill="#0E0822" fill-opacity="0.95" stroke="#C084FC" stroke-width="2"/>
    <text x="590" y="585" font-family="'Segoe UI', Arial, sans-serif" font-size="30">📈</text>
    <text x="635" y="585" font-family="'Segoe UI', Arial, sans-serif" font-size="22" font-weight="800" fill="#38BDF8">10x Scale Ready</text>
    <text x="590" y="635" font-family="'Segoe UI', Arial, sans-serif" font-size="16" font-weight="600" fill="#FFFFFF">• Cloud-native microservices</text>
    <text x="590" y="665" font-family="'Segoe UI', Arial, sans-serif" font-size="15" fill="#C084FC">• Scales smoothly to 1M+ users</text>
    <rect x="590" y="700" width="130" height="28" rx="14" fill="rgba(168, 85, 247, 0.2)" stroke="#C084FC" stroke-width="1"/>
    <text x="655" y="719" font-family="'Segoe UI', Arial, sans-serif" font-size="12" font-weight="800" fill="#E879F9" text-anchor="middle">1M+ READY</text>
  </g>

  ${buildBottomCtaPill(ctaBadge, 810)}
  <text x="${W / 2}" y="945" font-family="'Segoe UI', Arial, sans-serif" font-size="16" font-weight="700" fill="rgba(255,255,255,0.6)" text-anchor="middle">pyrow.in • Custom Software • Automation • Cloud</text>
</svg>`;
}

// ═══════════════════════════════════════════════════════════════════════════════
// WEEKLY ROTATION MAPPING
// ═══════════════════════════════════════════════════════════════════════════════
const WEEKLY_SCHEDULE = [
  'executive_strategy',  // Day 1 / Mon
  'split_comparison',    // Day 2 / Tue
  'cyber_glassmorphic',  // Day 3 / Wed
  'checklist_audit',     // Day 4 / Thu
  'metric_callout',      // Day 5 / Fri
  'tech_blueprint',      // Day 6 / Sat
  'bold_quote_insight',  // Day 7 / Sun
];

export async function compositeAd({
  fluxImageData,
  headlineMain,
  headlineHighlight,
  slogan,
  ctaBadge,
  category,
  adStyle,
  dayNumber,
  outputPath,
}) {
  const imgBuf = typeof fluxImageData === 'string'
    ? Buffer.from(fluxImageData, 'base64')
    : fluxImageData;

  // Resize base image to 1080x1080
  const base = await sharp(imgBuf)
    .resize(W, H, { fit: 'cover', position: 'centre' })
    .png()
    .toBuffer();

  // Pick template: either by explicit adStyle match OR weekly rotation schedule!
  const explicitStyle = String(adStyle ?? '').toLowerCase();
  let selectedTemplate = '';

  if (explicitStyle.includes('comparison') || explicitStyle.includes('split')) {
    selectedTemplate = 'split_comparison';
  } else if (explicitStyle.includes('cyber') || explicitStyle.includes('glassmorphic')) {
    selectedTemplate = 'cyber_glassmorphic';
  } else if (explicitStyle.includes('blueprint') || explicitStyle.includes('tech')) {
    selectedTemplate = 'tech_blueprint';
  } else if (explicitStyle.includes('metric') || explicitStyle.includes('stat') || explicitStyle.includes('number')) {
    selectedTemplate = 'metric_callout';
  } else if (explicitStyle.includes('checklist') || explicitStyle.includes('audit')) {
    selectedTemplate = 'checklist_audit';
  } else if (explicitStyle.includes('quote') || explicitStyle.includes('insight')) {
    selectedTemplate = 'bold_quote_insight';
  } else if (explicitStyle.includes('matrix') || explicitStyle.includes('quadrant')) {
    selectedTemplate = 'feature_matrix';
  } else if (explicitStyle.includes('strategy') || explicitStyle.includes('executive')) {
    selectedTemplate = 'executive_strategy';
  } else {
    // Automatic 7-day weekly schedule rotation (Day 1..365 mapped to Mon..Sun)
    const dayIndex = ((Number(dayNumber) || 1) - 1) % WEEKLY_SCHEDULE.length;
    selectedTemplate = WEEKLY_SCHEDULE[dayIndex];
  }

  // Render SVG based on template
  let svgText = '';
  switch (selectedTemplate) {
    case 'split_comparison':
      svgText = renderSplitComparison({ headlineMain, headlineHighlight, slogan, ctaBadge, category, dayNumber });
      break;
    case 'cyber_glassmorphic':
      svgText = renderCyberGlassmorphic({ headlineMain, headlineHighlight, slogan, ctaBadge, category, dayNumber });
      break;
    case 'tech_blueprint':
      svgText = renderTechBlueprint({ headlineMain, headlineHighlight, slogan, ctaBadge, category, dayNumber });
      break;
    case 'metric_callout':
      svgText = renderMetricCallout({ headlineMain, headlineHighlight, slogan, ctaBadge, category, dayNumber });
      break;
    case 'checklist_audit':
      svgText = renderChecklistAudit({ headlineMain, headlineHighlight, slogan, ctaBadge, category, dayNumber });
      break;
    case 'bold_quote_insight':
      svgText = renderBoldQuoteInsight({ headlineMain, headlineHighlight, slogan, ctaBadge, category, dayNumber });
      break;
    case 'feature_matrix':
      svgText = renderFeatureMatrix({ headlineMain, headlineHighlight, slogan, ctaBadge, category, dayNumber });
      break;
    default:
      svgText = renderExecutiveStrategy({ headlineMain, headlineHighlight, slogan, ctaBadge, category, dayNumber });
      break;
  }

  // Resize PyRow logo
  const logoSrc = readFileSync(LOGO_PATH);
  const logoMeta = await sharp(logoSrc).metadata();
  const LOGO_W = 260;
  const LOGO_H = Math.round((logoMeta.height / logoMeta.width) * LOGO_W);
  const logoResized = await sharp(logoSrc)
    .resize(LOGO_W, LOGO_H, { fit: 'inside' })
    .png()
    .toBuffer();

  // Composite base + template SVG + logo
  const result = await sharp(base)
    .composite([
      { input: Buffer.from(svgText), top: 0, left: 0 },
      { input: logoResized, top: 40, left: 50, blend: 'over' },
    ])
    .png({ quality: 95, compressionLevel: 7 })
    .toFile(outputPath);

  console.log(`[creative_studio] ✅ Saved ${outputPath} (Template: ${selectedTemplate}, ${(result.size / 1024).toFixed(0)} KB)`);
  return outputPath;
}
