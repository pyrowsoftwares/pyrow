import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Clock,
  Search,
  Edit3,
  CheckCircle2,
  AlertTriangle,
  X,
  LogIn,
  LogOut,
  Users,
  CalendarOff,
  Timer,
} from 'lucide-react';
import {
  HrAttendance,
  HrEmployee,
  HrLeave,
  HR_ROLE_LABELS,
  exportDayAttendanceCsv,
  formatClockTime,
  formatDuration,
  getAttendanceDurationMinutes,
  getAttendanceState,
  shiftDateKey,
  toDateTimeLocalValue,
} from '../../lib/hrService';
import { showAlert } from '../../lib/sweetAlert';

type AttendanceRoleFilter = 'all' | 'admin' | 'manager' | 'employee' | 'intern';
type AttendanceModeFilter = 'all' | 'office' | 'wfh' | 'field';
type AttendanceStatusFilter =
  | 'all'
  | 'active'
  | 'completed'
  | 'stale_open'
  | 'not_in'
  | 'on_leave';

interface HrAttendanceBoardProps {
  profile: HrEmployee;
  employees: HrEmployee[];
  directReportIds: Set<string>;
  attendance: HrAttendance[];
  leaves: HrLeave[];
  isPrivileged: boolean;
  canManageTasks: boolean;
  todayKey: string;
  selectedDate: string;
  nowMs: number;
  onDateChange: (dateKey: string) => void;
  onUpdateAttendanceTime: (payload: {
    attendanceId: string;
    check_in_at: string;
    check_out_at: string | null;
    work_mode: 'office' | 'wfh' | 'field';
    eod_summary: string | null;
  }) => Promise<void>;
  onQuickCloseSession: (record: HrAttendance) => Promise<void>;
}

const matchesRoleFilter = (emp: HrEmployee, filter: AttendanceRoleFilter): boolean => {
  if (filter === 'all') return true;
  if (filter === 'admin') return emp.is_founder || emp.role === 'founder' || emp.role === 'hr';
  return emp.role === filter;
};

