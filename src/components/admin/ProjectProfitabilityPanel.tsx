import React, { useMemo } from 'react';
import { Briefcase, AlertTriangle, Clock, CheckCircle2, ArrowRight } from 'lucide-react';
import { ClientProjectRecord } from '../../lib/clientService';
import { HrTask, HrTaskSubmission } from '../../lib/hrService';

interface ProjectProfitabilityPanelProps {
  clientProjects: ClientProjectRecord[];
  hrTasks: HrTask[];
  hrSubmissions: HrTaskSubmission[];
  onNavigateTab: (tabId: string) => void;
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

export const ProjectProfitabilityPanel: React.FC<ProjectProfitabilityPanelProps> = ({
  clientProjects,
  hrTasks,
  hrSubmissions,
  onNavigateTab,
}) => {
  const rows = useMemo(() => {
    const todayKey = getTodayKey();
    const in7DaysKey = addDaysKey(7);

    const hoursByTaskId: Record<string, number> = {};
    hrSubmissions.forEach((sub) => {
      const h = Number(sub.hours_spent || 0);
      if (h > 0) {
        hoursByTaskId[sub.task_id] = (hoursByTaskId[sub.task_id] || 0) + h;
      }
    });

    const activeProjects = clientProjects.filter((p) => p.status !== 'archived');

    return activeProjects
      .map((proj) => {
        const linkedTasks = hrTasks.filter((t) => t.client_project_id === proj.id);
        const totalTasks = linkedTasks.length;
        const doneTasks = linkedTasks.filter((t) => t.status === 'completed').length;
        const openTasks = totalTasks - doneTasks;

        const loggedHours = linkedTasks.reduce((sum, t) => sum + (hoursByTaskId[t.id] || 0), 0);
        const contractValue = Number(proj.contract_value || 0);
        const advancePaid = Number(proj.advance_paid || 0);
        const balanceDue = Math.max(0, contractValue - advancePaid);
        const effectiveRate = loggedHours > 0 && contractValue > 0 ? Math.round(contractValue / loggedHours) : 0;

        let risk: 'overdue' | 'at_risk' | 'on_track' = 'on_track';
        if (proj.target_launch_date && openTasks > 0) {
          const target = proj.target_launch_date.slice(0, 10);
          if (target < todayKey) risk = 'overdue';
          else if (target <= in7DaysKey) risk = 'at_risk';
        }

        return {
          proj,
          totalTasks,
          doneTasks,
          openTasks,
          loggedHours,
          contractValue,
          advancePaid,
          balanceDue,
          effectiveRate,
          risk,
        };
      })
      .sort((a, b) => {
        const rank = { overdue: 0, at_risk: 1, on_track: 2 };
        if (rank[a.risk] !== rank[b.risk]) return rank[a.risk] - rank[b.risk];
        return b.balanceDue - a.balanceDue;
      });
  }, [clientProjects, hrTasks, hrSubmissions]);

  const atRiskCount = rows.filter((r) => r.risk === 'overdue' || r.risk === 'at_risk').length;

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-blue-500/15 text-blue-500">
            <Briefcase className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold font-display text-slate-900 dark:text-white">
              Project Profitability &amp; Delivery Risk ({rows.length})
            </h3>
            <p className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">
              Contract value vs advance collected, linked HR tasks, logged hours &amp; launch deadlines
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {atRiskCount > 0 ? (
            <span className="px-2.5 py-1 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-300 text-[10px] font-mono font-bold inline-flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" />
              {atRiskCount} Launch Risk
            </span>
          ) : (
            <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 text-[10px] font-mono font-bold inline-flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              All On Track
            </span>
          )}
          <button
            type="button"
            onClick={() => onNavigateTab('clients')}
            className="text-xs font-mono font-bold text-violet-500 hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Open CRM</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="p-6 text-center text-xs font-mono text-slate-500 dark:text-zinc-400">
          No active client projects yet. Convert a lead in Enquiries to track delivery profitability here.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-50 dark:bg-white/[0.03] border-y border-slate-200 dark:border-white/10">
              <tr>
                <th className="p-3 whitespace-nowrap">Project / Client</th>
                <th className="p-3 text-right whitespace-nowrap">Contract</th>
                <th className="p-3 text-right whitespace-nowrap">Balance Due</th>
                <th className="p-3 text-center whitespace-nowrap">HR Tasks</th>
                <th className="p-3 text-right whitespace-nowrap">Logged Hrs</th>
                <th className="p-3 text-right whitespace-nowrap">Eff. ₹/hr</th>
                <th className="p-3 text-center whitespace-nowrap">Risk</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {rows.slice(0, 8).map((r) => (
                <tr key={r.proj.id} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02]">
                  <td className="p-3">
                    <div className="font-bold text-slate-900 dark:text-white">{r.proj.project_name}</div>
                    <div className="text-[10px] text-slate-500 dark:text-zinc-400">
                      {r.proj.client_code} • {r.proj.client_name}
                      {r.proj.target_launch_date ? ` • Launch ${r.proj.target_launch_date.slice(0, 10)}` : ''}
                    </div>
                  </td>
                  <td className="p-3 text-right whitespace-nowrap tabular-nums">
                    ₹{r.contractValue.toLocaleString('en-IN')}
                  </td>
                  <td className="p-3 text-right whitespace-nowrap tabular-nums font-bold text-amber-600 dark:text-amber-400">
                    ₹{r.balanceDue.toLocaleString('en-IN')}
                  </td>
                  <td className="p-3 text-center whitespace-nowrap tabular-nums">
                    {r.totalTasks > 0 ? `${r.doneTasks}/${r.totalTasks}` : '—'}
                  </td>
                  <td className="p-3 text-right whitespace-nowrap tabular-nums">
                    {r.loggedHours > 0 ? (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        {r.loggedHours.toFixed(1)}h
                      </span>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="p-3 text-right whitespace-nowrap tabular-nums text-emerald-600 dark:text-emerald-400 font-bold">
                    {r.effectiveRate > 0 ? `₹${r.effectiveRate.toLocaleString('en-IN')}` : '—'}
                  </td>
                  <td className="p-3 text-center whitespace-nowrap">
                    {r.risk === 'overdue' ? (
                      <span className="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-500 text-[10px] font-bold uppercase">
                        Overdue
                      </span>
                    ) : r.risk === 'at_risk' ? (
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-300 text-[10px] font-bold uppercase">
                        At Risk
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 text-[10px] font-bold uppercase">
                        On Track
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default ProjectProfitabilityPanel;
