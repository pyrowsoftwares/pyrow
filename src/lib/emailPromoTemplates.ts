export type EmailBlockType =
  | 'header'
  | 'banner'
  | 'heading'
  | 'text'
  | 'product'
  | 'offer'
  | 'button'
  | 'divider'
  | 'footer';

export interface EmailBlock {
  id: string;
  type: EmailBlockType;
  heading?: string;
  text?: string;
  imageUrl?: string;
  imageAlt?: string;
  imageWidth?: number; // percentage 40-100
  align?: 'left' | 'center' | 'right';
  linkUrl?: string;
  buttonLabel?: string;
  priceText?: string;
  badgeText?: string;
  bgColor?: string;
  textColor?: string;
}

export interface EmailPromoTemplate {
  id: string;
  name: string;
  category: string;
  description: string;
  subject_default: string;
  preheader_default: string;
  accent_color: string;
  blocks: EmailBlock[];
  is_system?: boolean;
}

export interface EmailPromoCampaign {
  id: string;
  name: string;
  template_id: string | null;
  subject: string;
  preheader: string | null;
  sender_name: string;
  sender_email: string;
  reply_to: string;
  accent_color: string;
  blocks: EmailBlock[];
  target_groups: string[];
  target_emails: string[];
  offer_value: string | null;
  product_value: string | null;
  scheduled_at: string | null;
  status: 'draft' | 'scheduled' | 'sending' | 'sent' | 'failed';
  total_recipients: number;
  sent_count: number;
  failed_count: number;
  open_count: number;
  click_count: number;
  unsubscribe_count: number;
  sent_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface EmailPromoRecipient {
  id: string;
  email: string;
  name: string | null;
  group_name: string;
  subscribed: boolean;
  unsubscribed_at: string | null;
  source: string | null;
  created_at: string;
}

export function createBlockId() {
  return `blk_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createEmptyBlock(type: EmailBlockType): EmailBlock {
  const id = createBlockId();
  switch (type) {
    case 'header':
      return {
        id,
        type,
        heading: 'PYROW',
        text: 'Software & Digital Growth',
        imageUrl: 'https://pyrow.in/assets/pyrow-icon-transparent.png',
        align: 'center',
      };
    case 'banner':
      return {
        id,
        type,
        imageUrl: '',
        imageAlt: 'Promotional Banner',
        imageWidth: 100,
        align: 'center',
        linkUrl: 'https://pyrow.in',
      };
    case 'heading':
      return {
        id,
        type,
        heading: 'Exciting Update for {{name}}',
        align: 'left',
      };
    case 'text':
      return {
        id,
        type,
        text: 'Write your promotional message here. You can use {{name}}, {{offer}}, and {{product}} placeholders.',
        align: 'left',
      };
    case 'product':
      return {
        id,
        type,
        heading: '{{product}}',
        text: 'Highlight the key benefits, speed, and value of your product or service.',
        imageUrl: '',
        imageAlt: 'Product Showcase',
        imageWidth: 100,
        priceText: 'Starting from ₹1,499/mo',
        buttonLabel: 'Learn More',
        linkUrl: 'https://pyrow.in/products',
        align: 'left',
      };
    case 'offer':
      return {
        id,
        type,
        badgeText: 'LIMITED TIME OFFER',
        heading: '{{offer}}',
        text: 'Book a free demo this week to unlock priority onboarding and setup.',
        buttonLabel: 'Claim Offer Now',
        linkUrl: 'https://pyrow.in/contact',
        align: 'center',
      };
    case 'button':
      return {
        id,
        type,
        buttonLabel: 'Explore Now',
        linkUrl: 'https://pyrow.in',
        align: 'center',
      };
    case 'divider':
      return { id, type };
    case 'footer':
      return {
        id,
        type,
        heading: 'Pyrow Technologies',
        text: 'vigneshwaran@pyrow.in • +91 73581 63590 • Puducherry & Tamil Nadu, India',
        linkUrl: 'https://pyrow.in',
        align: 'center',
      };
  }
}

export const STARTER_EMAIL_TEMPLATES: EmailPromoTemplate[] = [
  {
    id: 'tpl-product-launch',
    name: 'Product Launch Promo',
    category: 'Product Launch',
    description: 'Clean hero banner, product highlight card, discount box, and strong CTA button.',
    subject_default: 'Introducing {{product}} — Built to Scale Your Business',
    preheader_default: 'See what is new at Pyrow and claim your launch offer.',
    accent_color: '#7C3AED',
    is_system: true,
    blocks: [
      { id: 'pl-1', type: 'header', heading: 'PYROW', text: 'Software & Digital Growth', imageUrl: 'https://pyrow.in/assets/pyrow-icon-transparent.png', align: 'center' },
      { id: 'pl-2', type: 'banner', imageUrl: '', imageAlt: 'Product Launch Banner', imageWidth: 100, align: 'center', linkUrl: 'https://pyrow.in/products' },
      { id: 'pl-3', type: 'heading', heading: 'Meet {{product}}, {{name}}!', align: 'center' },
      { id: 'pl-4', type: 'text', text: 'We built {{product}} to help growing businesses bill faster, automate customer enquiries on WhatsApp, and track every rupee with zero hassle.', align: 'center' },
      { id: 'pl-5', type: 'offer', badgeText: 'LAUNCH SPECIAL', heading: '{{offer}}', text: 'Valid for businesses booking a live demo this month.', buttonLabel: 'Book Free Demo', linkUrl: 'https://pyrow.in/contact', align: 'center' },
      { id: 'pl-6', type: 'footer', heading: 'Pyrow Technologies', text: 'vigneshwaran@pyrow.in • +91 73581 63590 • Puducherry & Tamil Nadu, India', linkUrl: 'https://pyrow.in', align: 'center' },
    ],
  },
  {
    id: 'tpl-discount-offer',
    name: 'Festival / Discount Offer',
    category: 'Discount',
    description: 'High-impact promotional discount email designed for festive offers & flash deals.',
    subject_default: 'Special Offer Inside: {{offer}} for {{name}}',
    preheader_default: 'Limited-time savings on Pyrow websites, POS, CRM & marketing.',
    accent_color: '#10B981',
    is_system: true,
    blocks: [
      { id: 'do-1', type: 'header', heading: 'PYROW', text: 'Special Promotion', imageUrl: 'https://pyrow.in/assets/pyrow-icon-transparent.png', align: 'center' },
      { id: 'do-2', type: 'offer', badgeText: 'FLASH OFFER', heading: '{{offer}}', text: 'Hi {{name}}, upgrade your business software, website, or ad campaigns at our lowest seasonal rate.', buttonLabel: 'Claim Your Discount', linkUrl: 'https://pyrow.in/pricing', align: 'center' },
      { id: 'do-3', type: 'banner', imageUrl: '', imageAlt: 'Festival Offer Banner', imageWidth: 100, align: 'center', linkUrl: 'https://pyrow.in/pricing' },
      { id: 'do-4', type: 'product', heading: 'Pyrow POS & GST Billing', text: '0.8s offline billing, WhatsApp digital receipts, barcode stock sync, and CA-ready GST reports.', priceText: 'Starting ₹999/mo', buttonLabel: 'View Plans', linkUrl: 'https://pyrow.in/products/pos-software', align: 'left' },
      { id: 'do-5', type: 'footer', heading: 'Pyrow Technologies', text: 'vigneshwaran@pyrow.in • +91 73581 63590 • Puducherry & Tamil Nadu, India', linkUrl: 'https://pyrow.in', align: 'center' },
    ],
  },
  {
    id: 'tpl-newsletter',
    name: 'Monthly Newsletter & Updates',
    category: 'Newsletter',
    description: 'Editorial layout with top story, featured product, quick updates, and clean CTA.',
    subject_default: 'Pyrow Monthly Update: New Features & Growth Tips',
    preheader_default: 'Quick ideas to speed up your billing, website & customer leads.',
    accent_color: '#4F46E5',
    is_system: true,
    blocks: [
      { id: 'nl-1', type: 'header', heading: 'PYROW DISPATCH', text: 'Monthly Business & Tech Briefing', imageUrl: 'https://pyrow.in/assets/pyrow-icon-transparent.png', align: 'left' },
      { id: 'nl-2', type: 'heading', heading: 'Hi {{name}}, here is what is new this month', align: 'left' },
      { id: 'nl-3', type: 'text', text: 'From faster offline billing to 24/7 AI WhatsApp booking bots, here are the practical tools helping businesses save hours every week.', align: 'left' },
      { id: 'nl-4', type: 'divider' },
      { id: 'nl-5', type: 'product', heading: 'Free GST & Ad Profit Calculators', text: 'Check CGST/SGST splits instantly or estimate your expected Google & Meta Ads return in seconds.', priceText: '100% Free Tool', buttonLabel: 'Try Free Tools', linkUrl: 'https://pyrow.in/tools', align: 'left' },
      { id: 'nl-6', type: 'button', buttonLabel: 'Visit pyrow.in', linkUrl: 'https://pyrow.in', align: 'center' },
      { id: 'nl-7', type: 'footer', heading: 'Pyrow Technologies', text: 'vigneshwaran@pyrow.in • +91 73581 63590 • Puducherry & Tamil Nadu, India', linkUrl: 'https://pyrow.in', align: 'center' },
    ],
  },
  {
    id: 'tpl-service-spotlight',
    name: 'Service Spotlight (Web & Ads)',
    category: 'Services',
    description: 'Focused pitch for website redesigns, Shopify stores, SEO, or Meta/Google Ads.',
    subject_default: 'Ready for More Customer Enquiries, {{name}}?',
    preheader_default: 'Fast websites, Google Maps SEO, and WhatsApp lead ads under one roof.',
    accent_color: '#EC4899',
    is_system: true,
    blocks: [
      { id: 'ss-1', type: 'header', heading: 'PYROW', text: 'Websites & Performance Growth', imageUrl: 'https://pyrow.in/assets/pyrow-icon-transparent.png', align: 'center' },
      { id: 'ss-2', type: 'heading', heading: 'Turn Website Visitors Into Daily WhatsApp Leads', align: 'center' },
      { id: 'ss-3', type: 'text', text: 'Hi {{name}}, slow websites and unoptimized ads quietly cost businesses real sales every day. Our team builds mobile-first websites, Top-3 Google Maps listings, and targeted Meta/Google Ads.', align: 'left' },
      { id: 'ss-4', type: 'banner', imageUrl: '', imageAlt: 'Digital Growth Showcase', imageWidth: 100, align: 'center', linkUrl: 'https://pyrow.in/services' },
      { id: 'ss-5', type: 'button', buttonLabel: 'Book a Free 15-Min Call', linkUrl: 'https://pyrow.in/contact', align: 'center' },
      { id: 'ss-6', type: 'footer', heading: 'Pyrow Technologies', text: 'vigneshwaran@pyrow.in • +91 73581 63590 • Puducherry & Tamil Nadu, India', linkUrl: 'https://pyrow.in', align: 'center' },
    ],
  },
  {
    id: 'tpl-executive-note',
    name: 'Simple Executive Announcement',
    category: 'Announcement',
    description: 'Minimal, high-trust personal note layout with highest inbox deliverability.',
    subject_default: 'A quick update from Pyrow for {{name}}',
    preheader_default: 'Important news regarding your business software & support.',
    accent_color: '#7C3AED',
    is_system: true,
    blocks: [
      { id: 'en-1', type: 'header', heading: 'PYROW', text: 'Official Announcement', imageUrl: 'https://pyrow.in/assets/pyrow-icon-transparent.png', align: 'left' },
      { id: 'en-2', type: 'heading', heading: 'Hello {{name}},', align: 'left' },
      { id: 'en-3', type: 'text', text: 'We are reaching out with a quick update about {{product}}. Reply directly to this email if you would like a personalized walkthrough for your team.', align: 'left' },
      { id: 'en-4', type: 'button', buttonLabel: 'Speak With Our Team', linkUrl: 'https://pyrow.in/contact', align: 'left' },
      { id: 'en-5', type: 'footer', heading: 'Pyrow Technologies', text: 'vigneshwaran@pyrow.in • +91 73581 63590 • Puducherry & Tamil Nadu, India', linkUrl: 'https://pyrow.in', align: 'left' },
    ],
  },
];

function escapeHtml(value: string) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function applyPlaceholders(
  text: string,
  vars: { name?: string; email?: string; offer?: string; product?: string; unsubscribeUrl?: string }
) {
  return String(text || '')
    .replace(/\{\{\s*name\s*\}\}/gi, vars.name || 'Valued Customer')
    .replace(/\{\{\s*email\s*\}\}/gi, vars.email || '')
    .replace(/\{\{\s*offer\s*\}\}/gi, vars.offer || 'Special Launch Offer')
    .replace(/\{\{\s*product\s*\}\}/gi, vars.product || 'Pyrow Software Suite')
    .replace(/\{\{\s*unsubscribe_url\s*\}\}/gi, vars.unsubscribeUrl || 'https://pyrow.in/contact');
}

function safeUrl(url?: string) {
  const trimmed = (url || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('mailto:')) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export function renderPromoEmailHtml(params: {
  blocks: EmailBlock[];
  subject: string;
  preheader?: string;
  accentColor?: string;
  vars?: { name?: string; email?: string; offer?: string; product?: string; unsubscribeUrl?: string };
}) {
  const accent = params.accentColor || '#7C3AED';
  const vars = params.vars || {};
  const preheader = escapeHtml(applyPlaceholders(params.preheader || '', vars));
  const title = escapeHtml(applyPlaceholders(params.subject || 'Message from Pyrow', vars));

  const bodyRows = params.blocks
    .map((block) => {
      const align = block.align || 'left';
      const heading = escapeHtml(applyPlaceholders(block.heading || '', vars));
      const text = escapeHtml(applyPlaceholders(block.text || '', vars)).replace(/\n/g, '<br/>');
      const link = safeUrl(applyPlaceholders(block.linkUrl || '', vars));
      const btnLabel = escapeHtml(applyPlaceholders(block.buttonLabel || 'Learn More', vars));
      const width = Math.min(100, Math.max(30, Number(block.imageWidth) || 100));

      if (block.type === 'header') {
        const iconUrl = block.imageUrl || 'https://pyrow.in/assets/pyrow-icon-transparent.png';
        const subtitle = block.text || 'Software • Cloud • Scale';
        return `
          <tr>
            <td class="header-cell" style="padding: 26px 28px 20px 28px; border-bottom: 1px solid #181c2c; background-color: #0c0e17;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td align="${align}">
                    <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="${align === 'center' ? 'margin: 0 auto;' : align === 'right' ? 'margin: 0 0 0 auto;' : ''}">
                      <tr>
                        <td style="vertical-align: middle; padding-right: 12px;">
                          <img
                            src="${escapeHtml(iconUrl)}"
                            alt="Pyrow Mark"
                            width="36"
                            height="36"
                            class="icon-img"
                            style="display: block; width: 36px; height: 36px; border-radius: 8px; border: 0;"
                          />
                        </td>
                        <td style="vertical-align: middle; text-align: left;">
                          <img
                            src="https://pyrow.in/assets/pyrow-logo-transparent.png"
                            alt="Pyrow Software"
                            width="124"
                            class="logo-img"
                            style="display: block; width: 124px; max-width: 124px; height: auto; border: 0;"
                          />
                          <div style="font-size: 9px; font-family: 'Courier New', monospace; color: #a855f7; letter-spacing: 1.2px; text-transform: uppercase; margin-top: 3px;">
                            ${escapeHtml(subtitle)}
                          </div>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>`;
      }

      if (block.type === 'banner') {
        if (!block.imageUrl) {
          return `
            <tr>
              <td align="center" class="content-cell" style="padding: 18px 28px 8px 28px;">
                <div style="background: #131624; border: 1px dashed #2e3450; border-radius: 14px; padding: 30px; color: #94a3b8; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; font-size: 13px;">
                  Promotional Banner Image (upload image in editor)
                </div>
              </td>
            </tr>`;
        }
        const imgTag = `<img src="${escapeHtml(block.imageUrl)}" alt="${escapeHtml(block.imageAlt || 'Promotional Banner')}" style="display: block; width: ${width}%; max-width: 100%; height: auto; border-radius: 14px; border: 1px solid #1f2438; margin: ${align === 'center' ? '0 auto' : align === 'right' ? '0 0 0 auto' : '0'};" />`;
        return `
          <tr>
            <td align="${align}" class="content-cell" style="padding: 18px 28px 10px 28px;">
              ${link ? `<a href="${escapeHtml(link)}" target="_blank" style="text-decoration: none;">${imgTag}</a>` : imgTag}
            </td>
          </tr>`;
      }

      if (block.type === 'heading') {
        return `
          <tr>
            <td align="${align}" class="content-cell" style="padding: 20px 28px 6px 28px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 24px; line-height: 1.25; font-weight: 800; color: #f8fafc; letter-spacing: -0.3px;">
              ${heading}
            </td>
          </tr>`;
      }

      if (block.type === 'text') {
        return `
          <tr>
            <td align="${align}" class="content-cell" style="padding: 8px 28px 16px 28px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 15px; line-height: 1.7; color: #cbd5e1;">
              ${text}
            </td>
          </tr>`;
      }

      if (block.type === 'product') {
        const prodImg = block.imageUrl
          ? `<img src="${escapeHtml(block.imageUrl)}" alt="${escapeHtml(block.imageAlt || heading)}" style="display: block; width: ${width}%; max-width: 100%; height: auto; border-radius: 10px; border: 1px solid #242942; margin-bottom: 14px;" />`
          : '';
        return `
          <tr>
            <td class="content-cell" style="padding: 10px 28px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #131624; border: 1px solid #1f2438; border-radius: 14px;">
                <tr>
                  <td align="${align}" style="padding: 22px;">
                    ${prodImg}
                    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; font-size: 18px; font-weight: 800; color: #f8fafc; margin-bottom: 6px;">${heading}</div>
                    ${block.priceText ? `<div style="font-family: 'Courier New', monospace; font-size: 12px; font-weight: 700; color: #34d399; margin-bottom: 10px; text-transform: uppercase; letter-spacing: 0.5px;">${escapeHtml(applyPlaceholders(block.priceText, vars))}</div>` : ''}
                    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; font-size: 14px; line-height: 1.65; color: #94a3b8; margin-bottom: 16px;">${text}</div>
                    ${link ? `<a href="${escapeHtml(link)}" target="_blank" class="cta-button" style="display: inline-block; background: linear-gradient(90deg, ${accent} 0%, #6366f1 100%); background-color: ${accent}; color: #ffffff; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; font-size: 13px; font-weight: 700; text-decoration: none; padding: 11px 22px; border-radius: 10px;">${btnLabel} &rarr;</a>` : ''}
                  </td>
                </tr>
              </table>
            </td>
          </tr>`;
      }

      if (block.type === 'offer') {
        return `
          <tr>
            <td class="content-cell" style="padding: 14px 28px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background: linear-gradient(135deg, ${accent} 0%, #4f46e5 100%); background-color: ${accent}; border-radius: 16px;">
                <tr>
                  <td align="${align}" style="padding: 26px 24px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;">
                    ${block.badgeText ? `<div style="display: inline-block; background: rgba(255,255,255,0.18); border: 1px solid rgba(255,255,255,0.28); color: #ffffff; font-family: 'Courier New', monospace; font-size: 10px; font-weight: 800; letter-spacing: 1.4px; padding: 5px 12px; border-radius: 999px; margin-bottom: 12px; text-transform: uppercase;">${escapeHtml(block.badgeText)}</div>` : ''}
                    <div style="color: #ffffff; font-size: 25px; font-weight: 800; line-height: 1.25; margin-bottom: 8px; letter-spacing: -0.3px;">${heading}</div>
                    <div style="color: rgba(255,255,255,0.92); font-size: 14px; line-height: 1.6; margin-bottom: 18px;">${text}</div>
                    ${link ? `<a href="${escapeHtml(link)}" target="_blank" class="cta-button" style="display: inline-block; background-color: #ffffff; color: ${accent}; font-size: 13px; font-weight: 800; text-decoration: none; padding: 12px 26px; border-radius: 10px;">${btnLabel} &rarr;</a>` : ''}
                  </td>
                </tr>
              </table>
            </td>
          </tr>`;
      }

      if (block.type === 'button') {
        return `
          <tr>
            <td align="${align}" class="content-cell" style="padding: 14px 28px 22px 28px;">
              <a href="${escapeHtml(link || 'https://pyrow.in')}" target="_blank" class="cta-button" style="display: inline-block; background: linear-gradient(90deg, ${accent} 0%, #9333ea 100%); background-color: ${accent}; color: #ffffff; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; font-size: 14px; font-weight: 700; text-decoration: none; padding: 13px 28px; border-radius: 12px;">
                ${btnLabel} &rarr;
              </a>
            </td>
          </tr>`;
      }

      if (block.type === 'divider') {
        return `
          <tr>
            <td style="padding: 10px 28px;">
              <div style="height: 1px; background-color: #1f2438; line-height: 1px; font-size: 1px;">&nbsp;</div>
            </td>
          </tr>`;
      }

      if (block.type === 'footer') {
        const unsub = safeUrl(vars.unsubscribeUrl || 'https://pyrow.in/contact?unsubscribe=1');
        return `
          <tr>
            <td align="${align}" class="header-cell" style="padding: 24px 28px; background-color: #090b13; border-top: 1px solid #181c2c; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; font-size: 12px; line-height: 1.65; color: #64748b;">
              <div style="margin-bottom: 10px;">
                <img
                  src="https://pyrow.in/assets/pyrow-logo-transparent.png"
                  alt="Pyrow"
                  width="90"
                  style="display: inline-block; width: 90px; height: auto; border: 0; opacity: 0.9;"
                />
              </div>
              <div style="font-weight: 700; color: #e2e8f0; margin-bottom: 4px;">${heading || 'Pyrow Technologies'}</div>
              <div style="color: #94a3b8;">${text}</div>
              <div style="margin-top: 10px;">
                <a href="https://pyrow.in" style="color: #a855f7; text-decoration: none; font-weight: 600;">Website</a> &nbsp;&bull;&nbsp;
                <a href="https://www.linkedin.com/company/pyrow-in" style="color: #a855f7; text-decoration: none; font-weight: 600;">LinkedIn</a> &nbsp;&bull;&nbsp;
                <a href="https://www.instagram.com/pyrow.in" style="color: #a855f7; text-decoration: none; font-weight: 600;">Instagram</a>
              </div>
              <div style="margin-top: 12px; font-size: 11px; color: #64748b;">
                Sent by Pyrow &lt;vigneshwaran@pyrow.in&gt; &bull;
                <a href="${escapeHtml(unsub)}" style="color: #94a3b8; text-decoration: underline;">Unsubscribe</a>
              </div>
            </td>
          </tr>`;
      }

      return '';
    })
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <style>
    @media only screen and (max-width: 600px) {
      .email-shell { width: 100% !important; border-radius: 12px !important; margin: 0 !important; }
      .email-outer-td { padding: 12px 6px !important; }
      .content-cell { padding: 16px 16px !important; }
      .header-cell { padding: 20px 16px !important; }
      .logo-img { width: 105px !important; max-width: 105px !important; height: auto !important; }
      .icon-img { width: 32px !important; height: 32px !important; }
      .cta-button { width: 100% !important; display: block !important; box-sizing: border-box !important; text-align: center !important; }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #06070b; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased; color: #e2e8f0;">
  <div style="display: none; max-height: 0; overflow: hidden; opacity: 0; mso-hide: all;">${preheader}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #06070b; padding: 24px 8px;">
    <tr>
      <td align="center" class="email-outer-td">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" class="email-shell" style="width: 100%; max-width: 600px; background-color: #0c0e17; border: 1px solid #1e2235; border-radius: 20px; overflow: hidden; margin: 0 auto;">
          <tr>
            <td height="4" style="background: linear-gradient(90deg, ${accent} 0%, #a855f7 50%, #ec4899 100%); line-height: 4px; font-size: 4px;">&nbsp;</td>
          </tr>
          ${bodyRows}
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function renderPromoEmailText(params: {
  blocks: EmailBlock[];
  subject: string;
  vars?: { name?: string; email?: string; offer?: string; product?: string; unsubscribeUrl?: string };
}) {
  const vars = params.vars || {};
  const lines = [applyPlaceholders(params.subject, vars), ''];
  for (const b of params.blocks) {
    if (b.heading) lines.push(applyPlaceholders(b.heading, vars));
    if (b.text) lines.push(applyPlaceholders(b.text, vars));
    if (b.buttonLabel && b.linkUrl) lines.push(`${b.buttonLabel}: ${applyPlaceholders(b.linkUrl, vars)}`);
    lines.push('');
  }
  lines.push('---');
  lines.push('Sent by Pyrow (vigneshwaran@pyrow.in)');
  return lines.join('\n').trim();
}
