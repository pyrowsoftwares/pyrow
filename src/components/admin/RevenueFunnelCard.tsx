import React, { useMemo } from 'react';
import { Filter, Globe, Download } from 'lucide-react';
import { EnquiryRecord, InvoiceRecord, QuotationRecord } from '../../lib/supabase';
import { ClientProjectRecord } from '../../lib/clientService';

interface RevenueFunnelCardProps {
  enquiries: EnquiryRecord[];
  quotations: QuotationRecord[];
  invoices: InvoiceRecord[];
  clientProjects: ClientProjectRecord[];
  onNavigateTab: (tabId: string) => void;
}

export const RevenueFunnelCard: React.FC<RevenueFunnelCardProps> = ({
  enquiries,
  quotations,
  invoices,
  clientProjects,
  onNavigateTab,
}) => {
  const analytics = useMemo(() => {
    const totalLeads = enquiries.length;
    const contactedLeads = enquiries.filter((e) => (e.status || 'new') !== 'new').length;
    const totalQuoted = quotations.length;
    const acceptedQuotes = quotations.filter((q) => q.status === 'accepted').length;
    const activeClients = clientProjects.filter((p) => p.status !== 'archived').length;
    const paidInvoices = invoices.filter((i) => i.status === 'paid').length;

    const maxCount = Math.max(1, totalLeads, totalQuoted, activeClients, paidInvoices);

    const stages = [
      { label: 'Leads Received', count: totalLeads, color: 'bg-violet-500', tabId: 'enquiries' },
      { label: 'Contacted / Active', count: contactedLeads, color: 'bg-indigo-500', tabId: 'enquiries' },
      { label: 'Quotations Sent', count: totalQuoted, color: 'bg-blue-500', tabId: 'quotations' },
      { label: 'Quotes Accepted', count: acceptedQuotes, color: 'bg-cyan-500', tabId: 'quotations' },
      { label: 'Client Projects', count: activeClients, color: 'bg-teal-500', tabId: 'clients' },
      { label: 'Paid Invoices', count: paidInvoices, color: 'bg-emerald-500', tabId: 'billing' },
    ];

    // Group enquiries by source_page for SEO / Marketing ROI attribution
    const pageCounts: Record<string, number> = {};
    enquiries.forEach((e) => {
      const key = (e.source_page || '/').trim() || '/';
      pageCounts[key] = (pageCounts[key] || 0) + 1;
    });

    const topPages = Object.entries(pageCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    const leadToQuotePct = totalLeads > 0 ? Math.round((totalQuoted / totalLeads) * 100) : 0;

    return { stages, maxCount, topPages, leadToQuotePct };
  }, [enquiries, quotations, invoices, clientProjects]);

  const handleExportLeadsCsv = () => {
    const esc = (v: string | null | undefined) => {
      const s = String(v ?? '');
      return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const header = ['Date', 'Name', 'Email', 'Phone', 'Company', 'Type', 'Service', 'Budget', 'Status', 'Source Page'];
    const lines = [header.join(',')];
    enquiries.forEach((e) => {
      lines.push(
        [
          e.created_at ? e.created_at.slice(0, 10) : '',
          e.name,
          e.email,
          e.phone,
          e.company,
          e.type,
          e.service || e.software_requested,
          e.budget,
          e.status || 'new',
          e.source_page || '/',
        ]
          .map(esc)
          .join(',')
      );
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pyrow-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      {/* Lead-to-Cash Funnel */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-violet-500" />
            <h3 className="text-sm font-bold font-display text-slate-900 dark:text-white">
              Lead-to-Cash Funnel
            </h3>
          </div>
          <span className="text-[11px] font-mono text-violet-600 dark:text-violet-300 font-bold">
            {analytics.leadToQuotePct}% Quoted
          </span>
        </div>

        <div className="space-y-2.5">
          {analytics.stages.map((st) => {
            const widthPct = st.count === 0 ? 0 : Math.max(6, Math.round((st.count / analytics.maxCount) * 100));
            return (
              <button
                key={st.label}
                type="button"
                onClick={() => onNavigateTab(st.tabId)}
                className="w-full text-left space-y-1 group cursor-pointer"
              >
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-slate-600 dark:text-zinc-300 group-hover:text-violet-500 transition-colors">
                    {st.label}
                  </span>
                  <span className="font-bold text-slate-900 dark:text-white tabular-nums">{st.count}</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-white/5 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${st.color}`}
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Top Lead-Converting Pages */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 space-y-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-cyan-500" />
            <h3 className="text-sm font-bold font-display text-slate-900 dark:text-white">
              Top Lead-Converting Pages
            </h3>
          </div>
          <button
            type="button"
            onClick={handleExportLeadsCsv}
            className="px-2.5 py-1 rounded-lg bg-emerald-600/15 hover:bg-emerald-600/25 text-emerald-600 dark:text-emerald-300 text-[11px] font-mono font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <Download className="w-3 h-3" />
            <span>Export Leads CSV</span>
          </button>
        </div>

        {analytics.topPages.length === 0 ? (
          <div className="p-6 text-center text-xs font-mono text-slate-500 dark:text-zinc-400">
            No lead source pages recorded yet.
          </div>
        ) : (
          <div className="space-y-2">
            {analytics.topPages.map(([path, count], idx) => (
              <div
                key={path}
                className="px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.06] flex items-center justify-between gap-3 text-xs font-mono"
              >
                <span className="truncate text-slate-700 dark:text-zinc-200">
                  <span className="text-slate-400 mr-1.5">#{idx + 1}</span>
                  {path}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 text-[10px] font-bold shrink-0 tabular-nums">
                  {count} lead{count > 1 ? 's' : ''}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default RevenueFunnelCard;
