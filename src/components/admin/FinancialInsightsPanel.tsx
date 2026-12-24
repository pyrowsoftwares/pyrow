import React, { useMemo } from 'react';
import { BarChart3, Clock, Crown } from 'lucide-react';
import { InvoiceRecord } from '../../lib/supabase';

interface FinancialInsightsPanelProps {
  invoices: InvoiceRecord[];
  onNavigateTab: (tabId: string) => void;
}

const getMonthKey = (dt: Date): string => {
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
};

const formatShortMonth = (ym: string): string => {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, (m || 1) - 1, 1).toLocaleString('en-IN', { month: 'short' });
};

export const FinancialInsightsPanel: React.FC<FinancialInsightsPanelProps> = ({
  invoices,
  onNavigateTab,
}) => {
  const data = useMemo(() => {
    const now = new Date();
    const nowMs = now.getTime();
    const dayMs = 86400000;

    // 1. Last 6 months revenue trend
    const months: { key: string; label: string; paid: number; pending: number }[] = [];
    for (let i = 5; i >= 0; i -= 1) {
      const dt = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = getMonthKey(dt);
      months.push({ key, label: formatShortMonth(key), paid: 0, pending: 0 });
    }
    const monthMap: Record<string, { paid: number; pending: number }> = {};
    months.forEach((m) => {
      monthMap[m.key] = m;
    });

    invoices.forEach((inv) => {
      if (inv.status === 'cancelled') return;
      const ym = String(inv.created_at || '').slice(0, 7);
      const bucket = monthMap[ym];
      if (!bucket) return;
      const total = Number(inv.total_amount || 0);
      const paid = inv.status === 'paid' ? total : Math.min(total, Number(inv.amount_paid || 0));
      const pending = Math.max(0, total - paid);
      bucket.paid += paid;
      bucket.pending += pending;
    });

    const maxMonthTotal = Math.max(1, ...months.map((m) => m.paid + m.pending));
    const currentPaid = months[months.length - 1]?.paid || 0;
    const prevPaid = months[months.length - 2]?.paid || 0;
    const momDeltaPct =
      prevPaid > 0 ? Math.round(((currentPaid - prevPaid) / prevPaid) * 100) : currentPaid > 0 ? 100 : 0;

    // 2. Invoice Aging Buckets (unpaid balances only)
    const aging = [
      { id: '0-15', label: '0–15 Days', count: 0, amount: 0, tone: 'bg-blue-500/15 text-blue-600 dark:text-blue-300' },
      { id: '16-30', label: '16–30 Days', count: 0, amount: 0, tone: 'bg-amber-500/15 text-amber-700 dark:text-amber-300' },
      { id: '31-60', label: '31–60 Days', count: 0, amount: 0, tone: 'bg-orange-500/15 text-orange-600 dark:text-orange-300' },
      { id: '60+', label: '60+ Days', count: 0, amount: 0, tone: 'bg-rose-500/15 text-rose-600 dark:text-rose-300' },
    ];

    invoices.forEach((inv) => {
      if (inv.status === 'paid' || inv.status === 'cancelled') return;
      const balance = Math.max(0, Number(inv.total_amount || 0) - Number(inv.amount_paid || 0));
      if (balance <= 0) return;

      const refDateStr = inv.due_date || inv.created_at;
      const refMs = refDateStr ? new Date(refDateStr).getTime() : nowMs;
      const ageDays = Math.max(0, Math.floor((nowMs - refMs) / dayMs));

      const idx = ageDays <= 15 ? 0 : ageDays <= 30 ? 1 : ageDays <= 60 ? 2 : 3;
      aging[idx].count += 1;
      aging[idx].amount += balance;
    });

    // 3. Top 5 VIP Clients by Lifetime Value (LTV)
    const clientTotals: Record<string, { name: string; total: number; paid: number; count: number }> = {};
    invoices.forEach((inv) => {
      if (inv.status === 'cancelled') return;
      const name = (inv.client_company || inv.client_name || 'Unknown Client').trim();
      const key = name.toLowerCase();
      if (!clientTotals[key]) {
        clientTotals[key] = { name, total: 0, paid: 0, count: 0 };
      }
      const total = Number(inv.total_amount || 0);
      const paid = inv.status === 'paid' ? total : Math.min(total, Number(inv.amount_paid || 0));
      clientTotals[key].total += total;
      clientTotals[key].paid += paid;
      clientTotals[key].count += 1;
    });

    const topClients = Object.values(clientTotals)
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);

    return { months, maxMonthTotal, momDeltaPct, aging, topClients };
  }, [invoices]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* 6-Month Revenue Trend */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-emerald-500" />
            <h3 className="text-sm font-bold font-display text-slate-900 dark:text-white">
              6-Month Revenue Trend
            </h3>
          </div>
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
              data.momDeltaPct >= 0
                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                : 'bg-rose-500/15 text-rose-500'
            }`}
          >
            {data.momDeltaPct >= 0 ? '+' : ''}{data.momDeltaPct}% MoM
          </span>
        </div>

        <div className="h-36 flex items-end justify-between gap-2 pt-4">
          {data.months.map((m) => {
            const total = m.paid + m.pending;
            const totalH = total === 0 ? 4 : Math.max(10, Math.round((total / data.maxMonthTotal) * 100));
            const paidShare = total > 0 ? Math.round((m.paid / total) * 100) : 0;
            return (
              <div key={m.key} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                <div className="w-full max-w-[34px] h-[108px] flex flex-col justify-end rounded-lg bg-slate-100 dark:bg-white/5 overflow-hidden" title={`${m.label}: Paid ₹${m.paid.toLocaleString('en-IN')} • Pending ₹${m.pending.toLocaleString('en-IN')}`}>
                  <div className="w-full flex flex-col justify-end" style={{ height: `${totalH}%` }}>
                    <div className="w-full bg-amber-400/80" style={{ height: `${100 - paidShare}%` }} />
                    <div className="w-full bg-emerald-500" style={{ height: `${paidShare}%` }} />
                  </div>
                </div>
                <span className="text-[10px] font-mono text-slate-500 dark:text-zinc-400">{m.label}</span>
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-4 text-[10px] font-mono text-slate-500 dark:text-zinc-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-sm bg-emerald-500" /> Paid
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-sm bg-amber-400/80" /> Pending
          </span>
        </div>
      </div>

      {/* Invoice Aging Breakdown */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-bold font-display text-slate-900 dark:text-white">
              Invoice Aging
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('billing')}
            className="text-[11px] font-mono font-bold text-violet-500 hover:underline cursor-pointer"
          >
            Billing →
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {data.aging.map((bucket) => (
            <button
              key={bucket.id}
              type="button"
              onClick={() => onNavigateTab('billing')}
              className="text-left p-3 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10 hover:border-violet-500/30 transition-colors cursor-pointer space-y-1"
            >
              <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-mono font-bold uppercase ${bucket.tone}`}>
                {bucket.label}
              </span>
              <div className="text-base font-black font-display text-slate-900 dark:text-white tabular-nums">
                ₹{bucket.amount.toLocaleString('en-IN')}
              </div>
              <div className="text-[10px] font-mono text-slate-500 dark:text-zinc-400">
                {bucket.count} unpaid invoice{bucket.count === 1 ? '' : 's'}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Top Clients by Lifetime Value (LTV) */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Crown className="w-4 h-4 text-violet-500" />
            <h3 className="text-sm font-bold font-display text-slate-900 dark:text-white">
              Top Clients (LTV)
            </h3>
          </div>
          <span className="text-[10px] font-mono text-slate-400">Repeat value</span>
        </div>

        {data.topClients.length === 0 ? (
          <div className="p-6 text-center text-xs font-mono text-slate-500 dark:text-zinc-400">
            No billed clients yet.
          </div>
        ) : (
          <div className="space-y-3">
            {data.topClients.map((client, idx) => {
              const paidPct = client.total > 0 ? Math.round((client.paid / client.total) * 100) : 0;
              return (
                <div key={client.name} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs font-mono">
                    <span className="truncate font-bold text-slate-800 dark:text-zinc-200">
                      <span className="text-slate-400 mr-1.5">#{idx + 1}</span>
                      {client.name}
                    </span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400 shrink-0 tabular-nums">
                      ₹{client.total.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 rounded-full bg-slate-100 dark:bg-white/5 overflow-hidden">
                      <div className="h-full rounded-full bg-violet-500" style={{ width: `${paidPct}%` }} />
                    </div>
                    <span className="text-[9px] font-mono text-slate-400 shrink-0">
                      {paidPct}% paid · {client.count} inv
                    </span>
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

export default FinancialInsightsPanel;
