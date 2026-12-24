import React, { useMemo } from 'react';
import {
  AlertCircle,
  Clock,
  RefreshCw,
  TrendingUp,
  Wallet,
  CalendarClock,
  ArrowRight,
  CheckCircle2,
  MessageCircle,
} from 'lucide-react';
import { EnquiryRecord, InvoiceRecord, QuotationRecord } from '../../lib/supabase';
import { ClientActivityLogRecord, ClientProjectRecord } from '../../lib/clientService';

interface ExecutiveActionCenterProps {
  enquiries: EnquiryRecord[];
  quotations: QuotationRecord[];
  invoices: InvoiceRecord[];
  clientProjects: ClientProjectRecord[];
  clientActivityLogs: ClientActivityLogRecord[];
  onNavigateTab: (tabId: string) => void;
}

interface ActionItem {
  id: string;
  severity: 'high' | 'medium' | 'info';
  badge: string;
  title: string;
  subtitle: string;
  tabId: string;
  whatsappUrl?: string;
}

const getTodayKey = (): string => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const addDaysKey = (days: number): string => {
  const dt = new Date();
  dt.setDate(dt.getDate() + days);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const buildWaLink = (phone?: string | null, message?: string): string | undefined => {
  if (!phone) return undefined;
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 10) return undefined;
  const target = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${target}?text=${encodeURIComponent(message || 'Hi from Pyrow Technologies!')}`;
};

export const ExecutiveActionCenter: React.FC<ExecutiveActionCenterProps> = ({
  enquiries,
  quotations,
  invoices,
  clientProjects,
  clientActivityLogs,
  onNavigateTab,
}) => {
  const stats = useMemo(() => {
    const todayKey = getTodayKey();
    const in7DaysKey = addDaysKey(7);
    const in30DaysKey = addDaysKey(30);
    const nowMs = Date.now();
    const dayMs = 86400000;

    let pendingReceivables = 0;
    let overdueAmount = 0;
    let overdueCount = 0;
    let monthlyRecurring = 0;

    const actionItems: ActionItem[] = [];

    invoices.forEach((inv) => {
      if (inv.status === 'cancelled') return;
      const maint = Number(inv.monthly_maintenance || 0);
      if (maint > 0 && inv.status !== 'overdue') {
        monthlyRecurring += maint;
      }

      if (inv.status === 'paid') return;

      const balance = Math.max(0, Number(inv.total_amount || 0) - Number(inv.amount_paid || 0));
      pendingReceivables += balance;

      const isOverdue = inv.status === 'overdue' || (Boolean(inv.due_date) && String(inv.due_date).slice(0, 10) < todayKey);
      const isDueSoon = !isOverdue && Boolean(inv.due_date) && String(inv.due_date).slice(0, 10) <= in7DaysKey;

      if (isOverdue) {
        overdueCount += 1;
        overdueAmount += balance;
        actionItems.push({
          id: `inv-${inv.id || inv.invoice_number}`,
          severity: 'high',
          badge: 'Overdue Invoice',
          title: `${inv.invoice_number} — ${inv.client_company || inv.client_name}`,
          subtitle: `₹${balance.toLocaleString('en-IN')} due${inv.due_date ? ` (was ${String(inv.due_date).slice(0, 10)})` : ''}`,
          tabId: 'billing',
          whatsappUrl: buildWaLink(
            inv.client_phone,
            `Hello ${inv.client_name}, gentle reminder from Pyrow Technologies regarding invoice ${inv.invoice_number} with pending balance ₹${balance.toLocaleString('en-IN')}. Please let us know if you need any details.`
          ),
        });
      } else if (isDueSoon) {
        actionItems.push({
          id: `inv-soon-${inv.id || inv.invoice_number}`,
          severity: 'medium',
          badge: 'Due Soon',
          title: `${inv.invoice_number} — ${inv.client_company || inv.client_name}`,
          subtitle: `₹${balance.toLocaleString('en-IN')} due on ${String(inv.due_date).slice(0, 10)}`,
          tabId: 'billing',
          whatsappUrl: buildWaLink(
            inv.client_phone,
            `Hello ${inv.client_name}, friendly reminder that invoice ${inv.invoice_number} (₹${balance.toLocaleString('en-IN')}) is due on ${String(inv.due_date).slice(0, 10)}. Thank you!`
          ),
        });
      }
    });

    // AMC Renewals within 30 days
    let amcUpcomingCount = 0;
    clientProjects.forEach((proj) => {
      if (proj.status === 'archived' || !proj.amc_renewal_date) return;
      const renewalDate = proj.amc_renewal_date.slice(0, 10);
      if (renewalDate <= in30DaysKey) {
        amcUpcomingCount += 1;
        const isPast = renewalDate < todayKey;
        actionItems.push({
          id: `amc-${proj.id}`,
          severity: isPast ? 'high' : 'medium',
          badge: isPast ? 'AMC Overdue' : 'AMC Renewal',
          title: `${proj.project_name} (${proj.client_name})`,
          subtitle: `Renewal date: ${renewalDate}`,
          tabId: 'clients',
          whatsappUrl: buildWaLink(
            proj.contact_phone,
            `Hello ${proj.client_name}, your annual maintenance (AMC) for ${proj.project_name} is scheduled for renewal on ${renewalDate}. Shall we share the renewal quote?`
          ),
        });
      }
    });

    // Quote win rate & expiring quotations
    const decidedQuotes = quotations.filter((q) => q.status === 'accepted' || q.status === 'rejected');
    const acceptedQuotes = quotations.filter((q) => q.status === 'accepted');
    const winRate =
      decidedQuotes.length > 0 ? Math.round((acceptedQuotes.length / decidedQuotes.length) * 100) : 0;
    const openQuoteValue = quotations
      .filter((q) => q.status === 'draft' || q.status === 'sent')
      .reduce((sum, q) => sum + Number(q.total_amount || 0), 0);

    quotations.forEach((q) => {
      if (q.status === 'accepted' || q.status === 'rejected' || !q.valid_until) return;
      const validKey = String(q.valid_until).slice(0, 10);
      if (validKey <= in7DaysKey) {
        actionItems.push({
          id: `quo-${q.id || q.quote_number}`,
          severity: validKey < todayKey ? 'medium' : 'info',
          badge: validKey < todayKey ? 'Quote Expired' : 'Expiring Quote',
          title: `${q.quote_number} — ${q.client_name}`,
          subtitle: `₹${Number(q.total_amount || 0).toLocaleString('en-IN')} • Valid until ${validKey}`,
          tabId: 'quotations',
          whatsappUrl: buildWaLink(
            q.client_phone,
            `Hello ${q.client_name}, checking in on our quotation ${q.quote_number} for "${q.project_title}" (valid until ${validKey}). Happy to answer any questions or lock in the scope!`
          ),
        });
      }
    });

    // Unanswered leads older than 24h
    let staleLeadCount = 0;
    enquiries.forEach((enq) => {
      if ((enq.status || 'new') !== 'new' || !enq.created_at) return;
      const ageMs = nowMs - new Date(enq.created_at).getTime();
      if (ageMs > dayMs) {
        staleLeadCount += 1;
        const daysOld = Math.floor(ageMs / dayMs);
        actionItems.push({
          id: `enq-${enq.id || enq.email}`,
          severity: daysOld >= 3 ? 'high' : 'info',
          badge: `Lead ${daysOld}d Old`,
          title: `${enq.name || enq.email || 'New Lead'}${enq.company ? ` (${enq.company})` : ''}`,
          subtitle: `${enq.service || enq.software_requested || enq.type} • Not contacted yet`,
          tabId: 'enquiries',
          whatsappUrl: buildWaLink(
            enq.phone,
            `Hello ${enq.name || 'there'}, thank you for reaching out to Pyrow Technologies regarding ${enq.service || enq.software_requested || 'our services'}. When is a good time for a quick 10-minute call?`
          ),
        });
      }
    });

    // Due client follow-ups from activity logs
    const projMap: Record<string, ClientProjectRecord> = {};
    clientProjects.forEach((p) => {
      projMap[p.id] = p;
    });

    clientActivityLogs.forEach((log) => {
      if (!log.next_followup_date || log.status_tag === 'resolved') return;
      const fDate = log.next_followup_date.slice(0, 10);
      if (fDate <= todayKey) {
        const proj = projMap[log.client_project_id];
        actionItems.push({
          id: `fu-${log.id}`,
          severity: fDate < todayKey ? 'high' : 'medium',
          badge: 'Follow-Up Due',
          title: proj ? `${proj.client_name} — ${log.title}` : log.title,
          subtitle: `Scheduled for ${fDate}`,
          tabId: 'clients',
          whatsappUrl: proj
            ? buildWaLink(
                proj.contact_phone,
                `Hello ${proj.client_name}, following up on "${log.title}" for ${proj.project_name}.`
              )
            : undefined,
        });
      }
    });

    const severityRank = { high: 0, medium: 1, info: 2 };
    actionItems.sort((a, b) => severityRank[a.severity] - severityRank[b.severity]);

    return {
      pendingReceivables,
      overdueAmount,
      overdueCount,
      monthlyRecurring,
      amcUpcomingCount,
      winRate,
      decidedCount: decidedQuotes.length,
      openQuoteValue,
      staleLeadCount,
      actionItems,
    };
  }, [enquiries, quotations, invoices, clientProjects, clientActivityLogs]);

  return (
    <div className="space-y-4">
      {/* Live Business Pulse KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <button
          type="button"
          onClick={() => onNavigateTab('billing')}
          className="text-left p-4 rounded-xl bg-white dark:bg-[#0E121D] border border-slate-200/90 dark:border-white/[0.08] hover:border-amber-500/40 transition-colors shadow-sm cursor-pointer"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">Pending Receivables</span>
            <Wallet className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold font-display text-amber-600 dark:text-amber-400 tabular-nums">
            ₹{stats.pendingReceivables.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] font-mono text-slate-500 dark:text-zinc-400 mt-1.5">
            {stats.overdueCount > 0 ? (
              <span className="text-rose-500 font-bold">
                {stats.overdueCount} overdue (₹{stats.overdueAmount.toLocaleString('en-IN')})
              </span>
            ) : (
              'No overdue invoices'
            )}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('billing')}
          className="text-left p-4 rounded-xl bg-white dark:bg-[#0E121D] border border-slate-200/90 dark:border-white/[0.08] hover:border-emerald-500/40 transition-colors shadow-sm cursor-pointer"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">Recurring Maintenance</span>
            <RefreshCw className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold font-display text-emerald-600 dark:text-emerald-400 tabular-nums">
            ₹{stats.monthlyRecurring.toLocaleString('en-IN')}
            <span className="text-xs font-mono text-slate-400 font-normal">/mo</span>
          </div>
          <div className="text-[11px] font-mono text-slate-500 dark:text-zinc-400 mt-1.5">
            {stats.amcUpcomingCount > 0
              ? `${stats.amcUpcomingCount} AMC renewal(s) in 30d`
              : 'All AMC renewals clear'}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('quotations')}
          className="text-left p-4 rounded-xl bg-white dark:bg-[#0E121D] border border-slate-200/90 dark:border-white/[0.08] hover:border-violet-500/40 transition-colors shadow-sm cursor-pointer"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">Quote Win Rate</span>
            <TrendingUp className="w-4 h-4 text-violet-500" />
          </div>
          <div className="text-2xl font-bold font-display text-violet-600 dark:text-violet-400 tabular-nums">
            {stats.decidedCount > 0 ? `${stats.winRate}%` : '—'}
          </div>
          <div className="text-[11px] font-mono text-slate-500 dark:text-zinc-400 mt-1.5">
            Open quotes: ₹{stats.openQuoteValue.toLocaleString('en-IN')}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateTab('enquiries')}
          className="text-left p-4 rounded-xl bg-white dark:bg-[#0E121D] border border-slate-200/90 dark:border-white/[0.08] hover:border-rose-500/40 transition-colors shadow-sm cursor-pointer"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500 dark:text-zinc-400">Leads Waiting &gt; 24h</span>
            <Clock className="w-4 h-4 text-rose-500" />
          </div>
          <div className={`text-2xl font-bold font-display tabular-nums ${stats.staleLeadCount > 0 ? 'text-rose-500' : 'text-slate-900 dark:text-white'}`}>
            {stats.staleLeadCount}
          </div>
          <div className="text-[11px] font-mono text-slate-500 dark:text-zinc-400 mt-1.5">
            {stats.staleLeadCount > 0 ? 'Follow up to protect conversion' : 'Fast lead response ✓'}
          </div>
        </button>
      </div>

      {/* Action Needed Today Queue */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <div className={`p-2 rounded-xl ${stats.actionItems.length > 0 ? 'bg-amber-500/15 text-amber-500' : 'bg-emerald-500/15 text-emerald-500'}`}>
              {stats.actionItems.length > 0 ? <AlertCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
            </div>
            <div>
              <h3 className="text-sm font-bold font-display text-slate-900 dark:text-white">
                Action Needed Today ({stats.actionItems.length})
              </h3>
              <p className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">
                Overdue invoices, AMC renewals, expiring quotes, due follow-ups &amp; unanswered leads
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-[10px] font-mono text-slate-400">
            <CalendarClock className="w-3.5 h-3.5" />
            Live business queue
          </span>
        </div>

        {stats.actionItems.length === 0 ? (
          <div className="p-5 rounded-xl bg-emerald-500/[0.05] border border-emerald-500/20 text-xs font-mono text-emerald-700 dark:text-emerald-300 text-center">
            All clear — no overdue payments, renewals, or stale leads right now.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-white/5">
            {stats.actionItems.slice(0, 8).map((item) => {
              const badgeTone =
                item.severity === 'high'
                  ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300'
                  : item.severity === 'medium'
                    ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                    : 'bg-blue-500/15 text-blue-600 dark:text-blue-300';

              return (
                <div key={item.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${badgeTone}`}>
                        {item.badge}
                      </span>
                      <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {item.title}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">
                      {item.subtitle}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {item.whatsappUrl && (
                      <a
                        href={item.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-mono font-bold inline-flex items-center gap-1"
                      >
                        <MessageCircle className="w-3 h-3" />
                        <span>Nudge</span>
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => onNavigateTab(item.tabId)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/5 hover:bg-violet-500/15 text-slate-700 dark:text-zinc-200 hover:text-violet-600 dark:hover:text-violet-300 text-[11px] font-mono font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>Open</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ExecutiveActionCenter;
