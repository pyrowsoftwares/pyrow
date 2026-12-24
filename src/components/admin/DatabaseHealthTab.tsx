import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle,
  Copy,
  Database,
  RefreshCw,
  Search,
  ShieldCheck,
  Terminal,
  Check,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface TableDef {
  table: string;
  group: 'Core & Sales' | 'Clients & CRM' | 'Comms & Marketing' | 'HR & Payroll' | 'Security & Access';
  desc: string;
}

const PYROW_TABLES: TableDef[] = [
  // Core & Sales
  { table: 'enquiries', group: 'Core & Sales', desc: 'Contact, demo & estimator leads' },
  { table: 'quotations', group: 'Core & Sales', desc: 'Commercial proposals' },
  { table: 'invoices', group: 'Core & Sales', desc: 'GST billing & receipts' },
  { table: 'page_views', group: 'Core & Sales', desc: 'Visitor IP & geolocation' },
  // Clients & CRM
  { table: 'client_projects', group: 'Clients & CRM', desc: 'Active client deliveries & AMC' },
  { table: 'client_activity_logs', group: 'Clients & CRM', desc: 'Meetings, milestones & follow-ups' },
  // Comms & Marketing
  { table: 'whatsapp_logs', group: 'Comms & Marketing', desc: 'Meta Cloud API logs' },
  { table: 'email_logs', group: 'Comms & Marketing', desc: 'Sent email audit ledger' },
  { table: 'social_content_calendar', group: 'Comms & Marketing', desc: 'Social autopost calendar' },
  // HR & Payroll
  { table: 'hr_employees', group: 'HR & Payroll', desc: 'Staff directory & roles' },
  { table: 'hr_tasks', group: 'HR & Payroll', desc: 'Assigned tasks & deadlines' },
  { table: 'hr_task_daily_updates', group: 'HR & Payroll', desc: 'Daily task progress logs' },
  { table: 'hr_task_submissions', group: 'HR & Payroll', desc: 'Proof uploads & reviews' },
  { table: 'hr_attendance', group: 'HR & Payroll', desc: 'Login/logout & EOD tracking' },
  { table: 'hr_leaves', group: 'HR & Payroll', desc: 'Leave requests & approvals' },
  { table: 'hr_compensation', group: 'HR & Payroll', desc: 'Base salary profiles' },
  { table: 'hr_salaries', group: 'HR & Payroll', desc: 'Monthly payslips & payouts' },
  // Security & Access
  { table: 'admin_user_permissions', group: 'Security & Access', desc: 'Role & /admin tab RBAC' },
];

interface TableProbeResult extends TableDef {
  count: number | null;
  latencyMs: number;
  status: 'healthy' | 'slow' | 'error';
  error?: string;
}

