import React, { useEffect, useMemo, useState } from 'react';
import { Activity, Search, Clock, FileCheck, Calendar, LogIn, ChevronLeft, ChevronRight } from 'lucide-react';
import { HrEmployee, HR_ROLE_LABELS, getLocalDateKey, shiftDateKey } from '../../lib/hrService';

export type WatchtowerActivityKind = 'tasks' | 'daily' | 'attendance' | 'leaves';

export interface WatchtowerActivityItem {
  id: string;
  kind: WatchtowerActivityKind;
  timestamp: string;
  actorId?: string;
  actorName: string;
  badge: string;
  badgeTone: string;
  summary: string;
  taskId?: string;
}

interface HrActivityWatchtowerProps {
  isPrivileged: boolean;
  items: WatchtowerActivityItem[];
  employees: HrEmployee[];
  todayKey: string;
  onOpenTask: (taskId: string) => void;
}

type DateRangeFilter = 'today' | '7d' | 'all';
type RoleFilter = 'all' | 'admin' | 'manager' | 'employee' | 'intern';

export const HrActivityWatchtower: React.FC<HrActivityWatchtowerProps> = ({
  isPrivileged,
  items,
  employees,
  todayKey,
  onOpenTask,
}) => {
  const [kindFilter, setKindFilter] = useState<'all' | WatchtowerActivityKind>('all');
  const [dateRange, setDateRange] = useState<DateRangeFilter>('all');
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all');
  const [actorFilter, setActorFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const employeesMap = useMemo(() => {
    const map: Record<string, HrEmployee> = {};
    employees.forEach((e) => {
      map[e.id] = e;
    });
    return map;
  }, [employees]);

  const sevenDaysAgoKey = useMemo(() => shiftDateKey(todayKey, -6), [todayKey]);

  const statsToday = useMemo(() => {
    let total = 0;
    let logins = 0;
    let proofs = 0;
    let daily = 0;
    items.forEach((item) => {
      const itemKey = getLocalDateKey(new Date(item.timestamp));
      if (itemKey === todayKey) {
        total += 1;
        if (item.kind === 'attendance') logins += 1;
        if (item.kind === 'tasks' && item.badge === 'Proof Submitted') proofs += 1;
        if (item.kind === 'daily') daily += 1;
      }
    });
    return { total, logins, proofs, daily };
  }, [items, todayKey]);

  const kindCounts = useMemo(() => {
    const counts = { all: items.length, attendance: 0, tasks: 0, daily: 0, leaves: 0 };
    items.forEach((item) => {
      counts[item.kind] += 1;
    });
    return counts;
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (kindFilter !== 'all' && item.kind !== kindFilter) return false;
      if (actorFilter !== 'all' && item.actorId !== actorFilter) return false;

      if (dateRange !== 'all') {
        const itemKey = getLocalDateKey(new Date(item.timestamp));
        if (dateRange === 'today' && itemKey !== todayKey) return false;
        if (dateRange === '7d' && itemKey < sevenDaysAgoKey) return false;
      }

      if (roleFilter !== 'all') {
        const emp = item.actorId ? employeesMap[item.actorId] : undefined;
        if (!emp) return false;
        if (roleFilter === 'admin') {
          if (!(emp.is_founder || emp.role === 'founder' || emp.role === 'hr')) return false;
        } else if (emp.role !== roleFilter) {
          return false;
        }
      }

      if (q) {
        const hit =
          item.actorName.toLowerCase().includes(q) ||
          item.summary.toLowerCase().includes(q) ||
          item.badge.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [items, kindFilter, actorFilter, dateRange, roleFilter, search, todayKey, sevenDaysAgoKey, employeesMap]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  useEffect(() => {
    setCurrentPage(1);
  }, [kindFilter, dateRange, roleFilter, actorFilter, search, pageSize]);

  const shownItems = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredItems.slice(start, start + pageSize);
  }, [filteredItems, safePage, pageSize]);

  const pageNumbers = useMemo(() => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages: (number | 'ellipsis')[] = [1];
    if (safePage > 3) pages.push('ellipsis');
    const start = Math.max(2, safePage - 1);
    const end = Math.min(totalPages - 1, safePage + 1);
    for (let i = start; i <= end; i += 1) pages.push(i);
    if (safePage < totalPages - 2) pages.push('ellipsis');
    pages.push(totalPages);
    return pages;
  }, [totalPages, safePage]);

  const rangeStart = filteredItems.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const rangeEnd = Math.min(safePage * pageSize, filteredItems.length);

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-violet-500/15 text-violet-500">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-black font-display">
              {isPrivileged ? 'Super Admin Live Activity Watchtower' : 'Team Activity Watch'}
            </h2>
            <p className="text-xs font-mono text-slate-500 dark:text-zinc-400">
              {isPrivileged
                ? 'Central timeline of all logins, logouts, tasks, proof uploads, daily updates & leaves across every role'
                : 'Live timeline of logins, logouts, task progress & proof submissions from your reporting team'}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 text-[11px] font-mono font-bold self-start sm:self-auto">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          {filteredItems.length} Events
        </span>
      </div>

      {/* Today's Live Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10">
          <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-500 dark:text-zinc-400">
            <Activity className="w-3.5 h-3.5 text-violet-500" />
            <span>Activities Today</span>
          </div>
          <div className="text-2xl font-black font-display text-violet-500 mt-1 tabular-nums">
            {statsToday.total}
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10">
          <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-500 dark:text-zinc-400">
            <LogIn className="w-3.5 h-3.5 text-amber-500" />
            <span>Login / Logout Logs</span>
          </div>
          <div className="text-2xl font-black font-display text-amber-500 mt-1 tabular-nums">
            {statsToday.logins}
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10">
          <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-500 dark:text-zinc-400">
            <FileCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>Proofs Submitted</span>
          </div>
          <div className="text-2xl font-black font-display text-emerald-500 mt-1 tabular-nums">
            {statsToday.proofs}
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10">
          <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-500 dark:text-zinc-400">
            <Clock className="w-3.5 h-3.5 text-blue-500" />
            <span>Daily Updates</span>
          </div>
          <div className="text-2xl font-black font-display text-blue-500 mt-1 tabular-nums">
            {statsToday.daily}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 space-y-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          {(
            [
              { id: 'all', label: `All (${kindCounts.all})` },
              { id: 'attendance', label: `Login / Logout (${kindCounts.attendance})` },
              { id: 'tasks', label: `Tasks & Proofs (${kindCounts.tasks})` },
              { id: 'daily', label: `Daily Updates (${kindCounts.daily})` },
              { id: 'leaves', label: `Leaves (${kindCounts.leaves})` },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setKindFilter(f.id)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-mono font-bold cursor-pointer border ${
                kindFilter === f.id
                  ? 'bg-violet-600 text-white border-violet-600'
                  : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-600 dark:text-zinc-300'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search person, task code, note..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono focus:outline-none focus:border-violet-500"
            />
          </div>

          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as DateRangeFilter)}
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-xs font-mono"
          >
            <option value="all">All Loaded Dates</option>
            <option value="today">Today Only</option>
            <option value="7d">Last 7 Days</option>
          </select>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as RoleFilter)}
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-xs font-mono"
          >
            <option value="all">All Roles</option>
            <option value="admin">Admin / HR</option>
            <option value="manager">Manager</option>
            <option value="employee">Employee</option>
            <option value="intern">Intern</option>
          </select>

          <select
            value={actorFilter}
            onChange={(e) => setActorFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-xs font-mono"
          >
            <option value="all">All Team Members</option>
            {employees.map((e) => (
              <option key={e.id} value={e.id}>
                {e.full_name} ({HR_ROLE_LABELS[e.role] || e.role})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Activity Feed */}
      <div className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10">
        {shownItems.length === 0 ? (
          <div className="p-10 text-center text-xs font-mono text-slate-500 dark:text-zinc-400">
            No recorded activity matches the selected filters.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-white/5">
            {shownItems.map((act) => {
              const actorEmp = act.actorId ? employeesMap[act.actorId] : undefined;
              return (
                <div
                  key={act.id}
                  onClick={() => {
                    if (act.taskId) onOpenTask(act.taskId);
                  }}
                  className={`py-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-2 ${
                    act.taskId
                      ? 'cursor-pointer hover:bg-slate-50 dark:hover:bg-white/[0.02] px-3 -mx-3 rounded-xl transition-colors'
                      : ''
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${act.badgeTone}`}>
                        {act.badge}
                      </span>
                      <span className="text-xs font-bold">{act.actorName}</span>
                      {actorEmp && (
                        <span className="text-[10px] font-mono text-slate-400 uppercase">
                          {HR_ROLE_LABELS[actorEmp.role] || actorEmp.role}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
                      {act.summary}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400 whitespace-nowrap shrink-0">
                    <Calendar className="w-3 h-3" />
                    <span>{new Date(act.timestamp).toLocaleString()}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {filteredItems.length > 0 && (
          <div className="pt-4 mt-2 border-t border-slate-100 dark:border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 flex-wrap text-[11px] font-mono text-slate-500 dark:text-zinc-400">
              <span>
                Showing <strong className="text-slate-900 dark:text-white">{rangeStart}–{rangeEnd}</strong> of{' '}
                <strong className="text-slate-900 dark:text-white">{filteredItems.length}</strong> events
              </span>
              <label className="inline-flex items-center gap-1.5">
                <span>Per page:</span>
                <select
                  value={pageSize}
                  onChange={(e) => setPageSize(Number(e.target.value))}
                  className="px-2 py-1 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-[11px] font-mono text-slate-700 dark:text-zinc-200"
                >
                  {[10, 20, 50, 100].map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center gap-1 flex-wrap">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 text-[11px] font-mono font-bold flex items-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Prev</span>
                </button>

                {pageNumbers.map((pg, idx) =>
                  pg === 'ellipsis' ? (
                    <span key={`el-${idx}`} className="px-1.5 text-xs font-mono text-slate-400">
                      …
                    </span>
                  ) : (
                    <button
                      key={pg}
                      type="button"
                      onClick={() => setCurrentPage(pg)}
                      className={`min-w-[30px] h-[30px] px-2 rounded-lg text-[11px] font-mono font-bold border cursor-pointer tabular-nums ${
                        pg === safePage
                          ? 'bg-violet-600 text-white border-violet-600 shadow-sm shadow-violet-600/25'
                          : 'bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 border-slate-200 dark:border-white/10 text-slate-600 dark:text-zinc-300'
                      }`}
                    >
                      {pg}
                    </button>
                  )
                )}

                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 text-[11px] font-mono font-bold flex items-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
