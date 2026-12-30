const VISIT_KEY = 'pyrow_marketing_visit';
const SEARCH_HOSTS = new Set([
  'google.com', 'google.co.in', 'google.co.uk', 'google.ca', 'google.com.au', 'google.ae',
  'google.com.sg', 'google.de', 'google.fr', 'bing.com', 'duckduckgo.com', 'search.yahoo.com',
]);

export type VisitAttribution = {
  landingPage: string;
  channel: 'search' | 'campaign' | 'referral' | 'direct';
};

let currentVisit: VisitAttribution | undefined;

export function normalizePublicPath(value: unknown): string | null {
  if (typeof value !== 'string' || !/^\/(?:[\w%-]+(?:\/[\w%-]+)*\/*)?$/.test(value)) return null;
  const path = value.replace(/\/+$/, '') || '/';
  return /^\/(admin|hr)(?:\/|$)/.test(path) ? null : path;
}

function getHostname(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

export function isSearchReferrer(url: string) {
  return SEARCH_HOSTS.has(getHostname(url));
}

export function getVisitAttribution(value?: string): VisitAttribution | undefined {
  if (typeof window === 'undefined') return;
  const path = normalizePublicPath(value ?? window.location.pathname);
  if (!path) return;
  if (currentVisit) return currentVisit;

  try {
    const saved = window.sessionStorage.getItem(VISIT_KEY);
    if (saved) {
      const { landingPage, channel } = JSON.parse(saved);
      const landing = normalizePublicPath(landingPage);
      if (landing && (channel === 'search' || channel === 'campaign' || channel === 'referral' || channel === 'direct')) {
        return (currentVisit = { landingPage: landing, channel });
      }
    }
  } catch {
    // A malformed or unavailable storage entry should not interrupt the enquiry flow.
  }

  const params = new URLSearchParams(window.location.search);
  const campaign = ['gclid', 'gbraid', 'wbraid', 'msclkid', 'utm_source', 'utm_medium', 'utm_campaign']
    .some((key) => Boolean(params.get(key)));
  const referringHost = getHostname(document.referrer);
  const externalReferrer = referringHost && referringHost !== getHostname(window.location.href);
  const channel = campaign ? 'campaign'
    : isSearchReferrer(document.referrer) ? 'search'
      : externalReferrer ? 'referral' : 'direct';
  currentVisit = { landingPage: path, channel };
  try {
    window.sessionStorage.setItem(VISIT_KEY, JSON.stringify(currentVisit));
  } catch {
    // In-memory attribution still covers navigation in the current document.
  }
  return currentVisit;
}

export function trackMarketingEvent(event: 'whatsapp_click' | 'generate_lead', source: string, type?: string) {
  if (typeof window === 'undefined') return;
  const pagePath = normalizePublicPath(source);
  if (!pagePath) return;
  const visit = getVisitAttribution(pagePath);
  const tagWindow = window as Window & { dataLayer?: Record<string, string>[] };
  try {
    (tagWindow.dataLayer ??= []).push({
      event,
      page_path: pagePath,
      landing_page: visit?.landingPage ?? pagePath,
      ...(type ? { lead_type: type } : {}),
    });
  } catch {
    // Tracking should never interfere with a successful enquiry or navigation.
  }
}