export const DatabaseHealthTab: React.FC = () => {
  const [results, setResults] = useState<TableProbeResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [lastChecked, setLastChecked] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState<string>('All');
  const [diagMode, setDiagMode] = useState<'stats' | 'latency' | 'rls'>('stats');
  const [copied, setCopied] = useState(false);

  const runLiveHealthCheck = useCallback(async () => {
    setLoading(true);
    try {
      const checks = await Promise.all(
        PYROW_TABLES.map(async (def): Promise<TableProbeResult> => {
          const t0 = performance.now();
          try {
            const { count, error } = await supabase
              .from(def.table)
              .select('*', { count: 'exact', head: true });
            const latencyMs = Math.round(performance.now() - t0);
            if (error) {
              return { ...def, count: null, latencyMs, status: 'error', error: error.message };
            }
            return {
              ...def,
              count: count ?? 0,
              latencyMs,
              status: latencyMs > 1200 ? 'slow' : 'healthy',
            };
          } catch (err: any) {
            return {
              ...def,
              count: null,
              latencyMs: Math.round(performance.now() - t0),
              status: 'error',
              error: err?.message || 'Query failed',
            };
          }
        })
      );
      setResults(checks);
      setLastChecked(new Date().toLocaleTimeString());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    runLiveHealthCheck();
  }, [runLiveHealthCheck]);

  const groups = useMemo(() => {
    const uniq = Array.from(new Set(PYROW_TABLES.map((t) => t.group)));
    return ['All', ...uniq];
  }, []);

  const summary = useMemo(() => {
    const healthy = results.filter((r) => r.status === 'healthy').length;
    const slow = results.filter((r) => r.status === 'slow').length;
    const errors = results.filter((r) => r.status === 'error').length;
    const totalRows = results.reduce((sum, r) => sum + (r.count || 0), 0);
    const avgLatency =
      results.length > 0
        ? Math.round(results.reduce((sum, r) => sum + r.latencyMs, 0) / results.length)
        : 0;
    return { healthy, slow, errors, totalRows, avgLatency };
  }, [results]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return results.filter((r) => {
      if (groupFilter !== 'All' && r.group !== groupFilter) return false;
      if (q) {
        return (
          r.table.toLowerCase().includes(q) ||
          r.desc.toLowerCase().includes(q) ||
          r.group.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [results, groupFilter, search]);

  const diagnosticPayload = useMemo(() => {
    if (results.length === 0) return null;
    if (diagMode === 'stats') {
      return {
        checked_at: lastChecked,
        tables_scanned: results.length,
        total_live_rows: summary.totalRows,
        average_latency_ms: summary.avgLatency,
        healthy: summary.healthy,
        slow: summary.slow,
        errors: summary.errors,
        by_table: results.reduce<Record<string, number | string>>((acc, r) => {
          acc[`public.${r.table}`] = r.status === 'error' ? `ERROR: ${r.error}` : (r.count ?? 0);
          return acc;
        }, {}),
      };
    }
    if (diagMode === 'latency') {
      return {
        checked_at: lastChecked,
        average_latency_ms: summary.avgLatency,
        slowest_tables: [...results]
          .sort((a, b) => b.latencyMs - a.latencyMs)
          .slice(0, 8)
          .map((r) => ({ table: `public.${r.table}`, latency_ms: r.latencyMs, status: r.status })),
      };
    }
    return {
      checked_at: lastChecked,
      note: 'Client-side read probe reflects RLS visibility for the current signed-in session.',
      accessible_tables: results.filter((r) => r.status !== 'error').length,
      restricted_or_error_tables: results
        .filter((r) => r.status === 'error')
        .map((r) => ({ table: `public.${r.table}`, error: r.error })),
    };
  }, [results, diagMode, lastChecked, summary]);

  const handleCopyJson = async () => {
    if (!diagnosticPayload) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(diagnosticPayload, null, 2));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="space-y-5">
      {/* Header Specs Card */}
      <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-violet-500/10 via-white to-white dark:from-violet-950/40 dark:via-slate-900 dark:to-slate-900 border border-violet-500/30 space-y-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-violet-500/15 border border-violet-500/30 flex items-center justify-center text-violet-600 dark:text-violet-400 shrink-0">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  PostgreSQL Production Database
                </h3>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono border font-bold inline-flex items-center gap-1 ${
                    summary.errors > 0
                      ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
                      : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30'
                  }`}
                >
                  {summary.errors > 0 ? <AlertTriangle className="w-3 h-3" /> : <CheckCircle className="w-3 h-3" />}
                  {loading
                    ? 'Probing...'
                    : summary.errors > 0
                      ? `${summary.errors} Issue(s)`
                      : `Healthy (${summary.healthy}/${results.length})`}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-zinc-400 font-mono">
                Host: <span className="text-slate-900 dark:text-white">db.dgpkfrkhmkvywsgezhxh.supabase.co</span> • TLS 1.3 • Supavisor Pool
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={runLiveHealthCheck}
            disabled={loading}
            className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs font-mono flex items-center gap-1.5 cursor-pointer shadow-md disabled:opacity-50 self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Scanning...' : 'Re-Check All Tables'}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-200 dark:border-white/10 text-xs font-mono">
          <div>
            <span className="text-slate-500 dark:text-zinc-500 block">Tables Monitored:</span>
            <span className="text-slate-900 dark:text-white font-bold">{PYROW_TABLES.length} public tables</span>
          </div>
          <div>
            <span className="text-slate-500 dark:text-zinc-500 block">Total Live Rows:</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-bold tabular-nums">
              {summary.totalRows.toLocaleString('en-IN')}
            </span>
          </div>
          <div>
            <span className="text-slate-500 dark:text-zinc-500 block">Avg Query Latency:</span>
            <span className={`font-bold tabular-nums ${summary.avgLatency > 800 ? 'text-amber-500' : 'text-violet-600 dark:text-violet-400'}`}>
              {results.length > 0 ? `${summary.avgLatency} ms` : '—'}
            </span>
          </div>
          <div>
            <span className="text-slate-500 dark:text-zinc-500 block">Last Checked:</span>
            <span className="text-slate-900 dark:text-white font-bold">{lastChecked || 'Pending'}</span>
          </div>
        </div>
      </div>

      {/* Live Table Inspector */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 space-y-4 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Activity className="w-4 h-4 text-violet-600 dark:text-violet-400" />
            <span>Live Public Tables &amp; Exact Row Counts</span>
          </h3>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter tables..."
                className="pl-8 pr-3 py-1.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono focus:outline-none focus:border-violet-500"
              />
            </div>
            <select
              value={groupFilter}
              onChange={(e) => setGroupFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-xs font-mono"
            >
              {groups.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {filtered.map((tbl) => (
            <div
              key={tbl.table}
              className={`p-4 rounded-2xl border space-y-2 ${
                tbl.status === 'error'
                  ? 'bg-rose-500/[0.05] border-rose-500/30'
                  : tbl.status === 'slow'
                    ? 'bg-amber-500/[0.05] border-amber-500/30'
                    : 'bg-slate-50 dark:bg-black/30 border-slate-200 dark:border-white/10'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono uppercase text-slate-400 truncate">{tbl.group}</span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase ${
                    tbl.status === 'error'
                      ? 'bg-rose-500/15 text-rose-500'
                      : tbl.status === 'slow'
                        ? 'bg-amber-500/15 text-amber-600 dark:text-amber-300'
                        : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                  }`}
                >
                  {tbl.status === 'error' ? 'Error' : `${tbl.latencyMs}ms`}
                </span>
              </div>
              <div className="text-xs font-mono text-slate-800 dark:text-zinc-200 font-bold truncate">
                public.{tbl.table}
              </div>
              <div className="text-2xl font-black font-display text-slate-900 dark:text-white tabular-nums">
                {tbl.count === null ? '—' : tbl.count.toLocaleString('en-IN')}
              </div>
              <div className="text-[10px] font-mono text-slate-500 dark:text-zinc-400 truncate">
                {tbl.status === 'error' ? tbl.error : tbl.desc}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Live Diagnostic JSON Inspector */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 space-y-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Terminal className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Live Diagnostics &amp; RLS Probe Output</span>
          </h3>
          <div className="flex items-center gap-2 flex-wrap">
            {(
              [
                { id: 'stats', label: 'Table Stats' },
                { id: 'latency', label: 'Slowest Queries' },
                { id: 'rls', label: 'RLS Visibility' },
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setDiagMode(btn.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold border cursor-pointer transition-colors ${
                  diagMode === btn.id
                    ? 'bg-violet-600 text-white border-violet-600'
                    : 'bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-white/10'
                }`}
              >
                {btn.label}
              </button>
            ))}
            <button
              type="button"
              onClick={handleCopyJson}
              className="px-2.5 py-1 rounded-lg bg-emerald-600/15 hover:bg-emerald-600/25 text-emerald-600 dark:text-emerald-300 text-xs font-mono font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              <span>{copied ? 'Copied' : 'Copy JSON'}</span>
            </button>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 font-mono text-xs text-emerald-400 min-h-[140px] max-h-[340px] overflow-auto shadow-inner">
          {diagnosticPayload ? (
            <pre className="whitespace-pre-wrap">{JSON.stringify(diagnosticPayload, null, 2)}</pre>
          ) : (
            <div className="text-zinc-500 italic flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              <span>Probing live Supabase tables...</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DatabaseHealthTab;
