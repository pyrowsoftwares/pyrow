import { normalizePublicPath } from '../../lib/marketingAnalytics';
import type { EnquiryRecord } from '../../lib/supabase';

const WINDOW_DAYS = 30;
const SEARCH_CONSOLE = 'https://search.google.com/search-console/performance/search-analytics?resource_id=sc-domain%3Apyrow.in';
const PRIORITY_PAGES = [
  ['Homepage', '/'],
  ['Karaikal CRM', '/locations/karaikal/crm-software'],
  ['Puducherry CRM', '/locations/puducherry/crm-software'],
  ['Pricing', '/pricing'],
  ['Contact', '/contact'],
];

function searchConsolePage(path: string) {
  return `${SEARCH_CONSOLE}&page=${encodeURIComponent('!https://pyrow.in' + path)}`;
}

export function summarizeLandingEnquiries(enquiries: EnquiryRecord[], now = Date.now()) {
  const cutoff = now - WINDOW_DAYS * 86_400_000;
  const pages = new Map<string, { total: number; demos: number; search: number }>();
  let unattributed = 0;

  for (const enquiry of enquiries) {
    const submittedAt = Date.parse(enquiry.created_at ?? '');
    if (!(submittedAt >= cutoff && submittedAt <= now) || enquiry.type === 'newsletter') continue;
    const page = normalizePublicPath(enquiry.raw_data?.attribution?.landingPage);
    if (!page) {
      unattributed += 1;
      continue;
    }
    const row = pages.get(page) ?? { total: 0, demos: 0, search: 0 };
    row.total += 1;
    if (enquiry.type === 'demo_request') row.demos += 1;
    if (enquiry.raw_data?.attribution?.channel === 'search') row.search += 1;
    pages.set(page, row);
  }

  return {
    unattributed,
    pages: [...pages.entries()].sort(([aPath, a], [bPath, b]) => b.total - a.total || aPath.localeCompare(bPath)),
  };
}

export function LandingPageEnquiries({ enquiries }: { enquiries: EnquiryRecord[] }) {
  const { pages, unattributed } = summarizeLandingEnquiries(enquiries);
  return (
    <section className="rounded-[28px] border border-slate-200 bg-white p-6 dark:border-white/[0.08] dark:bg-slate-900/60">
      <h3 className="text-base font-bold text-slate-900 dark:text-white">Enquiries by landing page</h3>
      <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">
        Completed enquiries over the last {WINDOW_DAYS} days, grouped by the first page in the visitor’s session.
      </p>
      <nav aria-label="Priority Search Console pages" className="mt-4 flex flex-wrap gap-2">
        {PRIORITY_PAGES.map(([label, path]) => (
          <a key={path} href={searchConsolePage(path)} target="_blank" rel="noreferrer" className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-violet-700 hover:border-violet-500 dark:border-white/10 dark:text-violet-300">
            {label} in Search Console
          </a>
        ))}
      </nav>
      {pages.length > 0 ? (
        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-700 dark:text-zinc-300">
            <thead><tr><th scope="col" className="pb-2 pr-4">Landing page</th><th scope="col" className="pb-2 pr-4 text-right">Enquiries</th><th scope="col" className="pb-2 pr-4 text-right">Demos</th><th scope="col" className="pb-2 text-right">Search referrals</th></tr></thead>
            <tbody>
              {pages.map(([path, row]) => (
                <tr key={path} className="border-t border-slate-200 dark:border-white/10">
                  <td className="break-all py-2 pr-4">{path}</td>
                  <td className="py-2 pr-4 text-right tabular-nums">{row.total}</td>
                  <td className="py-2 pr-4 text-right tabular-nums">{row.demos}</td>
                  <td className="py-2 text-right tabular-nums">{row.search}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p className="mt-5 text-sm text-slate-600 dark:text-zinc-400">No attributed enquiries in this period.</p>}
      {unattributed > 0 && <p className="mt-3 text-xs text-slate-600 dark:text-zinc-400">Enquiries without a recorded landing page: {unattributed}</p>}
    </section>
  );
}