export const HrAttendanceBoard: React.FC<HrAttendanceBoardProps> = ({
  profile,
  employees,
  directReportIds,
  attendance,
  leaves,
  isPrivileged,
  canManageTasks,
  todayKey,
  selectedDate,
  nowMs,
  onDateChange,
  onUpdateAttendanceTime,
  onQuickCloseSession,
}) => {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<AttendanceRoleFilter>('all');
  const [modeFilter, setModeFilter] = useState<AttendanceModeFilter>('all');
  const [statusFilter, setStatusFilter] = useState<AttendanceStatusFilter>('all');

  // Edit modal state
  const [editingRow, setEditingRow] = useState<{
    record: HrAttendance;
    employee: HrEmployee;
  } | null>(null);
  const [editCheckIn, setEditCheckIn] = useState('');
  const [editCheckOut, setEditCheckOut] = useState('');
  const [editMode, setEditMode] = useState<'office' | 'wfh' | 'field'>('office');
  const [editEod, setEditEod] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const isViewingToday = selectedDate === todayKey;

  const visibleEmployees = useMemo(() => {
    const active = employees.filter((e) => e.status === 'active');
    if (isPrivileged) return active;
    if (profile.role === 'manager') {
      return active.filter((e) => e.id === profile.id || directReportIds.has(e.id));
    }
    return [profile];
  }, [employees, isPrivileged, profile, directReportIds]);

  const approvedLeaveEmpIds = useMemo(() => {
    const set = new Set<string>();
    leaves.forEach((lv) => {
      if (lv.status === 'approved' && lv.start_date <= selectedDate && lv.end_date >= selectedDate) {
        set.add(lv.employee_id);
      }
    });
    return set;
  }, [leaves, selectedDate]);

  const attendanceByEmpForDate = useMemo(() => {
    const map: Record<string, HrAttendance> = {};
    attendance.forEach((att) => {
      if (att.work_date === selectedDate) {
        // Keep earliest check-in / most recently updated if duplicates exist
        if (!map[att.employee_id] || att.created_at > map[att.employee_id].created_at) {
          map[att.employee_id] = att;
        }
      }
    });
    return map;
  }, [attendance, selectedDate]);

  const staleOpenRecords = useMemo(() => {
    const visibleIds = new Set(visibleEmployees.map((e) => e.id));
    return attendance.filter(
      (att) =>
        visibleIds.has(att.employee_id) &&
        getAttendanceState(att, todayKey) === 'stale_open'
    );
  }, [attendance, visibleEmployees, todayKey]);

  const dayRows = useMemo(() => {
    return visibleEmployees.map((emp) => {
      const att = attendanceByEmpForDate[emp.id];
      const onLeave = approvedLeaveEmpIds.has(emp.id);

      let status: Exclude<AttendanceStatusFilter, 'all'>;
      let statusLabel: string;
      let durationMinutes = 0;

      if (att) {
        const state = getAttendanceState(att, todayKey);
        status = state;
        durationMinutes = getAttendanceDurationMinutes(att, nowMs);
        statusLabel =
          state === 'active'
            ? 'Working Now'
            : state === 'stale_open'
              ? 'Missed Logout'
              : 'Logged Out';
      } else if (onLeave) {
        status = 'on_leave';
        statusLabel = 'On Leave';
      } else {
        status = 'not_in';
        statusLabel = 'Not Logged In';
      }

      return {
        employee: emp,
        attendance: att,
        status,
        statusLabel,
        durationMinutes,
      };
    });
  }, [visibleEmployees, attendanceByEmpForDate, approvedLeaveEmpIds, todayKey, nowMs]);

  const summary = useMemo(() => {
    let activeCount = 0;
    let completedCount = 0;
    let staleCount = 0;
    let notInCount = 0;
    let leaveCount = 0;
    let totalMinutes = 0;

    dayRows.forEach((r) => {
      if (r.status === 'active') activeCount += 1;
      else if (r.status === 'completed') completedCount += 1;
      else if (r.status === 'stale_open') staleCount += 1;
      else if (r.status === 'on_leave') leaveCount += 1;
      else notInCount += 1;

      if (r.attendance && r.status !== 'stale_open') {
        totalMinutes += r.durationMinutes;
      }
    });

    return { activeCount, completedCount, staleCount, notInCount, leaveCount, totalMinutes };
  }, [dayRows]);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return dayRows.filter((r) => {
      if (!matchesRoleFilter(r.employee, roleFilter)) return false;
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (modeFilter !== 'all') {
        if (!r.attendance || r.attendance.work_mode !== modeFilter) return false;
      }
      if (q) {
        const hit =
          r.employee.full_name.toLowerCase().includes(q) ||
          r.employee.employee_code.toLowerCase().includes(q) ||
          r.employee.department.toLowerCase().includes(q) ||
          (r.attendance?.eod_summary || '').toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [dayRows, roleFilter, statusFilter, modeFilter, search]);

  const myRecentHistory = useMemo(() => {
    if (canManageTasks) return [];
    return attendance
      .filter((a) => a.employee_id === profile.id)
      .sort((a, b) => (a.work_date < b.work_date ? 1 : -1))
      .slice(0, 30);
  }, [attendance, profile.id, canManageTasks]);

  const canEditRow = (emp: HrEmployee) => {
    if (isPrivileged) return true;
    if (profile.role === 'manager' && (emp.id === profile.id || directReportIds.has(emp.id))) {
      return true;
    }
    return false;
  };

  const openEditModal = (record: HrAttendance, employee: HrEmployee) => {
    setEditingRow({ record, employee });
    setEditCheckIn(toDateTimeLocalValue(record.check_in_at));
    setEditCheckOut(toDateTimeLocalValue(record.check_out_at));
    setEditMode(record.work_mode);
    setEditEod(record.eod_summary || '');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRow || !editCheckIn) return;

    const inDate = new Date(editCheckIn);
    if (Number.isNaN(inDate.getTime())) {
      await showAlert({ title: 'Invalid Login Time', text: 'Please pick a valid login time.', icon: 'warning' });
      return;
    }

    let outIso: string | null = null;
    if (editCheckOut) {
      const outDate = new Date(editCheckOut);
      if (Number.isNaN(outDate.getTime())) {
        await showAlert({ title: 'Invalid Logout Time', text: 'Please pick a valid logout time.', icon: 'warning' });
        return;
      }
      if (outDate.getTime() < inDate.getTime()) {
        await showAlert({
          title: 'Time Error',
          text: 'Logout time cannot be earlier than Login time.',
          icon: 'warning',
        });
        return;
      }
      outIso = outDate.toISOString();
    }

    setSavingEdit(true);
    try {
      await onUpdateAttendanceTime({
        attendanceId: editingRow.record.id,
        check_in_at: inDate.toISOString(),
        check_out_at: outIso,
        work_mode: editMode,
        eod_summary: editEod.trim() || null,
      });
      setEditingRow(null);
    } finally {
      setSavingEdit(false);
    }
  };

  const renderStatusPill = (status: Exclude<AttendanceStatusFilter, 'all'>, label: string) => {
    const styles: Record<Exclude<AttendanceStatusFilter, 'all'>, string> = {
      active: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30',
      completed: 'bg-blue-500/15 text-blue-600 dark:text-blue-300 border-blue-500/30',
      stale_open: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
      on_leave: 'bg-violet-500/15 text-violet-600 dark:text-violet-300 border-violet-500/30',
      not_in: 'bg-slate-500/15 text-slate-600 dark:text-zinc-400 border-slate-500/25',
    };
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border whitespace-nowrap ${styles[status]}`}>
        {status === 'active' && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />}
        {label}
      </span>
    );
  };

  const renderRoleBadge = (emp: HrEmployee) => {
    const isAdmin = emp.is_founder || emp.role === 'founder' || emp.role === 'hr';
    const tone = isAdmin
      ? 'bg-violet-500/15 text-violet-600 dark:text-violet-300'
      : emp.role === 'manager'
        ? 'bg-blue-500/15 text-blue-600 dark:text-blue-300'
        : emp.role === 'intern'
          ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
          : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-zinc-300';
    return (
      <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase ${tone}`}>
        {HR_ROLE_LABELS[emp.role] || emp.role}
      </span>
    );
  };

  return (
    <div className="space-y-4">
      {/* Date Picker & Export Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => onDateChange(shiftDateKey(selectedDate, -1))}
            className="p-2 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 cursor-pointer"
            title="Previous Day"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <input
            type="date"
            value={selectedDate}
            onChange={(e) => e.target.value && onDateChange(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono font-bold focus:outline-none focus:border-violet-500"
          />

          <button
            type="button"
            onClick={() => onDateChange(shiftDateKey(selectedDate, 1))}
            disabled={isViewingToday}
            className="p-2 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 cursor-pointer disabled:opacity-40"
            title="Next Day"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {!isViewingToday && (
            <button
              type="button"
              onClick={() => onDateChange(todayKey)}
              className="px-3 py-2 rounded-xl bg-violet-600/15 hover:bg-violet-600/25 text-violet-600 dark:text-violet-300 text-xs font-mono font-bold cursor-pointer"
            >
              Jump to Today
            </button>
          )}

          <span className="text-xs font-mono text-slate-500 dark:text-zinc-400 ml-1">
            {isViewingToday ? 'Viewing Today (Live)' : `Day Log: ${selectedDate}`}
          </span>
        </div>

        <button
          type="button"
          onClick={() => exportDayAttendanceCsv(filteredRows, selectedDate)}
          className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Day CSV</span>
        </button>
      </div>

      {/* Missed Logout Banner (across prior days) */}
      {canManageTasks && staleOpenRecords.length > 0 && (
        <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-mono text-amber-800 dark:text-amber-300">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              <strong>{staleOpenRecords.length}</strong> unclosed login session(s) from earlier days need a logout time.
            </span>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {staleOpenRecords.slice(0, 3).map((rec) => {
              const emp = employees.find((e) => e.id === rec.employee_id);
              return (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => onDateChange(rec.work_date)}
                  className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-800 dark:text-amber-200 text-[11px] font-mono font-bold cursor-pointer"
                >
                  {emp?.full_name?.split(' ')[0] || 'Staff'} ({rec.work_date})
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Day KPI Strip */}
      {canManageTasks && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div className="p-4 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10">
            <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-500 dark:text-zinc-400">
              <LogIn className="w-3.5 h-3.5 text-emerald-500" />
              <span>Working Now</span>
            </div>
            <div className="text-2xl font-black font-display text-emerald-500 mt-1 tabular-nums">
              {summary.activeCount}
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10">
            <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-500 dark:text-zinc-400">
              <LogOut className="w-3.5 h-3.5 text-blue-500" />
              <span>Logged Out</span>
            </div>
            <div className="text-2xl font-black font-display text-blue-500 mt-1 tabular-nums">
              {summary.completedCount}
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10">
            <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-500 dark:text-zinc-400">
              <Users className="w-3.5 h-3.5 text-slate-400" />
              <span>Not Logged In</span>
            </div>
            <div className="text-2xl font-black font-display text-slate-500 dark:text-zinc-300 mt-1 tabular-nums">
              {summary.notInCount}
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10">
            <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-500 dark:text-zinc-400">
              <CalendarOff className="w-3.5 h-3.5 text-violet-500" />
              <span>On Leave</span>
            </div>
            <div className="text-2xl font-black font-display text-violet-500 mt-1 tabular-nums">
              {summary.leaveCount}
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 col-span-2 md:col-span-1">
            <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-500 dark:text-zinc-400">
              <Timer className="w-3.5 h-3.5 text-amber-500" />
              <span>Total Hours</span>
            </div>
            <div className="text-2xl font-black font-display text-amber-500 mt-1 tabular-nums">
              {formatDuration(summary.totalMinutes)}
            </div>
          </div>
        </div>
      )}

      {/* Filters (Admin & Manager) */}
      {canManageTasks && (
        <div className="p-4 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 space-y-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, code, dept, or EOD note..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono focus:outline-none focus:border-violet-500"
              />
            </div>

            <select
              value={modeFilter}
              onChange={(e) => setModeFilter(e.target.value as AttendanceModeFilter)}
              className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-xs font-mono"
            >
              <option value="all">All Modes</option>
              <option value="office">Office</option>
              <option value="wfh">WFH</option>
              <option value="field">Field</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as AttendanceStatusFilter)}
              className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-xs font-mono"
            >
              <option value="all">All Statuses</option>
              <option value="active">Working Now</option>
              <option value="completed">Logged Out</option>
              <option value="stale_open">Missed Logout</option>
              <option value="not_in">Not Logged In</option>
              <option value="on_leave">On Leave</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {(
              [
                { id: 'all', label: 'All Roles' },
                { id: 'admin', label: 'Admin / HR' },
                { id: 'manager', label: 'Manager' },
                { id: 'employee', label: 'Employee' },
                { id: 'intern', label: 'Intern' },
              ] as const
            ).map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => setRoleFilter(chip.id)}
                className={`px-3 py-1 rounded-full text-[11px] font-mono font-bold border cursor-pointer ${
                  roleFilter === chip.id
                    ? 'bg-violet-600 text-white border-violet-600'
                    : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-600 dark:text-zinc-300'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Selected Day Attendance Table */}
      <div className="rounded-3xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-white/10 flex items-center justify-between flex-wrap gap-2">
          <h3 className="text-sm font-bold font-display flex items-center gap-2">
            <Clock className="w-4 h-4 text-violet-500" />
            <span>
              {canManageTasks
                ? `Attendance for ${selectedDate} (${filteredRows.length})`
                : `Your Attendance — ${selectedDate}`}
            </span>
          </h3>
          {isViewingToday && (
            <span className="text-[10px] font-mono text-emerald-500 font-bold flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live hours updating
            </span>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-slate-50 dark:bg-white/[0.03] border-b border-slate-200 dark:border-white/10">
              <tr>
                <th className="p-4 whitespace-nowrap">Team Member</th>
                <th className="p-4 whitespace-nowrap">Status</th>
                <th className="p-4 whitespace-nowrap">Mode</th>
                <th className="p-4 whitespace-nowrap">Login Time</th>
                <th className="p-4 whitespace-nowrap">Logout Time</th>
                <th className="p-4 whitespace-nowrap">Hours Worked</th>
                <th className="p-4">EOD Summary</th>
                {canManageTasks && <th className="p-4 text-right whitespace-nowrap">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={canManageTasks ? 8 : 7} className="p-8 text-center text-slate-500 dark:text-zinc-400">
                    No matching team members for this filter.
                  </td>
                </tr>
              ) : (
                filteredRows.map(({ employee, attendance: att, status, statusLabel, durationMinutes }) => (
                  <tr key={employee.id} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02] align-middle">
                    <td className="p-4">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-slate-900 dark:text-white">{employee.full_name}</span>
                        {renderRoleBadge(employee)}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-zinc-400 mt-0.5">
                        {employee.employee_code} • {employee.department}
                      </div>
                    </td>
                    <td className="p-4">{renderStatusPill(status, statusLabel)}</td>
                    <td className="p-4 uppercase whitespace-nowrap">
                      {att ? (
                        <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-white/10 text-[10px] font-bold">
                          {att.work_mode}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="p-4 whitespace-nowrap tabular-nums">
                      {att ? formatClockTime(att.check_in_at) : '—'}
                    </td>
                    <td className="p-4 whitespace-nowrap tabular-nums">
                      {att?.check_out_at ? formatClockTime(att.check_out_at) : att ? (
                        <span className={status === 'stale_open' ? 'text-amber-500 font-bold' : 'text-emerald-500 font-bold'}>
                          {status === 'stale_open' ? 'Not closed' : 'Active'}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="p-4 whitespace-nowrap tabular-nums font-bold">
                      {att ? (
                        <span className={status === 'active' ? 'text-emerald-600 dark:text-emerald-400' : status === 'stale_open' ? 'text-amber-500' : 'text-slate-900 dark:text-white'}>
                          {status === 'stale_open' ? '—' : formatDuration(durationMinutes)}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="p-4 text-slate-600 dark:text-zinc-300 max-w-xs">
                      <div className="line-clamp-2">{att?.eod_summary || '—'}</div>
                    </td>
                    {canManageTasks && (
                      <td className="p-4 text-right whitespace-nowrap">
                        {att && canEditRow(employee) ? (
                          <div className="inline-flex items-center gap-1.5">
                            {status === 'stale_open' && (
                              <button
                                type="button"
                                onClick={() => onQuickCloseSession(att)}
                                className="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                                title="Close session with end-of-day time"
                              >
                                <CheckCircle2 className="w-3 h-3" />
                                <span>Close</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => openEditModal(att, employee)}
                              className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                              title="Edit login/logout times"
                            >
                              <Edit3 className="w-3 h-3 text-violet-500" />
                              <span>Edit</span>
                            </button>
                          </div>
                        ) : (
                          <span className="text-[10px] text-slate-400">—</span>
                        )}
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Employee / Intern Personal Recent History */}
      {!canManageTasks && myRecentHistory.length > 0 && (
        <div className="rounded-3xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 overflow-hidden">
          <div className="p-4 border-b border-slate-200 dark:border-white/10">
            <h3 className="text-sm font-bold font-display">Your Recent Login / Logout History</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-50 dark:bg-white/[0.03] border-b border-slate-200 dark:border-white/10">
                <tr>
                  <th className="p-4 whitespace-nowrap">Date</th>
                  <th className="p-4 whitespace-nowrap">Mode</th>
                  <th className="p-4 whitespace-nowrap">Login</th>
                  <th className="p-4 whitespace-nowrap">Logout</th>
                  <th className="p-4 whitespace-nowrap">Hours Worked</th>
                  <th className="p-4">EOD Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                {myRecentHistory.map((att) => {
                  const st = getAttendanceState(att, todayKey);
                  const mins = getAttendanceDurationMinutes(att, nowMs);
                  return (
                    <tr key={att.id}>
                      <td className="p-4 font-bold whitespace-nowrap">{att.work_date}</td>
                      <td className="p-4 uppercase whitespace-nowrap">{att.work_mode}</td>
                      <td className="p-4 whitespace-nowrap tabular-nums">{formatClockTime(att.check_in_at)}</td>
                      <td className="p-4 whitespace-nowrap tabular-nums">
                        {att.check_out_at ? formatClockTime(att.check_out_at) : st === 'stale_open' ? 'Missed Logout' : 'Active'}
                      </td>
                      <td className="p-4 whitespace-nowrap tabular-nums font-bold">
                        {st === 'stale_open' ? '—' : formatDuration(mins)}
                      </td>
                      <td className="p-4 text-slate-600 dark:text-zinc-300">{att.eod_summary || '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit Attendance Time Modal */}
      {editingRow && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-slate-200 dark:border-white/10 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold font-display">Edit Login / Logout Time</h3>
                <p className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">
                  {editingRow.employee.full_name} • {editingRow.record.work_date}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingRow(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-5 space-y-4">
              <div>
                <label className="block text-[11px] font-mono uppercase font-bold mb-1">Work Mode</label>
                <div className="flex items-center gap-2">
                  {(['office', 'wfh', 'field'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setEditMode(m)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-mono uppercase font-bold border cursor-pointer ${
                        editMode === m
                          ? 'bg-violet-600 text-white border-violet-600'
                          : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase font-bold mb-1">Login Time</label>
                <input
                  required
                  type="datetime-local"
                  value={editCheckIn}
                  onChange={(e) => setEditCheckIn(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase font-bold mb-1">
                  Logout Time <span className="text-slate-400 font-normal">(leave blank if still working)</span>
                </label>
                <input
                  type="datetime-local"
                  value={editCheckOut}
                  onChange={(e) => setEditCheckOut(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase font-bold mb-1">EOD Summary</label>
                <textarea
                  rows={2}
                  value={editEod}
                  onChange={(e) => setEditEod(e.target.value)}
                  placeholder="Optional work summary..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingRow(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/5 text-xs font-mono font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-mono font-bold cursor-pointer disabled:opacity-50"
                >
                  {savingEdit ? 'Saving...' : 'Save Times'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
