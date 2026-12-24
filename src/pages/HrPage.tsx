import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  CheckSquare,
  FolderCheck,
  Users,
  Clock,
  Calendar,
  Plus,
  Upload,
  Eye,
  Edit3,
  Trash2,
  LogOut,
  RefreshCw,
  ArrowLeft,
  Shield,
  Mail,
  Lock,
  AlertCircle,
  Search,
  Sun,
  Moon,
  CheckCircle2,
  RotateCcw,
  KeyRound,
  UserCheck,
  UserX,
  Briefcase,
  Play,
  ExternalLink,
  Download,
  FileText,
  Send,
  XCircle,
  Wallet,
  Printer,
  Check,
  CheckCircle,
  Activity,
} from 'lucide-react';
import { PyrowLoader } from '../components/ui/PyrowLoader';
import { supabase } from '../lib/supabase';
import { useRouter } from '../context/RouterContext';
import { soundFX } from '../components/ui/sound-effects';
import { confirmAction, showAlert } from '../lib/sweetAlert';
import {
  HrEmployee,
  HrTask,
  HrTaskSubmission,
  HrTaskDailyUpdate,
  HrAttendance,
  HrLeave,
  HrCompensation,
  HrSalaryRecord,
  HrSalaryPaymentStatus,
  HrTaskStatus,
  HrPriority,
  HrRole,
  HR_ROLE_LABELS,
  fetchCurrentHrProfile,
  uploadDeliverableFiles,
  manageHrUser,
  notifyHrTaskEmail,
  computeTaskDayCount,
  getCurrentTaskDayNumber,
  computeSalaryTotals,
  formatSalaryMonthLabel,
  getLocalDateKey,
  shiftDateKey,
  getAttendanceDurationMinutes,
  getAttendanceState,
  formatDuration,
  formatClockTime,
} from '../lib/hrService';
import { HrProjectOption, fetchHrProjectOptions } from '../lib/clientService';
import {
  AssignTaskModal,
  SubmitWorkModal,
  DailyUpdateModal,
  TaskDetailDrawer,
  AddEmployeeModal,
  ApplyLeaveModal,
} from '../components/hr/HrModals';
import {
  SalaryProfileModal,
  CreateEditSalaryModal,
  PrintablePayslipModal,
  MarkSalaryPaidModal,
} from '../components/hr/HrSalaryModals';
import { HrAttendanceBoard } from '../components/hr/HrAttendanceBoard';
import {
  HrActivityWatchtower,
  WatchtowerActivityItem,
} from '../components/hr/HrActivityWatchtower';

type HrTab = 'overview' | 'tasks' | 'vault' | 'salaries' | 'team' | 'attendance' | 'activity' | 'leaves';

const HR_TAB_ALIASES: Record<string, HrTab> = {
  overview: 'overview',
  dashboard: 'overview',
  home: 'overview',
  tasks: 'tasks',
  task: 'tasks',
  uploads: 'tasks',
  vault: 'vault',
  proof: 'vault',
  proofs: 'vault',
  salaries: 'salaries',
  salary: 'salaries',
  payroll: 'salaries',
  payslip: 'salaries',
  payslips: 'salaries',
  team: 'team',
  staff: 'team',
  logins: 'team',
  hierarchy: 'team',
  directory: 'team',
  attendance: 'attendance',
  eod: 'attendance',
  checkin: 'attendance',
  activity: 'activity',
  watchtower: 'activity',
  live: 'activity',
  feed: 'activity',
  logs: 'activity',
  leaves: 'leaves',
  leave: 'leaves',
};

const getHrTabPath = (tab: HrTab): string => (tab === 'overview' ? '/hr' : `/hr/${tab}`);

const resolveHrTabFromUrl = (path?: string): HrTab => {
  if (typeof window === 'undefined') return 'overview';

  const checkPath = path || window.location.pathname;
  const parts = checkPath.toLowerCase().split('/').filter(Boolean);

  if (parts.length >= 2 && parts[0] === 'hr') {
    const candidate = HR_TAB_ALIASES[parts[1]];
    if (candidate) return candidate;
  }

  try {
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab') || params.get('view') || params.get('section');
    if (tabParam && HR_TAB_ALIASES[tabParam.toLowerCase()]) {
      return HR_TAB_ALIASES[tabParam.toLowerCase()];
    }
  } catch { }

  try {
    const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
    if (hash && HR_TAB_ALIASES[hash]) {
      return HR_TAB_ALIASES[hash];
    }
  } catch { }

  return 'overview';
};

export const HrPage: React.FC = () => {
  const { navigate, currentPath } = useRouter();

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('pyrow-theme') || sessionStorage.getItem('pyrow-theme');
      if (saved === 'light') return 'light';
    }
    return 'dark';
  });

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    localStorage.setItem('pyrow-theme', next);
    sessionStorage.setItem('pyrow-theme', next);
    if (next === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  };

  // Auth & Profile State
  const [session, setSession] = useState<any>(null);
  const [profile, setProfile] = useState<HrEmployee | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginSubmitting, setLoginSubmitting] = useState(false);

  // Navigation & Data
  const [activeTab, setActiveTab] = useState<HrTab>(() => resolveHrTabFromUrl(currentPath));

  const handleTabChange = (tab: HrTab) => {
    setActiveTab(tab);
    const targetPath = getHrTabPath(tab);
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('pyrow_hr_active_tab', tab);
    }
    navigate(targetPath);
  };

  useEffect(() => {
    if (currentPath && currentPath.startsWith('/hr')) {
      const resolved = resolveHrTabFromUrl(currentPath);
      if (resolved !== activeTab) {
        setActiveTab(resolved);
      }
      const canonicalPath = getHrTabPath(resolved);
      if (typeof window !== 'undefined' && window.location.pathname !== canonicalPath) {
        window.history.replaceState({ tab: resolved }, '', canonicalPath);
      }
      sessionStorage.setItem('pyrow_hr_active_tab', resolved);
    }
  }, [currentPath]);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [loadingData, setLoadingData] = useState(false);

  const [employees, setEmployees] = useState<HrEmployee[]>([]);
  const [tasks, setTasks] = useState<HrTask[]>([]);
  const [submissions, setSubmissions] = useState<HrTaskSubmission[]>([]);
  const [dailyUpdates, setDailyUpdates] = useState<HrTaskDailyUpdate[]>([]);
  const [attendance, setAttendance] = useState<HrAttendance[]>([]);
  const [leaves, setLeaves] = useState<HrLeave[]>([]);
  const [compensations, setCompensations] = useState<HrCompensation[]>([]);
  const [salaries, setSalaries] = useState<HrSalaryRecord[]>([]);
  const [projectOptions, setProjectOptions] = useState<HrProjectOption[]>([]);

  // Filters
  const [taskSearch, setTaskSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | HrTaskStatus>('all');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | HrPriority>('all');
  const [vaultFilter, setVaultFilter] = useState<'all' | 'ongoing' | 'pending' | 'approved' | 'revision_requested'>('all');
  const [salaryMonthFilter, setSalaryMonthFilter] = useState<string>(() => new Date().toISOString().slice(0, 7));
  const [salaryStatusFilter, setSalaryStatusFilter] = useState<'all' | HrSalaryPaymentStatus>('all');
  const [salarySearch, setSalarySearch] = useState('');

  // Modals & Drawers
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignDefaultEmpId, setAssignDefaultEmpId] = useState<string | undefined>(undefined);
  const [editingTask, setEditingTask] = useState<HrTask | null>(null);
  const [submitWorkTask, setSubmitWorkTask] = useState<HrTask | null>(null);
  const [dailyUpdateModalState, setDailyUpdateModalState] = useState<{ task: HrTask; dayNumber?: number } | null>(null);
  const [detailTaskId, setDetailTaskId] = useState<string | null>(null);
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<HrEmployee | null>(null);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [salaryProfileEmpId, setSalaryProfileEmpId] = useState<string | null>(null);
  const [showSalaryProfileModal, setShowSalaryProfileModal] = useState(false);
  const [showSalaryModal, setShowSalaryModal] = useState(false);
  const [editingSalary, setEditingSalary] = useState<HrSalaryRecord | null>(null);
  const [payingSalary, setPayingSalary] = useState<HrSalaryRecord | null>(null);
  const [activePayslip, setActivePayslip] = useState<HrSalaryRecord | null>(null);
  const [sendingSalaryMailId, setSendingSalaryMailId] = useState<string | null>(null);

  // Attendance quick form
  const [workMode, setWorkMode] = useState<'office' | 'wfh' | 'field'>('office');
  const [eodText, setEodText] = useState('');
  const [savingAttendance, setSavingAttendance] = useState(false);
  const [selectedAttendanceDate, setSelectedAttendanceDate] = useState<string>(() => getLocalDateKey());
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const isPrivileged = useMemo(() => {
    if (!profile) return false;
    return profile.is_founder || profile.role === 'founder' || profile.role === 'hr';
  }, [profile]);

  const canManageTasks = useMemo(() => {
    if (!profile) return false;
    return profile.is_founder || ['founder', 'hr', 'manager'].includes(profile.role);
  }, [profile]);

  const employeesMap = useMemo(() => {
    const map: Record<string, HrEmployee> = {};
    employees.forEach((e) => {
      map[e.id] = e;
    });
    return map;
  }, [employees]);

  const submissionsByTask = useMemo(() => {
    const map: Record<string, HrTaskSubmission[]> = {};
    submissions.forEach((s) => {
      if (!map[s.task_id]) map[s.task_id] = [];
      map[s.task_id].push(s);
    });
    return map;
  }, [submissions]);

  const dailyUpdatesByTask = useMemo(() => {
    const map: Record<string, HrTaskDailyUpdate[]> = {};
    dailyUpdates.forEach((u) => {
      if (!map[u.task_id]) map[u.task_id] = [];
      map[u.task_id].push(u);
    });
    return map;
  }, [dailyUpdates]);

  const compensationsMap = useMemo(() => {
    const map: Record<string, HrCompensation> = {};
    compensations.forEach((c) => {
      map[c.employee_id] = c;
    });
    return map;
  }, [compensations]);

  const detailTask = useMemo(
    () => tasks.find((t) => t.id === detailTaskId) || null,
    [tasks, detailTaskId]
  );

  // Auth lifecycle
  useEffect(() => {
    let mounted = true;

    const loadSessionProfile = async (activeSession: any) => {
      if (!activeSession?.user) {
        if (mounted) {
          setProfile(null);
          setAuthLoading(false);
        }
        return;
      }
      const emp = await fetchCurrentHrProfile(activeSession.user.id, activeSession.user.email);
      if (mounted) {
        setProfile(emp);
        setAuthLoading(false);
        if (emp && emp.status === 'active') {
          fetchAllHrData();
        }
      }
    };

    supabase.auth.getSession().then(({ data: { session: s } }) => {
      if (!mounted) return;
      setSession(s);
      loadSessionProfile(s);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, s) => {
      if (!mounted) return;
      setSession(s);
      loadSessionProfile(s);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const fetchAllHrData = async () => {
    setLoadingData(true);
    try {
      const attSinceKey = shiftDateKey(getLocalDateKey(), -90);
      const [empRes, taskRes, subRes, updRes, attRes, leaveRes, compRes, salRes, projOpts] = await Promise.all([
        supabase.from('hr_employees').select('*').order('employee_code', { ascending: true }),
        supabase.from('hr_tasks').select('*').order('created_at', { ascending: false }),
        supabase.from('hr_task_submissions').select('*').order('created_at', { ascending: false }),
        supabase.from('hr_task_daily_updates').select('*').order('day_number', { ascending: true }),
        supabase.from('hr_attendance').select('*').gte('work_date', attSinceKey).order('work_date', { ascending: false }),
        supabase.from('hr_leaves').select('*').order('created_at', { ascending: false }),
        supabase.from('hr_compensation').select('*'),
        supabase.from('hr_salaries').select('*').order('salary_month', { ascending: false }).order('created_at', { ascending: false }),
        fetchHrProjectOptions(),
      ]);

      setEmployees((empRes.data as HrEmployee[]) || []);
      setTasks((taskRes.data as HrTask[]) || []);
      setSubmissions((subRes.data as HrTaskSubmission[]) || []);
      setDailyUpdates((updRes.data as HrTaskDailyUpdate[]) || []);
      setAttendance((attRes.data as HrAttendance[]) || []);
      setLeaves((leaveRes.data as HrLeave[]) || []);
      setCompensations((compRes.data as HrCompensation[]) || []);
      setSalaries((salRes.data as HrSalaryRecord[]) || []);
      setProjectOptions(projOpts || []);
    } catch (err) {
      console.error('HR fetch error:', err);
    } finally {
      setLoadingData(false);
    }
  };

  // Sync today's EOD draft when attendance loads (local IST date)
  const todayStr = getLocalDateKey();
  const myTodayAttendance = useMemo(() => {
    if (!profile) return null;
    return attendance.find((a) => a.employee_id === profile.id && a.work_date === todayStr) || null;
  }, [attendance, profile, todayStr]);

  const myStaleOpenAttendance = useMemo(() => {
    if (!profile) return null;
    return (
      attendance.find(
        (a) => a.employee_id === profile.id && getAttendanceState(a, todayStr) === 'stale_open'
      ) || null
    );
  }, [attendance, profile, todayStr]);

  useEffect(() => {
    if (myTodayAttendance) {
      setWorkMode(myTodayAttendance.work_mode);
      setEodText(myTodayAttendance.eod_summary || '');
    }
  }, [myTodayAttendance]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginSubmitting(true);
    soundFX.playClick();

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: loginEmail.trim(),
        password: loginPassword,
      });

      if (error || !data?.session) {
        setLoginError(error?.message || 'Invalid credentials');
        soundFX.playClick(300);
        return;
      }

      const emp = await fetchCurrentHrProfile(data.session.user.id, data.session.user.email);
      if (!emp || emp.status !== 'active') {
        await supabase.auth.signOut();
        setLoginError('This account is not active in the HR directory. Contact HR or Founder.');
        return;
      }

      setSession(data.session);
      setProfile(emp);
      soundFX.playChime();
      fetchAllHrData();
    } catch (err: any) {
      setLoginError(err?.message || 'Login failed. Please verify your connection.');
    } finally {
      setLoginSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setProfile(null);
    soundFX.playClick();
  };

  // Task Generators & Handlers
  const generateNextTaskCode = () => {
    let max = 100;
    tasks.forEach((t) => {
      const m = t.task_code?.match(/TASK-(\d+)/i);
      if (m) {
        const n = parseInt(m[1], 10);
        if (!Number.isNaN(n) && n > max) max = n;
      }
    });
    return `TASK-${max + 1}`;
  };

  const handleSaveTask = async (payload: {
    title: string;
    description: string;
    project_name: string;
    client_project_id: string | null;
    department: string;
    priority: HrPriority;
    required_proof_type: string;
    assigned_to: string;
    start_date: string;
    due_at: string;
    total_days: number;
    require_daily_update: boolean;
    checklist: any[];
    reference_links: string[];
    notifyEmail: boolean;
  }) => {
    if (!profile) return;
    try {
      if (editingTask) {
        const { error } = await supabase
          .from('hr_tasks')
          .update({
            title: payload.title,
            description: payload.description || null,
            project_name: payload.project_name || null,
            client_project_id: payload.client_project_id || null,
            department: payload.department,
            priority: payload.priority,
            required_proof_type: payload.required_proof_type,
            assigned_to: payload.assigned_to,
            start_date: payload.start_date || new Date().toISOString().slice(0, 10),
            due_at: payload.due_at || null,
            total_days: payload.total_days,
            require_daily_update: payload.require_daily_update,
            checklist: payload.checklist,
            reference_links: payload.reference_links,
            updated_at: new Date().toISOString(),
          })
          .eq('id', editingTask.id);
        if (error) throw error;
        await showAlert({ title: 'Task Updated', text: `${editingTask.task_code} has been updated.`, icon: 'success' });
      } else {
        const taskCode = generateNextTaskCode();
        const { error } = await supabase.from('hr_tasks').insert([
          {
            task_code: taskCode,
            title: payload.title,
            description: payload.description || null,
            project_name: payload.project_name || null,
            client_project_id: payload.client_project_id || null,
            department: payload.department,
            priority: payload.priority,
            required_proof_type: payload.required_proof_type,
            assigned_to: payload.assigned_to,
            assigned_by: profile.id,
            status: 'assigned',
            start_date: payload.start_date || new Date().toISOString().slice(0, 10),
            due_at: payload.due_at || null,
            total_days: payload.total_days,
            require_daily_update: payload.require_daily_update,
            progress_percent: 0,
            checklist: payload.checklist,
            reference_links: payload.reference_links,
          },
        ]);
        if (error) throw error;

        if (payload.notifyEmail) {
          const assignee = employeesMap[payload.assigned_to];
          if (assignee?.email) {
            notifyHrTaskEmail({
              recipientEmail: assignee.email,
              recipientName: assignee.full_name,
              subject: `[Pyrow HR] New Task Assigned: ${taskCode} — ${payload.title}`,
              headline: `New Task Assigned (${taskCode})`,
              subheadline: `${payload.priority.toUpperCase()} Priority • ${payload.department}`,
              primaryMessage: `${profile.full_name} has assigned you a new task: "${payload.title}". Please review the brief on the Pyrow HR portal and upload your finished work once completed.`,
              detailsList: [
                { label: 'Task Code', value: taskCode },
                { label: 'Project', value: payload.project_name || 'Internal' },
                { label: 'Due Date', value: payload.due_at ? new Date(payload.due_at).toLocaleString() : 'Flexible' },
                { label: 'Required Proof', value: payload.required_proof_type },
              ],
            });
          }
        }
        await showAlert({ title: 'Task Assigned!', text: `${taskCode} has been assigned successfully.`, icon: 'success' });
      }
      setEditingTask(null);
      await fetchAllHrData();
    } catch (err: any) {
      await showAlert({ title: 'Task Error', text: err?.message || 'Unable to save task', icon: 'error' });
    }
  };

  const handleStartWork = async (task: HrTask) => {
    try {
      const { error } = await supabase
        .from('hr_tasks')
        .update({
          status: 'in_progress',
          started_at: task.started_at || new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', task.id);
      if (error) throw error;
      soundFX.playClick();
      await fetchAllHrData();
    } catch (err: any) {
      await showAlert({ title: 'Update Failed', text: err?.message, icon: 'error' });
    }
  };

  const handleSubmitFinishedWork = async (payload: {
    task: HrTask;
    notes: string;
    links: string[];
    files: File[];
    hoursSpent?: number;
  }) => {
    if (!profile) return;
    try {
      const uploadedFiles =
        payload.files.length > 0 ? await uploadDeliverableFiles(payload.task.task_code, payload.files) : [];

      const { error: subErr } = await supabase.from('hr_task_submissions').insert([
        {
          task_id: payload.task.id,
          submitted_by: profile.id,
          submission_notes: payload.notes,
          external_links: payload.links,
          files: uploadedFiles,
          hours_spent: payload.hoursSpent ?? null,
          review_status: 'pending',
        },
      ]);
      if (subErr) throw subErr;

      const { error: taskErr } = await supabase
        .from('hr_tasks')
        .update({
          status: 'pending_review',
          submitted_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .eq('id', payload.task.id);
      if (taskErr) throw taskErr;

      // Notify assigning manager via email
      const manager = payload.task.assigned_by ? employeesMap[payload.task.assigned_by] : null;
      if (manager?.email && manager.id !== profile.id) {
        notifyHrTaskEmail({
          recipientEmail: manager.email,
          recipientName: manager.full_name,
          subject: `[Pyrow HR] Work Uploaded for Review: ${payload.task.task_code}`,
          headline: `Work Ready for Review (${payload.task.task_code})`,
          subheadline: `Submitted by ${profile.full_name}`,
          primaryMessage: `${profile.full_name} has uploaded finished work for "${payload.task.title}" and marked it ready for your review.`,
          detailsList: [
            { label: 'Task', value: `${payload.task.task_code} — ${payload.task.title}` },
            { label: 'Files Uploaded', value: String(uploadedFiles.length) },
            { label: 'Links Attached', value: String(payload.links.length) },
            { label: 'Summary', value: payload.notes || 'No notes' },
          ],
        });
      }

      soundFX.playChime();
      await showAlert({
        title: 'Work Uploaded!',
        text: 'Your deliverables have been submitted and routed to your manager for review.',
        icon: 'success',
      });
      await fetchAllHrData();
    } catch (err: any) {
      await showAlert({ title: 'Upload Failed', text: err?.message || 'Unable to submit work', icon: 'error' });
    }
  };

  const handleReviewSubmission = async (payload: {
    task: HrTask;
    submission: HrTaskSubmission;
    decision: 'approved' | 'revision_requested';
    comment: string;
  }) => {
    if (!profile) return;
    try {
      const now = new Date().toISOString();
      const { error: subErr } = await supabase
        .from('hr_task_submissions')
        .update({
          review_status: payload.decision,
          reviewed_by: profile.id,
          reviewer_comment: payload.comment || null,
          reviewed_at: now,
        })
        .eq('id', payload.submission.id);
      if (subErr) throw subErr;

      const nextTaskStatus: HrTaskStatus = payload.decision === 'approved' ? 'completed' : 'revision';
      const { error: taskErr } = await supabase
        .from('hr_tasks')
        .update({
          status: nextTaskStatus,
          completed_at: payload.decision === 'approved' ? now : null,
          updated_at: now,
        })
        .eq('id', payload.task.id);
      if (taskErr) throw taskErr;

      const assignee = employeesMap[payload.task.assigned_to];
      if (assignee?.email && assignee.id !== profile.id) {
        notifyHrTaskEmail({
          recipientEmail: assignee.email,
          recipientName: assignee.full_name,
          subject:
            payload.decision === 'approved'
              ? `[Pyrow HR] Approved ✓: ${payload.task.task_code}`
              : `[Pyrow HR] Revision Requested ↻: ${payload.task.task_code}`,
          headline:
            payload.decision === 'approved'
              ? `Work Approved (${payload.task.task_code})`
              : `Revision Requested (${payload.task.task_code})`,
          subheadline: `Reviewed by ${profile.full_name}`,
          primaryMessage:
            payload.decision === 'approved'
              ? `Great work! Your submission for "${payload.task.title}" has been approved and marked Completed.`
              : `${profile.full_name} requested changes on "${payload.task.title}". Feedback: ${payload.comment}`,
          detailsList: [
            { label: 'Task', value: `${payload.task.task_code} — ${payload.task.title}` },
            { label: 'Decision', value: payload.decision === 'approved' ? 'Approved & Completed ✓' : 'Needs Revision ↻' },
            { label: 'Reviewer Comment', value: payload.comment || 'Approved' },
          ],
        });
      }

      soundFX.playChime();
      await showAlert({
        title: payload.decision === 'approved' ? 'Task Approved & Completed ✓' : 'Revision Requested',
        text:
          payload.decision === 'approved'
            ? `${payload.task.task_code} is now marked as Completed.`
            : `${payload.task.task_code} has been returned to the assignee with your feedback.`,
        icon: 'success',
      });
      await fetchAllHrData();
    } catch (err: any) {
      await showAlert({ title: 'Review Failed', text: err?.message, icon: 'error' });
    }
  };

  const handleReopenTask = async (task: HrTask, reason?: string) => {
    if (!profile) return;
    try {
      const now = new Date().toISOString();
      const { error: taskErr } = await supabase
        .from('hr_tasks')
        .update({
          status: 'in_progress',
          completed_at: null,
          updated_at: now,
        })
        .eq('id', task.id);
      if (taskErr) throw taskErr;

      const latestApprovedSub = (submissionsByTask[task.id] || []).find(
        (s) => s.review_status === 'approved'
      );
      if (latestApprovedSub) {
        await supabase
          .from('hr_task_submissions')
          .update({
            review_status: 'revision_requested',
            reviewed_by: profile.id,
            reviewer_comment: reason?.trim() || `Reopened by ${profile.full_name}`,
            reviewed_at: now,
          })
          .eq('id', latestApprovedSub.id);
      }

      const assignee = employeesMap[task.assigned_to];
      if (assignee?.email && assignee.id !== profile.id) {
        notifyHrTaskEmail({
          recipientEmail: assignee.email,
          recipientName: assignee.full_name,
          subject: `[Pyrow HR] Task Reopened ↻: ${task.task_code}`,
          headline: `Task Reopened (${task.task_code})`,
          subheadline: `Reopened by ${profile.full_name}`,
          primaryMessage: `Task "${task.title}" has been reopened for follow-up work.${reason?.trim() ? ` Note: ${reason.trim()}` : ''}`,
          detailsList: [
            { label: 'Task', value: `${task.task_code} — ${task.title}` },
            { label: 'Status', value: 'In Progress (Reopened)' },
            { label: 'Note', value: reason?.trim() || 'Reopened by Manager/Admin' },
          ],
        });
      }

      soundFX.playClick();
      await showAlert({
        title: 'Task Reopened ↻',
        text: `${task.task_code} has been moved back to In Progress.`,
        icon: 'success',
      });
      await fetchAllHrData();
    } catch (err: any) {
      await showAlert({ title: 'Reopen Failed', text: err?.message, icon: 'error' });
    }
  };

  const handleToggleChecklist = async (task: HrTask, itemId: string) => {
    const updated = (task.checklist || []).map((c) => (c.id === itemId ? { ...c, done: !c.done } : c));
    try {
      const { error } = await supabase
        .from('hr_tasks')
        .update({ checklist: updated, updated_at: new Date().toISOString() })
        .eq('id', task.id);
      if (error) throw error;
      setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, checklist: updated } : t)));
    } catch (err: any) {
      await showAlert({ title: 'Checklist Error', text: err?.message, icon: 'error' });
    }
  };

  const handleDeleteTask = async (task: HrTask) => {
    const ok = await confirmAction({
      title: `Delete ${task.task_code}?`,
      text: `Permanently delete "${task.title}" and all uploaded submissions?`,
      confirmButtonText: 'Delete Task',
      danger: true,
    });
    if (!ok) return;
    const { error } = await supabase.from('hr_tasks').delete().eq('id', task.id);
    if (error) {
      await showAlert({ title: 'Delete Failed', text: error.message, icon: 'error' });
      return;
    }
    await fetchAllHrData();
  };

  // Employee Onboarding / Management Handlers
  const handleSaveEmployee = async (payload: {
    id?: string;
    full_name: string;
    email: string;
    phone: string;
    role: HrRole;
    department: string;
    designation: string;
    manager_id: string;
    password?: string;
    joining_date: string;
  }): Promise<boolean> => {
    try {
      if (payload.id) {
        await manageHrUser({ action: 'update', ...payload });
        await showAlert({ title: 'Profile Updated', text: `${payload.full_name} updated.`, icon: 'success' });
      } else {
        await manageHrUser({ action: 'create', ...payload });
        await showAlert({
          title: 'Team Member Onboarded!',
          text: `${payload.full_name} can now log in at pyrow.in/hr with ${payload.email}.`,
          icon: 'success',
        });
      }
      setEditingEmployee(null);
      await fetchAllHrData();
      return true;
    } catch (err: any) {
      const msg = err?.message || 'Error saving staff';
      await showAlert({ title: 'Employee Action Failed', text: msg, icon: 'error' });
      if (/session expired|session invalid|refresh token|missing authorization/i.test(msg)) {
        await handleLogout();
      }
      return false;
    }
  };

  const handleToggleEmployeeStatus = async (emp: HrEmployee) => {
    if (emp.is_founder) return;
    const nextStatus = emp.status === 'active' ? 'inactive' : 'active';
    const ok = await confirmAction({
      title: `${nextStatus === 'inactive' ? 'Deactivate' : 'Activate'} ${emp.full_name}?`,
      text:
        nextStatus === 'inactive'
          ? 'This user will immediately lose access to /hr.'
          : 'This user will regain access to /hr.',
      danger: nextStatus === 'inactive',
    });
    if (!ok) return;

    try {
      await manageHrUser({ action: 'update', id: emp.id, status: nextStatus });
      await fetchAllHrData();
    } catch (err: any) {
      await showAlert({ title: 'Update Failed', text: err?.message, icon: 'error' });
    }
  };

  const handleResetStaffPassword = async (emp: HrEmployee) => {
    const newPass = window.prompt(`Enter new temporary password for ${emp.full_name} (min 8 characters):`);
    if (!newPass) return;
    if (newPass.length < 8) {
      await showAlert({ title: 'Too Short', text: 'Password must be at least 8 characters.', icon: 'warning' });
      return;
    }
    try {
      await manageHrUser({ action: 'reset_password', id: emp.id, password: newPass });
      await showAlert({ title: 'Password Updated', text: `Temporary password updated for ${emp.email}.`, icon: 'success' });
    } catch (err: any) {
      await showAlert({ title: 'Reset Failed', text: err?.message, icon: 'error' });
    }
  };

  const handleSaveDailyUpdate = async (payload: {
    task: HrTask;
    dayNumber: number;
    updateNote: string;
    blockers: string;
    progressPercent: number;
    hoursSpent?: number;
    links: string[];
    files: File[];
  }) => {
    if (!profile) return;
    try {
      const newFiles =
        payload.files.length > 0
          ? await uploadDeliverableFiles(`${payload.task.task_code}/day-${payload.dayNumber}`, payload.files)
          : [];

      const existing = (dailyUpdatesByTask[payload.task.id] || []).find((u) => u.day_number === payload.dayNumber);
      const mergedFiles = [...(existing?.files || []), ...newFiles];

      const { error: updErr } = await supabase.from('hr_task_daily_updates').upsert(
        {
          task_id: payload.task.id,
          employee_id: profile.id,
          day_number: payload.dayNumber,
          update_date: new Date().toISOString().slice(0, 10),
          update_note: payload.updateNote,
          blockers: payload.blockers || null,
          progress_percent: payload.progressPercent,
          hours_spent: payload.hoursSpent ?? null,
          files: mergedFiles,
          external_links: payload.links,
        },
        { onConflict: 'task_id,day_number' }
      );
      if (updErr) throw updErr;

      const taskUpdate: Record<string, unknown> = {
        progress_percent: payload.progressPercent,
        updated_at: new Date().toISOString(),
      };
      if (payload.task.status === 'assigned') {
        taskUpdate.status = 'in_progress';
        taskUpdate.started_at = payload.task.started_at || new Date().toISOString();
      }
      await supabase.from('hr_tasks').update(taskUpdate).eq('id', payload.task.id);

      soundFX.playChime();
      await showAlert({
        title: `Day ${payload.dayNumber} Update Logged ✓`,
        text: `Progress saved (${payload.progressPercent}%). Remember to click "Upload & Finish" once the entire task is done!`,
        icon: 'success',
      });
      await fetchAllHrData();
    } catch (err: any) {
      await showAlert({ title: 'Daily Update Failed', text: err?.message || 'Unable to save update', icon: 'error' });
    }
  };

  // Attendance Handlers
  const handleAttendanceDateChange = async (dateKey: string) => {
    setSelectedAttendanceDate(dateKey);
    const hasLoadedForDate = attendance.some((a) => a.work_date === dateKey);
    if (hasLoadedForDate) return;
    try {
      const { data } = await supabase
        .from('hr_attendance')
        .select('*')
        .eq('work_date', dateKey)
        .order('check_in_at', { ascending: true });
      if (data && data.length > 0) {
        setAttendance((prev) => {
          const existingIds = new Set(prev.map((p) => p.id));
          const fresh = (data as HrAttendance[]).filter((r) => !existingIds.has(r.id));
          return [...prev, ...fresh].sort((a, b) => (a.work_date < b.work_date ? 1 : -1));
        });
      }
    } catch (err) {
      console.error('On-demand attendance fetch error:', err);
    }
  };

  const handleCheckInOrSaveEod = async (checkout = false) => {
    if (!profile) return;
    setSavingAttendance(true);
    try {
      if (!myTodayAttendance) {
        const { error } = await supabase.from('hr_attendance').insert([
          {
            employee_id: profile.id,
            work_date: todayStr,
            check_in_at: new Date().toISOString(),
            work_mode: workMode,
            eod_summary: eodText.trim() || null,
          },
        ]);
        if (error) throw error;
        await showAlert({ title: 'Logged In ✓', text: `Marked present (${workMode.toUpperCase()}) for today.`, icon: 'success' });
      } else {
        const { error } = await supabase
          .from('hr_attendance')
          .update({
            work_mode: workMode,
            eod_summary: eodText.trim() || null,
            check_out_at: checkout ? new Date().toISOString() : myTodayAttendance.check_out_at,
          })
          .eq('id', myTodayAttendance.id);
        if (error) throw error;
        await showAlert({
          title: checkout ? 'Logged Out & EOD Saved ✓' : 'Daily Work Log Updated ✓',
          text: checkout
            ? 'Your logout time and hours worked for today have been recorded.'
            : 'Your attendance and EOD work update have been saved.',
          icon: 'success',
        });
      }
      await fetchAllHrData();
    } catch (err: any) {
      await showAlert({ title: 'Attendance Error', text: err?.message, icon: 'error' });
    } finally {
      setSavingAttendance(false);
    }
  };

  const handleResumeWork = async () => {
    if (!myTodayAttendance) return;
    setSavingAttendance(true);
    try {
      const { error } = await supabase
        .from('hr_attendance')
        .update({
          work_mode: workMode,
          check_out_at: null,
        })
        .eq('id', myTodayAttendance.id);
      if (error) throw error;
      await showAlert({
        title: 'Work Resumed ✓',
        text: 'Your timer is active again for today. Click Log Out when you finish.',
        icon: 'success',
      });
      await fetchAllHrData();
    } catch (err: any) {
      await showAlert({ title: 'Resume Error', text: err?.message, icon: 'error' });
    } finally {
      setSavingAttendance(false);
    }
  };

  const handleQuickCloseSession = async (record: HrAttendance) => {
    setSavingAttendance(true);
    try {
      const startDt = new Date(record.check_in_at);
      // Close at 18:30 local on that work_date, or start + 1 hour if logged in after 18:30
      const [y, m, d] = record.work_date.split('-').map(Number);
      const endOfDay = new Date(y, (m || 1) - 1, d || 1, 18, 30, 0);
      const closeDt =
        endOfDay.getTime() > startDt.getTime()
          ? endOfDay
          : new Date(startDt.getTime() + 3600000);
      const { error } = await supabase
        .from('hr_attendance')
        .update({ check_out_at: closeDt.toISOString() })
        .eq('id', record.id);
      if (error) throw error;
      await showAlert({
        title: 'Session Closed ✓',
        text: `Closed ${record.work_date} at ${formatClockTime(closeDt.toISOString())}. You can edit the exact time if needed.`,
        icon: 'success',
      });
      await fetchAllHrData();
    } catch (err: any) {
      await showAlert({ title: 'Close Error', text: err?.message, icon: 'error' });
    } finally {
      setSavingAttendance(false);
    }
  };

  const handleUpdateAttendanceTime = async (payload: {
    attendanceId: string;
    check_in_at: string;
    check_out_at: string | null;
    work_mode: 'office' | 'wfh' | 'field';
    eod_summary: string | null;
  }) => {
    const { error } = await supabase
      .from('hr_attendance')
      .update({
        check_in_at: payload.check_in_at,
        check_out_at: payload.check_out_at,
        work_mode: payload.work_mode,
        eod_summary: payload.eod_summary,
      })
      .eq('id', payload.attendanceId);
    if (error) {
      await showAlert({ title: 'Update Failed', text: error.message, icon: 'error' });
      return;
    }
    await showAlert({
      title: 'Attendance Updated ✓',
      text: 'Login/logout times and hours worked have been saved.',
      icon: 'success',
    });
    await fetchAllHrData();
  };

  // Leave Handlers
  const handleApplyLeave = async (payload: {
    leave_type: 'casual' | 'sick' | 'earned' | 'unpaid';
    start_date: string;
    end_date: string;
    reason: string;
  }) => {
    if (!profile) return;
    try {
      const { error } = await supabase.from('hr_leaves').insert([
        {
          employee_id: profile.id,
          ...payload,
          status: 'pending',
        },
      ]);
      if (error) throw error;
      await showAlert({ title: 'Leave Request Submitted', text: 'Your request has been sent for approval.', icon: 'success' });
      await fetchAllHrData();
    } catch (err: any) {
      await showAlert({ title: 'Leave Error', text: err?.message, icon: 'error' });
    }
  };

  const handleLeaveDecision = async (leave: HrLeave, status: 'approved' | 'rejected') => {
    if (!profile) return;
    try {
      const { error } = await supabase
        .from('hr_leaves')
        .update({ status, reviewed_by: profile.id })
        .eq('id', leave.id);
      if (error) throw error;
      await fetchAllHrData();
    } catch (err: any) {
      await showAlert({ title: 'Update Failed', text: err?.message, icon: 'error' });
    }
  };

  // Salary & Payroll Handlers
  const generateNextPayslipNumber = (monthStr: string, offset = 0) => {
    const compact = monthStr.replace('-', '');
    let maxSeq = 0;
    salaries.forEach((s) => {
      const m = s.payslip_number?.match(new RegExp(`PAY-${compact}-(\\d+)`, 'i'));
      if (m) {
        const n = parseInt(m[1], 10);
        if (!Number.isNaN(n) && n > maxSeq) maxSeq = n;
      }
    });
    return `PAY-${compact}-${String(maxSeq + 1 + offset).padStart(3, '0')}`;
  };

  const handleSaveCompensation = async (payload: {
    employee_id: string;
    base_monthly_salary: number;
    hra_allowance: number;
    bank_name: string;
    account_masked: string;
    upi_id: string;
    pan_masked: string;
  }) => {
    try {
      const { error } = await supabase.from('hr_compensation').upsert(
        {
          employee_id: payload.employee_id,
          base_monthly_salary: payload.base_monthly_salary,
          hra_allowance: payload.hra_allowance,
          bank_name: payload.bank_name || null,
          account_masked: payload.account_masked || null,
          upi_id: payload.upi_id || null,
          pan_masked: payload.pan_masked || null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'employee_id' }
      );
      if (error) throw error;
      await showAlert({
        title: 'Compensation Saved ✓',
        text: `Updated base salary profile for ${employeesMap[payload.employee_id]?.full_name || 'employee'}.`,
        icon: 'success',
      });
      await fetchAllHrData();
    } catch (err: any) {
      await showAlert({ title: 'Save Failed', text: err?.message || 'Unable to save compensation', icon: 'error' });
    }
  };

  const handleEmailPayslip = async (salary: HrSalaryRecord) => {
    const emp = employeesMap[salary.employee_id];
    if (!emp?.email) return;
    setSendingSalaryMailId(salary.id);
    try {
      const monthLabel = formatSalaryMonthLabel(salary.salary_month);
      await notifyHrTaskEmail({
        recipientEmail: emp.email,
        recipientName: emp.full_name,
        subject: `[Pyrow Payroll] ${salary.payment_status === 'paid' ? 'Salary Credited' : 'Payslip Issued'}: ${monthLabel} (${salary.payslip_number})`,
        headline: `${monthLabel} Salary ${salary.payment_status === 'paid' ? 'Credited ✓' : 'Payslip'}`,
        subheadline: `Payslip #${salary.payslip_number} • ${emp.employee_code}`,
        primaryMessage:
          salary.payment_status === 'paid'
            ? `Your salary for ${monthLabel} has been paid (${salary.payment_mode}). You can view and print your official payslip anytime in the Pyrow HR Portal.`
            : `Your payslip for ${monthLabel} has been generated and scheduled for payout.`,
        detailsList: [
          { label: 'Payslip No', value: salary.payslip_number },
          { label: 'Pay Period', value: monthLabel },
          { label: 'Gross Salary', value: `₹${Number(salary.gross_salary).toLocaleString('en-IN')}` },
          { label: 'Deductions', value: `₹${Number(salary.deductions).toLocaleString('en-IN')}` },
          { label: 'Net Payable', value: `₹${Number(salary.net_salary).toLocaleString('en-IN')}` },
          { label: 'Payment Status', value: salary.payment_status.toUpperCase() },
        ],
      });
    } finally {
      setSendingSalaryMailId(null);
    }
  };

  const handleSaveSalary = async (payload: {
    id?: string;
    employee_id: string;
    salary_month: string;
    basic_salary: number;
    hra_allowance: number;
    bonus: number;
    deductions: number;
    gross_salary: number;
    net_salary: number;
    working_days: number;
    present_days: number;
    payment_status: HrSalaryPaymentStatus;
    payment_mode: string;
    transaction_ref: string;
    notes: string;
    notifyEmail: boolean;
  }) => {
    if (!profile) return;
    try {
      let savedRecord: HrSalaryRecord | null = null;
      if (payload.id) {
        const { data, error } = await supabase
          .from('hr_salaries')
          .update({
            basic_salary: payload.basic_salary,
            hra_allowance: payload.hra_allowance,
            bonus: payload.bonus,
            deductions: payload.deductions,
            gross_salary: payload.gross_salary,
            net_salary: payload.net_salary,
            working_days: payload.working_days,
            present_days: payload.present_days,
            payment_status: payload.payment_status,
            payment_mode: payload.payment_mode,
            transaction_ref: payload.transaction_ref || null,
            paid_at: payload.payment_status === 'paid' ? new Date().toISOString() : null,
            notes: payload.notes || null,
          })
          .eq('id', payload.id)
          .select()
          .single();
        if (error) throw error;
        savedRecord = data as HrSalaryRecord;
        await showAlert({ title: 'Payslip Updated', text: `${savedRecord.payslip_number} updated.`, icon: 'success' });
      } else {
        const payslipNumber = generateNextPayslipNumber(payload.salary_month);
        const { data, error } = await supabase
          .from('hr_salaries')
          .insert([
            {
              payslip_number: payslipNumber,
              employee_id: payload.employee_id,
              salary_month: payload.salary_month,
              basic_salary: payload.basic_salary,
              hra_allowance: payload.hra_allowance,
              bonus: payload.bonus,
              deductions: payload.deductions,
              gross_salary: payload.gross_salary,
              net_salary: payload.net_salary,
              working_days: payload.working_days,
              present_days: payload.present_days,
              payment_status: payload.payment_status,
              payment_mode: payload.payment_mode,
              transaction_ref: payload.transaction_ref || null,
              paid_at: payload.payment_status === 'paid' ? new Date().toISOString() : null,
              notes: payload.notes || null,
              created_by: profile.id,
            },
          ])
          .select()
          .single();
        if (error) throw error;
        savedRecord = data as HrSalaryRecord;
        await showAlert({ title: 'Payslip Issued ✓', text: `${payslipNumber} created successfully.`, icon: 'success' });
      }

      if (payload.notifyEmail && savedRecord) {
        await handleEmailPayslip(savedRecord);
      }

      setEditingSalary(null);
      await fetchAllHrData();
    } catch (err: any) {
      await showAlert({ title: 'Salary Error', text: err?.message || 'Unable to save payslip', icon: 'error' });
    }
  };

  const handleGenerateMonthlyPayroll = async () => {
    if (!profile || !salaryMonthFilter) return;
    const monthLabel = formatSalaryMonthLabel(salaryMonthFilter);
    const existingSet = new Set(
      salaries.filter((s) => s.salary_month === salaryMonthFilter).map((s) => s.employee_id)
    );

    const eligible = employees.filter(
      (e) =>
        e.status === 'active' &&
        !existingSet.has(e.id) &&
        Number(compensationsMap[e.id]?.base_monthly_salary || 0) > 0
    );

    if (eligible.length === 0) {
      await showAlert({
        title: 'Nothing to Generate',
        text: `Either all staff with configured salaries already have payslips for ${monthLabel}, or no base salaries are set yet (click "Set Base Salaries").`,
        icon: 'info',
      });
      return;
    }

    const ok = await confirmAction({
      title: `Generate Payroll for ${monthLabel}?`,
      text: `Create ${eligible.length} pending payslip(s) from configured staff base salaries and attendance logs?`,
      confirmButtonText: `Generate ${eligible.length} Payslips`,
    });
    if (!ok) return;

    try {
      const rows = eligible.map((emp, idx) => {
        const comp = compensationsMap[emp.id];
        const basic = Number(comp?.base_monthly_salary || 0);
        const hra = Number(comp?.hra_allowance || 0);
        const { gross, net } = computeSalaryTotals({ basic, hra, bonus: 0, deductions: 0 });
        const attDays = attendance.filter(
          (a) => a.employee_id === emp.id && a.work_date.startsWith(salaryMonthFilter)
        ).length;

        return {
          payslip_number: generateNextPayslipNumber(salaryMonthFilter, idx),
          employee_id: emp.id,
          salary_month: salaryMonthFilter,
          basic_salary: basic,
          hra_allowance: hra,
          bonus: 0,
          deductions: 0,
          gross_salary: gross,
          net_salary: net,
          working_days: 30,
          present_days: attDays > 0 ? attDays : 30,
          payment_status: 'pending',
          payment_mode: comp?.upi_id && !comp?.account_masked ? 'UPI' : 'Bank Transfer / NEFT',
          created_by: profile.id,
        };
      });

      const { error } = await supabase.from('hr_salaries').insert(rows);
      if (error) throw error;
      soundFX.playChime();
      await showAlert({
        title: 'Payroll Generated ✓',
        text: `${rows.length} payslip(s) generated for ${monthLabel}.`,
        icon: 'success',
      });
      await fetchAllHrData();
    } catch (err: any) {
      await showAlert({ title: 'Payroll Generation Failed', text: err?.message, icon: 'error' });
    }
  };

  const handleMarkSalaryPaid = (salary: HrSalaryRecord) => {
    setPayingSalary(salary);
  };

  const handleConfirmMarkSalaryPaid = async (
    salary: HrSalaryRecord,
    payload: { payment_mode: string; transaction_ref: string; notes: string }
  ) => {
    const emp = employeesMap[salary.employee_id];
    try {
      const { data, error } = await supabase
        .from('hr_salaries')
        .update({
          payment_status: 'paid',
          paid_at: new Date().toISOString(),
          payment_mode: payload.payment_mode,
          transaction_ref: payload.transaction_ref || null,
          notes: payload.notes || null,
        })
        .eq('id', salary.id)
        .select()
        .single();
      if (error) throw error;

      setPayingSalary(null);
      if (activePayslip?.id === salary.id && data) {
        setActivePayslip(data as HrSalaryRecord);
      }
      soundFX.playChime();
      await showAlert({
        title: 'Salary Marked Paid ✓',
        text: `${salary.payslip_number} settled for ${emp?.full_name || 'Employee'}.`,
        icon: 'success',
      });
      await fetchAllHrData();
    } catch (err: any) {
      await showAlert({ title: 'Update Failed', text: err?.message, icon: 'error' });
    }
  };

  const handleDeleteSalary = async (salary: HrSalaryRecord) => {
    const ok = await confirmAction({
      title: `Delete ${salary.payslip_number}?`,
      text: 'Permanently delete this salary record?',
      confirmButtonText: 'Delete',
      danger: true,
    });
    if (!ok) return;
    const { error } = await supabase.from('hr_salaries').delete().eq('id', salary.id);
    if (error) {
      await showAlert({ title: 'Delete Failed', text: error.message, icon: 'error' });
      return;
    }
    await fetchAllHrData();
  };

  // Role-scoped datasets (Founder/HR = company-wide, Manager = direct reports + assigned, Employee/Intern = own)
  const roleScoped = useMemo(() => {
    if (!profile) {
      return {
        directReportIds: new Set<string>(),
        scopedTasks: [] as HrTask[],
        scopedSubmissions: [] as HrTaskSubmission[],
        scopedSalaries: [] as HrSalaryRecord[],
        scopedLeaves: [] as HrLeave[],
        scopedAttendance: [] as HrAttendance[],
        teamBadgeCount: undefined as number | undefined,
      };
    }

    const directReportIds = new Set(
      employees.filter((e) => e.manager_id === profile.id).map((e) => e.id)
    );

    if (isPrivileged) {
      return {
        directReportIds,
        scopedTasks: tasks,
        scopedSubmissions: submissions,
        scopedSalaries: salaries,
        scopedLeaves: leaves,
        scopedAttendance: attendance,
        teamBadgeCount: employees.filter((e) => e.status === 'active').length,
      };
    }

    if (profile.role === 'manager') {
      const scopedTasks = tasks.filter(
        (t) =>
          t.assigned_to === profile.id ||
          t.assigned_by === profile.id ||
          directReportIds.has(t.assigned_to)
      );
      const taskIdSet = new Set(scopedTasks.map((t) => t.id));
      const scopedSubmissions = submissions.filter(
        (s) =>
          s.submitted_by === profile.id ||
          directReportIds.has(s.submitted_by) ||
          taskIdSet.has(s.task_id)
      );
      const scopedSalaries = salaries.filter((s) => s.employee_id === profile.id);
      const scopedLeaves = leaves.filter(
        (l) => l.employee_id === profile.id || directReportIds.has(l.employee_id)
      );
      const scopedAttendance = attendance.filter(
        (a) => a.employee_id === profile.id || directReportIds.has(a.employee_id)
      );
      const managedCount = employees.filter(
        (e) => e.manager_id === profile.id && e.status === 'active'
      ).length;

      return {
        directReportIds,
        scopedTasks,
        scopedSubmissions,
        scopedSalaries,
        scopedLeaves,
        scopedAttendance,
        teamBadgeCount: managedCount > 0 ? managedCount : undefined,
      };
    }

    // Employee or Intern: scoped strictly to own items
    const scopedTasks = tasks.filter((t) => t.assigned_to === profile.id);
    const scopedSubmissions = submissions.filter((s) => s.submitted_by === profile.id);
    const scopedSalaries = salaries.filter((s) => s.employee_id === profile.id);
    const scopedLeaves = leaves.filter((l) => l.employee_id === profile.id);
    const scopedAttendance = attendance.filter((a) => a.employee_id === profile.id);

    return {
      directReportIds,
      scopedTasks,
      scopedSubmissions,
      scopedSalaries,
      scopedLeaves,
      scopedAttendance,
      teamBadgeCount: undefined,
    };
  }, [profile, isPrivileged, employees, tasks, submissions, salaries, leaves, attendance]);

  const assignableEmployees = useMemo(() => {
    if (!profile) return [] as HrEmployee[];
    if (isPrivileged) return employees;
    if (profile.role === 'manager') {
      const directTeam = employees.filter(
        (e) => e.id === profile.id || e.manager_id === profile.id
      );
      if (directTeam.some((e) => e.id !== profile.id)) return directTeam;
      return employees.filter((e) => ['employee', 'intern'].includes(e.role) || e.id === profile.id);
    }
    return [profile];
  }, [profile, isPrivileged, employees]);

  const activityFeed = useMemo(() => {
    if (!profile) return [] as WatchtowerActivityItem[];
    const scopedTaskMap: Record<string, HrTask> = {};
    roleScoped.scopedTasks.forEach((t) => {
      scopedTaskMap[t.id] = t;
    });

    const items: WatchtowerActivityItem[] = [];

    roleScoped.scopedSubmissions.forEach((sub) => {
      const task = scopedTaskMap[sub.task_id] || tasks.find((t) => t.id === sub.task_id);
      const submitter = employeesMap[sub.submitted_by]?.full_name || 'Employee';
      const reviewer = sub.reviewed_by ? employeesMap[sub.reviewed_by]?.full_name || 'Manager' : null;
      const isPending = sub.review_status === 'pending';
      items.push({
        id: `sub-${sub.id}`,
        kind: 'tasks',
        timestamp: sub.reviewed_at || sub.created_at,
        actorId: isPending ? sub.submitted_by : sub.reviewed_by || sub.submitted_by,
        actorName: isPending ? submitter : reviewer || submitter,
        badge:
          sub.review_status === 'approved'
            ? 'Approved'
            : sub.review_status === 'revision_requested'
              ? 'Revision'
              : 'Proof Submitted',
        badgeTone:
          sub.review_status === 'approved'
            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
            : sub.review_status === 'revision_requested'
              ? 'bg-amber-500/15 text-amber-600 dark:text-amber-300'
              : 'bg-violet-500/15 text-violet-600 dark:text-violet-300',
        summary: isPending
          ? `${submitter} submitted ${sub.files?.length || 0} file(s) for ${task?.task_code || 'task'}: ${task?.title || ''}`
          : `${reviewer || 'Reviewer'} marked ${submitter}'s submission (${task?.task_code || 'task'}) as ${sub.review_status.replace('_', ' ')}`,
        taskId: task?.id,
      });
    });

    dailyUpdates.forEach((upd) => {
      const task = scopedTaskMap[upd.task_id];
      if (!task) return;
      const actor = employeesMap[upd.employee_id]?.full_name || 'Employee';
      items.push({
        id: `upd-${upd.id}`,
        kind: 'daily',
        timestamp: upd.created_at,
        actorId: upd.employee_id,
        actorName: actor,
        badge: `Day ${upd.day_number} • ${upd.progress_percent}%`,
        badgeTone: 'bg-blue-500/15 text-blue-600 dark:text-blue-300',
        summary: `${actor} updated ${task.task_code}: "${upd.update_note}"`,
        taskId: task.id,
      });
    });

    roleScoped.scopedTasks.forEach((t) => {
      const assigner = t.assigned_by ? employeesMap[t.assigned_by]?.full_name || 'Admin' : 'System';
      const assignee = employeesMap[t.assigned_to]?.full_name || 'Staff';
      items.push({
        id: `tsk-${t.id}`,
        kind: 'tasks',
        timestamp: t.created_at,
        actorId: t.assigned_by || undefined,
        actorName: assigner,
        badge: 'Assigned',
        badgeTone: 'bg-slate-500/15 text-slate-600 dark:text-zinc-300',
        summary: `${assigner} assigned ${t.task_code} ("${t.title}") to ${assignee}`,
        taskId: t.id,
      });
    });

    roleScoped.scopedAttendance.forEach((att) => {
      const staff = employeesMap[att.employee_id]?.full_name || 'Staff';
      const mins = getAttendanceDurationMinutes(att, nowMs);
      items.push({
        id: `att-${att.id}`,
        kind: 'attendance',
        timestamp: att.check_out_at || att.check_in_at,
        actorId: att.employee_id,
        actorName: staff,
        badge: att.check_out_at
          ? `Logout (${att.work_mode.toUpperCase()} • ${formatDuration(mins)})`
          : `Login (${att.work_mode.toUpperCase()})`,
        badgeTone: att.check_out_at
          ? 'bg-blue-500/15 text-blue-600 dark:text-blue-300'
          : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300',
        summary: att.eod_summary
          ? `${staff} (${formatClockTime(att.check_in_at)}${att.check_out_at ? ` → ${formatClockTime(att.check_out_at)}` : ''}): ${att.eod_summary}`
          : `${staff} logged ${att.work_mode.toUpperCase()} • In: ${formatClockTime(att.check_in_at)}${att.check_out_at ? ` • Out: ${formatClockTime(att.check_out_at)} (${formatDuration(mins)})` : ' (Active)'}`,
      });
    });

    roleScoped.scopedLeaves.forEach((lv) => {
      const staff = employeesMap[lv.employee_id]?.full_name || 'Staff';
      items.push({
        id: `lv-${lv.id}`,
        kind: 'leaves',
        timestamp: lv.created_at,
        actorId: lv.employee_id,
        actorName: staff,
        badge: `Leave (${lv.status})`,
        badgeTone:
          lv.status === 'approved'
            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
            : lv.status === 'rejected'
              ? 'bg-rose-500/15 text-rose-500'
              : 'bg-amber-500/15 text-amber-600 dark:text-amber-300',
        summary: `${staff} requested ${lv.leave_type} leave (${lv.start_date} to ${lv.end_date})`,
      });
    });

    return items.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [profile, roleScoped, tasks, dailyUpdates, employeesMap, nowMs]);

  // Derived Filters & KPIs
  const filteredTasks = useMemo(() => {
    const q = taskSearch.trim().toLowerCase();
    return roleScoped.scopedTasks.filter((t) => {
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (assigneeFilter !== 'all' && t.assigned_to !== assigneeFilter) return false;
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
      if (q) {
        const assigneeName = employeesMap[t.assigned_to]?.full_name?.toLowerCase() || '';
        const match =
          t.title.toLowerCase().includes(q) ||
          t.task_code.toLowerCase().includes(q) ||
          (t.project_name || '').toLowerCase() ||
          assigneeName.includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [roleScoped.scopedTasks, statusFilter, assigneeFilter, priorityFilter, taskSearch, employeesMap]);

  const kpis = useMemo(() => {
    const open = roleScoped.scopedTasks.filter((t) => t.status === 'assigned' || t.status === 'in_progress' || t.status === 'revision').length;
    const pendingReview = roleScoped.scopedTasks.filter((t) => t.status === 'pending_review').length;
    const completed = roleScoped.scopedTasks.filter((t) => t.status === 'completed').length;
    const overdue = roleScoped.scopedTasks.filter((t) => t.due_at && t.status !== 'completed' && new Date(t.due_at).getTime() < Date.now()).length;
    const presentToday = roleScoped.scopedAttendance.filter((a) => a.work_date === todayStr).length;
    const pendingLeaves = roleScoped.scopedLeaves.filter((l) => l.status === 'pending').length;
    const pendingSalaries = roleScoped.scopedSalaries.filter((s) => s.payment_status !== 'paid').length;
    return { open, pendingReview, completed, overdue, presentToday, pendingLeaves, pendingSalaries };
  }, [roleScoped, todayStr]);

  const filteredSalaries = useMemo(() => {
    const q = salarySearch.trim().toLowerCase();
    return roleScoped.scopedSalaries.filter((s) => {
      if (salaryMonthFilter && s.salary_month !== salaryMonthFilter) return false;
      if (salaryStatusFilter !== 'all' && s.payment_status !== salaryStatusFilter) return false;
      if (q) {
        const empName = employeesMap[s.employee_id]?.full_name?.toLowerCase() || '';
        const empCode = employeesMap[s.employee_id]?.employee_code?.toLowerCase() || '';
        if (
          !empName.includes(q) &&
          !empCode.includes(q) &&
          !s.payslip_number.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [roleScoped.scopedSalaries, salaryMonthFilter, salaryStatusFilter, salarySearch, employeesMap]);

  const salaryStats = useMemo(() => {
    const monthTotal = filteredSalaries.reduce((sum, s) => sum + Number(s.net_salary || 0), 0);
    const monthPaid = filteredSalaries
      .filter((s) => s.payment_status === 'paid')
      .reduce((sum, s) => sum + Number(s.net_salary || 0), 0);
    const monthPending = Math.max(0, monthTotal - monthPaid);
    const myComp = profile ? compensationsMap[profile.id] : undefined;
    const myYtdPaid = profile
      ? salaries
          .filter((s) => s.employee_id === profile.id && s.payment_status === 'paid')
          .reduce((sum, s) => sum + Number(s.net_salary || 0), 0)
      : 0;
    return { monthTotal, monthPaid, monthPending, myComp, myYtdPaid };
  }, [filteredSalaries, salaries, profile, compensationsMap]);

  const statusBadge = (status: HrTaskStatus) => {
    const styles: Record<HrTaskStatus, string> = {
      assigned: 'bg-slate-500/15 text-slate-600 dark:text-zinc-300 border-slate-500/30',
      in_progress: 'bg-blue-500/15 text-blue-600 dark:text-blue-300 border-blue-500/30',
      pending_review: 'bg-violet-500/15 text-violet-600 dark:text-violet-300 border-violet-500/30',
      revision: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
      completed: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    };
    const labels: Record<HrTaskStatus, string> = {
      assigned: 'Assigned',
      in_progress: 'In Progress',
      pending_review: 'Pending Review',
      revision: 'Revision Needed',
      completed: 'Completed ✓',
    };
    return (
      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border ${styles[status]}`}>
        {labels[status]}
      </span>
    );
  };

  const priorityBadge = (priority: HrPriority) => {
    const styles: Record<HrPriority, string> = {
      low: 'bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-zinc-400',
      medium: 'bg-sky-500/10 text-sky-600 dark:text-sky-300',
      high: 'bg-orange-500/15 text-orange-600 dark:text-orange-300',
      urgent: 'bg-rose-500/15 text-rose-600 dark:text-rose-300 font-black',
    };
    return <span className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase font-bold ${styles[priority]}`}>{priority}</span>;
  };

  // Loading Screen
  if (authLoading) {
    return <PyrowLoader fullScreen size="lg" label="Verifying Pyrow HR Session..." />;
  }

  // View A: HR & Team Login Gate
  if (!session || !profile || profile.status !== 'active') {
    return (
      <div className={`hr-portal min-h-screen flex flex-col items-center justify-center px-4 py-12 ${theme === 'dark' ? 'dark bg-[#04030a] text-white' : 'bg-slate-50 text-slate-900'} relative overflow-hidden`}>
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[620px] h-[620px] bg-gradient-to-b from-violet-600/15 via-indigo-600/5 to-transparent rounded-full blur-[140px] pointer-events-none" />

        <button
          onClick={() => navigate('/')}
          className="absolute top-6 left-6 inline-flex items-center gap-2 text-xs font-mono text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white px-3.5 py-1.5 rounded-full border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-white/[0.04] backdrop-blur-md cursor-pointer z-20"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Pyrow.in</span>
        </button>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md p-8 sm:p-10 rounded-[32px] bg-white dark:bg-white/[0.03] backdrop-blur-3xl border border-slate-200 dark:border-white/[0.08] shadow-2xl relative z-10"
        >
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-3 mb-4">
              <img src="/assets/pyrow-icon-transparent.png" alt="Pyrow" className="h-10 w-auto object-contain" />
              <img src="/assets/pyrow-logo-transparent.png" alt="Pyrow" className="h-8 w-auto object-contain" />
            </div>
            <h1 className="text-2xl font-black font-display tracking-tight">
              HR &amp; Team <span className="text-violet-500">Operations Portal</span>
            </h1>
            <p className="text-xs font-mono text-slate-500 dark:text-zinc-400 mt-2">
              Founder, Managers &amp; Staff Task Workspace
            </p>
          </div>

          {loginError && (
            <div className="mb-5 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-500 dark:text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider font-semibold mb-1.5">
                Work / Founder Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  required
                  type="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="support@pyrow.in or name@pyrow.in"
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm font-mono focus:outline-none focus:border-violet-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider font-semibold mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  required
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter portal password"
                  className="w-full pl-10 pr-4 py-3 rounded-2xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm font-mono focus:outline-none focus:border-violet-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loginSubmitting}
              className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 text-white font-bold text-sm shadow-xl shadow-violet-600/25 hover:brightness-110 transition-all cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loginSubmitting ? (
                <>
                  <PyrowLoader size="xs" />
                  <span>Signing In...</span>
                </>
              ) : (
                <span>Enter HR & Task Portal</span>
              )}
            </button>
          </form>
        </motion.div>
        {loginSubmitting && <PyrowLoader overlay size="xl" label="Signing In to Pyrow HR..." />}
      </div>
    );
  }

  const navItems: { id: HrTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'tasks', label: 'Tasks & Uploads', icon: <CheckSquare className="w-4 h-4" />, badge: kpis.open + kpis.pendingReview },
    { id: 'vault', label: 'Proof Vault', icon: <FolderCheck className="w-4 h-4" />, badge: roleScoped.scopedSubmissions.length },
    { id: 'salaries', label: 'Salaries & Payslips', icon: <Wallet className="w-4 h-4" />, badge: kpis.pendingSalaries },
    {
      id: 'team',
      label: isPrivileged ? 'Team & Logins' : profile.role === 'manager' ? 'My Team' : 'Team Directory',
      icon: <Users className="w-4 h-4" />,
      badge: roleScoped.teamBadgeCount,
    },
    { id: 'attendance', label: 'Attendance & EOD', icon: <Clock className="w-4 h-4" /> },
    ...(canManageTasks
      ? [
          {
            id: 'activity' as HrTab,
            label: isPrivileged ? 'Activity Watchtower' : 'Team Activity',
            icon: <Activity className="w-4 h-4" />,
          },
        ]
      : []),
    { id: 'leaves', label: 'Leaves', icon: <Calendar className="w-4 h-4" />, badge: kpis.pendingLeaves },
  ];

  // View B: Main HR Workspace
  return (
    <div className={`hr-portal min-h-screen w-full ${theme === 'dark' ? 'dark bg-[#04030a] text-slate-100' : 'bg-slate-50 text-slate-900'} flex flex-col md:flex-row font-sans transition-colors duration-300`}>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-60 lg:w-64 flex-col justify-between bg-white dark:bg-[#070512] border-r border-slate-200 dark:border-white/[0.08] p-4 shrink-0 sticky top-0 h-screen">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <img src="/assets/pyrow-icon-transparent.png" alt="Pyrow" className="h-7 w-auto" />
              <div>
                <div className="text-sm font-black font-display tracking-tight">PYROW HR</div>
                <div className="text-[10px] font-mono text-violet-500 font-bold uppercase">
                  {HR_ROLE_LABELS[profile.role]}
                </div>
              </div>
            </div>
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 cursor-pointer"
              title="Toggle Theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-violet-600" />}
            </button>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 space-y-0.5">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-bold truncate">{profile.full_name}</div>
              {isPrivileged && (
                <span className="px-1.5 py-0.5 rounded bg-violet-600/15 text-violet-600 dark:text-violet-300 text-[9px] font-mono font-bold uppercase shrink-0">
                  Super Admin
                </span>
              )}
            </div>
            <div className="text-[11px] font-mono text-slate-500 dark:text-zinc-400 truncate">
              {profile.designation} • {profile.employee_code}
            </div>
            {!isPrivileged && (
              <div className="text-[10px] font-mono text-violet-600 dark:text-violet-300 truncate pt-0.5">
                Reports to:{' '}
                <strong>
                  {profile.manager_id
                    ? employeesMap[profile.manager_id]?.full_name || 'Assigned Manager'
                    : 'Super Admin / Founder'}
                </strong>
              </div>
            )}
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              const href = getHrTabPath(item.id);
              return (
                <a
                  key={item.id}
                  href={href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleTabChange(item.id);
                  }}
                  className={`w-full flex items-center justify-between gap-2 text-left px-3 py-2 rounded-xl text-xs font-mono transition-all cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white font-bold shadow-md shadow-violet-600/25'
                      : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-white/[0.05]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="shrink-0">{item.icon}</span>
                    <span className="truncate">{item.label}</span>
                  </span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] shrink-0 tabular-nums ${
                        active ? 'bg-white/20 text-white' : 'bg-violet-500/15 text-violet-600 dark:text-violet-300'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </a>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 pt-4 border-t border-slate-200 dark:border-white/10">
          {isPrivileged && (
            <button
              onClick={() => navigate('/admin')}
              className="w-full px-3.5 py-2.5 rounded-xl bg-violet-500/10 hover:bg-violet-500/20 text-violet-600 dark:text-violet-300 border border-violet-500/25 text-xs font-mono font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Open Admin Panel</span>
            </button>
          )}
          <button
            onClick={handleLogout}
            className="w-full px-3.5 py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-mono font-bold flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="md:hidden sticky top-0 z-40 bg-white/95 dark:bg-[#070512]/95 backdrop-blur-xl border-b border-slate-200 dark:border-white/10 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img src="/assets/pyrow-icon-transparent.png" alt="Pyrow" className="h-7 w-auto" />
          <div>
            <div className="text-xs font-black font-display">PYROW HR</div>
            <div className="text-[10px] font-mono text-violet-500">{profile.full_name}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={toggleTheme} className="p-2 rounded-lg bg-slate-100 dark:bg-white/5 cursor-pointer">
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-violet-600" />}
          </button>
          <button onClick={handleLogout} className="p-2 rounded-lg bg-rose-500/10 text-rose-500 cursor-pointer">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Mobile Tab Strip */}
      <div className="md:hidden flex items-center gap-1.5 px-3 py-2 bg-white dark:bg-[#060410] border-b border-slate-200 dark:border-white/10 overflow-x-auto">
        {navItems.map((item) => (
          <a
            key={item.id}
            href={getHrTabPath(item.id)}
            onClick={(e) => {
              e.preventDefault();
              handleTabChange(item.id);
            }}
            className={`px-3 py-1.5 rounded-full text-xs font-mono whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
              activeTab === item.id
                ? 'bg-violet-600 text-white font-bold'
                : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-zinc-400'
            }`}
          >
            <span>{item.label}</span>
            {typeof item.badge === 'number' && item.badge > 0 && (
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] tabular-nums ${
                  activeTab === item.id ? 'bg-white/20 text-white' : 'bg-violet-500/15 text-violet-600 dark:text-violet-300'
                }`}
              >
                {item.badge}
              </span>
            )}
          </a>
        ))}
      </div>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-3.5 sm:p-5 space-y-4 overflow-y-auto">
        {/* Top Action Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-white/10">
          <div>
            <h1 className="text-xl sm:text-2xl font-black font-display tracking-tight">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h1>
            <p className="text-xs font-mono text-slate-500 dark:text-zinc-400 mt-0.5">
              Logged in as <strong>{profile.full_name}</strong> ({isPrivileged ? `${HR_ROLE_LABELS[profile.role]} • Super Admin` : HR_ROLE_LABELS[profile.role]})
              {!isPrivileged && (
                <span>
                  {' '}
                  • Reports to{' '}
                  <strong className="text-violet-500">
                    {profile.manager_id ? employeesMap[profile.manager_id]?.full_name || 'Manager' : 'Super Admin'}
                  </strong>
                </span>
              )}
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={fetchAllHrData}
              disabled={loadingData}
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer hover:border-violet-500/40"
            >
              {loadingData ? <PyrowLoader size="xs" /> : <RefreshCw className="w-3.5 h-3.5" />}
              <span>Sync</span>
            </button>

            {canManageTasks && (
              <button
                onClick={() => {
                  setEditingTask(null);
                  setAssignDefaultEmpId(undefined);
                  setShowAssignModal(true);
                }}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:brightness-110 text-white text-xs font-mono font-bold flex items-center gap-1.5 shadow-lg shadow-violet-600/25 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Assign Task</span>
              </button>
            )}

            {isPrivileged && (
              <button
                onClick={() => {
                  setEditingEmployee(null);
                  setShowEmployeeModal(true);
                }}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 shadow-lg cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Staff</span>
              </button>
            )}
          </div>
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
              {[
                { label: 'Active / Open Tasks', val: kpis.open, color: 'text-blue-500' },
                { label: 'Pending Review', val: kpis.pendingReview, color: 'text-violet-500' },
                { label: 'Completed Tasks', val: kpis.completed, color: 'text-emerald-500' },
                { label: 'Overdue Alerts', val: kpis.overdue, color: 'text-rose-500' },
                { label: 'Present Today', val: kpis.presentToday, color: 'text-amber-500' },
              ].map((card, idx) => (
                <div
                  key={card.label}
                  className={`p-4 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 shadow-sm ${
                    idx === 4 ? 'col-span-2 lg:col-span-1' : ''
                  }`}
                >
                  <div className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">{card.label}</div>
                  <div className={`text-2xl sm:text-3xl font-black font-display mt-1 tabular-nums ${card.color}`}>{card.val}</div>
                </div>
              ))}
            </div>

            {/* Quick Daily Login / Logout + Hours Worked */}
            {myStaleOpenAttendance && (
              <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-mono text-amber-800 dark:text-amber-300">
                  You forgot to log out on <strong>{myStaleOpenAttendance.work_date}</strong> (logged in at{' '}
                  {formatClockTime(myStaleOpenAttendance.check_in_at)}).
                </div>
                <button
                  type="button"
                  disabled={savingAttendance}
                  onClick={() => handleQuickCloseSession(myStaleOpenAttendance)}
                  className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-mono font-bold cursor-pointer disabled:opacity-50"
                >
                  Close {myStaleOpenAttendance.work_date}
                </button>
              </div>
            )}

            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <h3 className="text-base font-bold font-display">Today&apos;s Login / Logout ({todayStr})</h3>
                  <p className="text-xs font-mono text-slate-500 dark:text-zinc-400 mt-0.5">
                    {myTodayAttendance ? (
                      myTodayAttendance.check_out_at ? (
                        <>
                          In: <strong>{formatClockTime(myTodayAttendance.check_in_at)}</strong> • Out:{' '}
                          <strong>{formatClockTime(myTodayAttendance.check_out_at)}</strong> • Worked:{' '}
                          <strong className="text-violet-500">
                            {formatDuration(getAttendanceDurationMinutes(myTodayAttendance, nowMs))}
                          </strong>
                        </>
                      ) : (
                        <>
                          Logged in at <strong>{formatClockTime(myTodayAttendance.check_in_at)}</strong> •{' '}
                          <span className="inline-flex items-center gap-1.5 text-emerald-500 font-bold">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            Working: {formatDuration(getAttendanceDurationMinutes(myTodayAttendance, nowMs))}
                          </span>
                        </>
                      )
                    ) : (
                      'Flexible hours — click Log In Now when you start working.'
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {(['office', 'wfh', 'field'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setWorkMode(m)}
                      className={`px-3 py-1 rounded-full text-xs font-mono uppercase font-bold cursor-pointer border ${
                        workMode === m
                          ? 'bg-violet-600 text-white border-violet-600'
                          : 'bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-600 dark:text-zinc-400'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                rows={2}
                value={eodText}
                onChange={(e) => setEodText(e.target.value)}
                placeholder="Write today's progress or End-of-Day summary..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm focus:outline-none focus:border-violet-500"
              />

              <div className="flex items-center gap-2.5 flex-wrap">
                <button
                  type="button"
                  disabled={savingAttendance}
                  onClick={() => handleCheckInOrSaveEod(false)}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold cursor-pointer disabled:opacity-50"
                >
                  {myTodayAttendance ? 'Save EOD Note' : 'Log In Now'}
                </button>
                {myTodayAttendance && !myTodayAttendance.check_out_at && (
                  <button
                    type="button"
                    disabled={savingAttendance}
                    onClick={() => handleCheckInOrSaveEod(true)}
                    className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-mono font-bold cursor-pointer disabled:opacity-50"
                  >
                    Log Out &amp; End Day
                  </button>
                )}
                {myTodayAttendance && myTodayAttendance.check_out_at && (
                  <button
                    type="button"
                    disabled={savingAttendance}
                    onClick={handleResumeWork}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-mono font-bold cursor-pointer disabled:opacity-50"
                  >
                    Resume Work Today
                  </button>
                )}
              </div>

              {canManageTasks && (() => {
                const activeEmps = isPrivileged
                  ? employees.filter((e) => e.status === 'active')
                  : employees.filter((e) => e.status === 'active' && (e.id === profile.id || roleScoped.directReportIds.has(e.id)));
                const todayRows = roleScoped.scopedAttendance.filter((a) => a.work_date === todayStr);
                const workingNow = todayRows.filter((a) => !a.check_out_at).length;
                const loggedOut = todayRows.filter((a) => Boolean(a.check_out_at)).length;
                const presentIds = new Set(todayRows.map((a) => a.employee_id));
                const leaveIds = new Set(
                  leaves
                    .filter((lv) => lv.status === 'approved' && lv.start_date <= todayStr && lv.end_date >= todayStr)
                    .map((lv) => lv.employee_id)
                );
                const onLeave = activeEmps.filter((e) => !presentIds.has(e.id) && leaveIds.has(e.id)).length;
                const notIn = Math.max(0, activeEmps.length - presentIds.size - onLeave);
                const teamMins = todayRows.reduce((sum, a) => sum + getAttendanceDurationMinutes(a, nowMs), 0);

                return (
                  <div className="pt-3 mt-1 border-t border-slate-100 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold">● {workingNow} Working</span>
                      <span className="text-blue-600 dark:text-blue-400 font-bold">{loggedOut} Logged Out</span>
                      <span className="text-slate-500 dark:text-zinc-400">{notIn} Not In</span>
                      {onLeave > 0 && <span className="text-violet-500">{onLeave} On Leave</span>}
                      <span className="text-amber-600 dark:text-amber-400 font-bold">Total: {formatDuration(teamMins)}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleTabChange('attendance')}
                      className="text-violet-500 hover:underline font-bold cursor-pointer"
                    >
                      Open Attendance Tracker →
                    </button>
                  </div>
                );
              })()}
            </div>

            {/* Active Tasks & Review Queue */}
            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold font-display">
                  {canManageTasks ? 'Active Tasks & Review Queue' : 'Your Active Tasks'}
                </h3>
                <button
                  onClick={() => handleTabChange('tasks')}
                  className="text-xs font-mono font-bold text-violet-500 hover:underline cursor-pointer"
                >
                  View All Tasks →
                </button>
              </div>

              {(() => {
                const overviewTasks = canManageTasks
                  ? [...roleScoped.scopedTasks.filter((t) => t.status !== 'completed')].sort((a, b) =>
                      a.status === 'pending_review' && b.status !== 'pending_review' ? -1 : b.status === 'pending_review' && a.status !== 'pending_review' ? 1 : 0
                    )
                  : roleScoped.scopedTasks.filter((t) => t.status !== 'completed');

                if (overviewTasks.length === 0) {
                  return (
                    <div className="p-6 text-center text-xs font-mono text-slate-500 dark:text-zinc-400">
                      No active or pending tasks right now. {canManageTasks ? 'Click "Assign Task" above to assign work.' : ''}
                    </div>
                  );
                }

                return (
                  <div className="space-y-3">
                    {overviewTasks.slice(0, 8).map((t) => {
                      const taskUpdatesCount = (dailyUpdatesByTask[t.id] || []).length;
                      const tDays = Math.max(1, t.total_days || computeTaskDayCount(t.start_date, t.due_at));
                      return (
                        <div
                          key={t.id}
                          className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 hover:border-violet-500/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div
                            onClick={() => setDetailTaskId(t.id)}
                            className="flex-1 cursor-pointer group"
                            title="Click to view full task details"
                          >
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-mono font-bold text-violet-500">{t.task_code}</span>
                              {statusBadge(t.status)}
                              {priorityBadge(t.priority)}
                              {t.require_daily_update !== false && (
                                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-violet-500/10 text-violet-600 dark:text-violet-300 font-bold">
                                  {taskUpdatesCount}/{tDays} Days
                                </span>
                              )}
                            </div>
                            <div className="font-bold text-sm mt-1 group-hover:text-violet-500 transition-colors">
                              {t.title}
                            </div>
                            <div className="text-xs font-mono text-slate-500 dark:text-zinc-400 mt-0.5">
                              Assignee: {employeesMap[t.assigned_to]?.full_name || 'Staff'} •{' '}
                              {t.assigned_by ? `By ${employeesMap[t.assigned_by]?.full_name || 'Manager'} • ` : ''}
                              {t.due_at ? `Due ${new Date(t.due_at).toLocaleDateString()}` : 'No deadline'}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0 flex-wrap">
                            {t.status !== 'completed' && t.require_daily_update !== false && (t.assigned_to === profile.id || canManageTasks) && (
                              <button
                                onClick={() => setDailyUpdateModalState({ task: t })}
                                className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
                              >
                                <Clock className="w-3.5 h-3.5" />
                                <span>
                                  Day {getCurrentTaskDayNumber(t.start_date, tDays)} Update
                                </span>
                              </button>
                            )}
                            {t.status !== 'completed' && t.assigned_to === profile.id && (
                              <button
                                onClick={() => setSubmitWorkTask(t)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer ${
                                  t.status === 'pending_review'
                                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30'
                                    : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                                }`}
                              >
                                <Upload className="w-3.5 h-3.5" />
                                <span>{t.status === 'pending_review' ? 'Update Proof' : 'Submit Task'}</span>
                              </button>
                            )}
                            <button
                              onClick={() => setDetailTaskId(t.id)}
                              className="px-3 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>
                                {t.status === 'pending_review' && (isPrivileged || (canManageTasks && t.assigned_to !== profile.id))
                                  ? 'Review Proof'
                                  : 'View Details'}
                              </span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>

            {/* Approved / Completed Tasks in Overview (especially visible on Employee side) */}
            {(() => {
              const approvedOverviewTasks = [...roleScoped.scopedTasks]
                .filter((t) => t.status === 'completed')
                .sort((a, b) => {
                  const aTime = new Date(a.completed_at || a.updated_at || a.created_at).getTime();
                  const bTime = new Date(b.completed_at || b.updated_at || b.created_at).getTime();
                  return bTime - aTime;
                })
                .slice(0, 6);

              if (approvedOverviewTasks.length === 0) return null;

              return (
                <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0c091a] border border-emerald-500/25 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      <h3 className="text-base font-bold font-display">
                        {canManageTasks ? 'Recently Approved Tasks' : 'Your Approved & Completed Tasks'}
                      </h3>
                    </div>
                    <button
                      onClick={() => handleTabChange('tasks')}
                      className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                    >
                      View All ({kpis.completed}) →
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {approvedOverviewTasks.map((t) => {
                      const approvedSub = (submissionsByTask[t.id] || []).find(
                        (s) => s.review_status === 'approved'
                      );
                      return (
                        <div
                          key={t.id}
                          className="p-3.5 rounded-2xl bg-emerald-500/[0.04] dark:bg-emerald-500/[0.05] border border-emerald-500/20 hover:border-emerald-500/45 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div
                            onClick={() => setDetailTaskId(t.id)}
                            className="flex-1 cursor-pointer group"
                          >
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-mono font-bold text-violet-500">{t.task_code}</span>
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                                Approved ✓
                              </span>
                              {t.completed_at && (
                                <span className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">
                                  {new Date(t.completed_at).toLocaleDateString()}
                                </span>
                              )}
                            </div>
                            <div className="font-bold text-sm mt-1 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                              {t.title}
                            </div>
                            {approvedSub?.reviewer_comment && (
                              <div className="text-xs font-mono text-emerald-700 dark:text-emerald-300 mt-0.5">
                                Note: {approvedSub.reviewer_comment}
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-2 shrink-0 flex-wrap">
                            {canManageTasks && (
                              <button
                                onClick={() => handleReopenTask(t)}
                                className="px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                <span>Reopen</span>
                              </button>
                            )}
                            <button
                              onClick={() => setDetailTaskId(t.id)}
                              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>View Proof</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* TAB 2: TASKS & WORK UPLOADS */}
        {activeTab === 'tasks' && (
          <div className="space-y-4">
            {/* Filters */}
            <div className="p-4 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={taskSearch}
                  onChange={(e) => setTaskSearch(e.target.value)}
                  placeholder="Search task code, title, project, assignee..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono focus:outline-none focus:border-violet-500"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-xs font-mono"
              >
                <option value="all">All Statuses</option>
                <option value="assigned">Assigned</option>
                <option value="in_progress">In Progress</option>
                <option value="pending_review">Pending Review</option>
                <option value="revision">Revision Needed</option>
                <option value="completed">Completed</option>
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value as any)}
                className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-xs font-mono"
              >
                <option value="all">All Priorities</option>
                <option value="urgent">Urgent</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>

              {canManageTasks && (
                <select
                  value={assigneeFilter}
                  onChange={(e) => setAssigneeFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-xs font-mono"
                >
                  <option value="all">{isPrivileged ? 'All Assignees' : 'All My Team'}</option>
                  {assignableEmployees.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.full_name} ({e.role.toUpperCase()})
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Task List */}
            {filteredTasks.length === 0 ? (
              <div className="p-12 text-center rounded-3xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 text-xs font-mono text-slate-500 dark:text-zinc-400">
                No tasks match the current filter. {canManageTasks ? 'Click "Assign Task" above to assign new work.' : ''}
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {filteredTasks.map((t) => {
                  const isOverdue = t.due_at && t.status !== 'completed' && new Date(t.due_at).getTime() < Date.now();
                  const subCount = (submissionsByTask[t.id] || []).length;
                  const taskDailyUpdates = dailyUpdatesByTask[t.id] || [];
                  const totalDays = Math.max(1, t.total_days || computeTaskDayCount(t.start_date, t.due_at));
                  const doneChk = (t.checklist || []).filter((c) => c.done).length;
                  const totalChk = (t.checklist || []).length;

                  return (
                    <div
                      key={t.id}
                      className="p-5 rounded-3xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 flex flex-col justify-between space-y-4 hover:border-violet-500/40 transition-colors"
                    >
                      <div
                        onClick={() => setDetailTaskId(t.id)}
                        className="space-y-2.5 cursor-pointer group"
                        title="Click to open full task details"
                      >
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="px-2 py-0.5 rounded bg-violet-500/15 text-violet-600 dark:text-violet-300 text-[11px] font-mono font-bold">
                              {t.task_code}
                            </span>
                            {statusBadge(t.status)}
                            {priorityBadge(t.priority)}
                            {isOverdue && (
                              <span className="px-2 py-0.5 rounded bg-rose-500/15 text-rose-500 text-[10px] font-mono font-bold">
                                OVERDUE
                              </span>
                            )}
                          </div>
                          {subCount > 0 && (
                            <span className="text-[11px] font-mono text-emerald-500 font-bold">
                              {subCount} proof{subCount > 1 ? 's' : ''}
                            </span>
                          )}
                        </div>

                        <h3 className="text-base font-bold font-display leading-snug group-hover:text-violet-500 transition-colors">
                          {t.title}
                        </h3>
                        {t.description && (
                          <p className="text-xs text-slate-600 dark:text-zinc-400 line-clamp-2">{t.description}</p>
                        )}

                        <div className="flex flex-wrap gap-3 text-[11px] font-mono text-slate-500 dark:text-zinc-400 pt-1">
                          <span>
                            Assignee: <strong className="text-slate-800 dark:text-zinc-200">{employeesMap[t.assigned_to]?.full_name || 'Staff'}</strong>
                          </span>
                          {t.assigned_by && (
                            <span>By: {employeesMap[t.assigned_by]?.full_name || 'Manager'}</span>
                          )}
                          <span>
                            Reports To:{' '}
                            {employeesMap[t.assigned_to]?.manager_id
                              ? employeesMap[employeesMap[t.assigned_to].manager_id!]?.full_name || 'Manager'
                              : 'Super Admin'}
                          </span>
                          {t.project_name && <span>Project: {t.project_name}</span>}
                          {t.due_at && <span>Due: {new Date(t.due_at).toLocaleString()}</span>}
                          {totalChk > 0 && (
                            <span>
                              Checklist: {doneChk}/{totalChk}
                            </span>
                          )}
                        </div>

                        {t.status === 'revision' && submissionsByTask[t.id]?.[0]?.reviewer_comment && (
                          <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-[11px] font-mono text-amber-700 dark:text-amber-300">
                            <strong>Revision Note:</strong> {submissionsByTask[t.id][0].reviewer_comment}
                          </div>
                        )}

                        {t.require_daily_update !== false && (
                          <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/10 space-y-1.5">
                            <div className="flex items-center justify-between text-[11px] font-mono">
                              <span className="font-bold text-violet-600 dark:text-violet-300">
                                Daily Updates: {taskDailyUpdates.length} / {totalDays} {totalDays === 1 ? 'Day' : 'Days'}
                              </span>
                              <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                                {t.status === 'completed' ? 100 : t.progress_percent ?? 0}% Progress
                              </span>
                            </div>
                            <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-violet-500 to-emerald-500 transition-all"
                                style={{
                                  width: `${Math.min(100, Math.round((taskDailyUpdates.length / totalDays) * 100))}%`,
                                }}
                              />
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="pt-3 border-t border-slate-100 dark:border-white/10 flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {(t.status === 'assigned' || t.status === 'revision') &&
                            (t.assigned_to === profile.id || canManageTasks) && (
                              <button
                                onClick={() => handleStartWork(t)}
                                className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-mono font-bold flex items-center gap-1 cursor-pointer"
                              >
                                <Play className="w-3 h-3" />
                                <span>Start</span>
                              </button>
                            )}

                          {t.status !== 'completed' && t.require_daily_update !== false && (t.assigned_to === profile.id || canManageTasks) && (
                            <button
                              onClick={() => setDailyUpdateModalState({ task: t })}
                              className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
                              title="Log today's progress update"
                            >
                              <Clock className="w-3.5 h-3.5" />
                              <span>Daily Update</span>
                            </button>
                          )}

                          {t.status !== 'completed' && (t.assigned_to === profile.id || isPrivileged) && (
                            <button
                              onClick={() => setSubmitWorkTask(t)}
                              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer ${
                                t.status === 'pending_review'
                                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30'
                                  : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                              }`}
                            >
                              <Upload className="w-3.5 h-3.5" />
                              <span>{t.status === 'pending_review' ? 'Update Proof' : 'Submit Task'}</span>
                            </button>
                          )}

                          {t.status === 'completed' && canManageTasks && (
                            <button
                              onClick={() => handleReopenTask(t)}
                              className="px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
                              title="Reopen approved task"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Reopen</span>
                            </button>
                          )}

                          <button
                            onClick={() => setDetailTaskId(t.id)}
                            className="px-3 py-1.5 rounded-xl bg-violet-600/15 hover:bg-violet-600/25 text-violet-700 dark:text-violet-300 border border-violet-500/30 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>
                              {t.status === 'pending_review' && (isPrivileged || (canManageTasks && t.assigned_to !== profile.id))
                                ? 'Review'
                                : 'View Details'}
                            </span>
                          </button>
                        </div>

                        {canManageTasks && (
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => {
                                setEditingTask(t);
                                setShowAssignModal(true);
                              }}
                              className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 cursor-pointer"
                              title="Edit Task"
                            >
                              <Edit3 className="w-3.5 h-3.5 text-violet-500" />
                            </button>
                            <button
                              onClick={() => handleDeleteTask(t)}
                              className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 cursor-pointer"
                              title="Delete Task"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: PROOF VAULT */}
        {activeTab === 'vault' && (() => {
          const ongoingTasks = roleScoped.scopedTasks.filter(
            (t) => t.status === 'assigned' || t.status === 'in_progress' || t.status === 'revision'
          );
          const pendingSubs = roleScoped.scopedSubmissions.filter((s) => s.review_status === 'pending');
          const approvedSubs = roleScoped.scopedSubmissions.filter((s) => s.review_status === 'approved');
          const revisionSubs = roleScoped.scopedSubmissions.filter((s) => s.review_status === 'revision_requested');

          const showOngoing = vaultFilter === 'all' || vaultFilter === 'ongoing';
          const visibleSubs =
            vaultFilter === 'ongoing'
              ? []
              : vaultFilter === 'all'
                ? roleScoped.scopedSubmissions
                : roleScoped.scopedSubmissions.filter((s) => s.review_status === vaultFilter);

          const totalVisible = (showOngoing ? ongoingTasks.length : 0) + visibleSubs.length;

          return (
            <div className="space-y-4">
              {/* Vault Filter Bar */}
              <div className="p-3.5 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 flex items-center gap-1.5 flex-wrap">
                {(
                  [
                    { id: 'all', label: `All (${ongoingTasks.length + roleScoped.scopedSubmissions.length})` },
                    { id: 'ongoing', label: `Ongoing (${ongoingTasks.length})` },
                    { id: 'pending', label: `Pending Review (${pendingSubs.length})` },
                    { id: 'approved', label: `Approved (${approvedSubs.length})` },
                    { id: 'revision_requested', label: `Revision (${revisionSubs.length})` },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setVaultFilter(f.id)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-mono font-bold cursor-pointer border ${
                      vaultFilter === f.id
                        ? 'bg-violet-600 text-white border-violet-600'
                        : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-600 dark:text-zinc-300'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {totalVisible === 0 ? (
                <div className="p-12 text-center rounded-3xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 text-xs font-mono text-slate-500 dark:text-zinc-400">
                  No ongoing tasks or uploaded proofs match this filter.
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Ongoing Tasks & Daily Progress Proofs */}
                  {showOngoing &&
                    ongoingTasks.map((t) => {
                      const updates = dailyUpdatesByTask[t.id] || [];
                      const latestUpdate = updates[updates.length - 1];
                      const totalFiles = updates.reduce((sum, u) => sum + (u.files?.length || 0), 0);
                      const totalLinks = updates.reduce((sum, u) => sum + (u.external_links?.length || 0), 0);
                      const totalDays = Math.max(1, t.total_days || computeTaskDayCount(t.start_date, t.due_at));

                      return (
                        <div
                          key={`ongoing-${t.id}`}
                          className="p-5 rounded-3xl bg-white dark:bg-[#0c091a] border border-blue-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="space-y-1.5 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-mono font-bold text-violet-500">{t.task_code}</span>
                              <span className="font-bold text-sm">{t.title}</span>
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-blue-500/15 text-blue-500">
                                Ongoing
                              </span>
                              {t.status === 'revision' && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase bg-amber-500/15 text-amber-500">
                                  Revision
                                </span>
                              )}
                              <span className="text-[10px] font-mono font-bold text-emerald-600 dark:text-emerald-400">
                                {t.progress_percent ?? 0}%
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 dark:text-zinc-400">
                              {latestUpdate?.update_note || t.description || 'In progress — no daily update logged yet.'}
                            </p>
                            <div className="text-[11px] font-mono text-slate-500 dark:text-zinc-500">
                              Assignee: {employeesMap[t.assigned_to]?.full_name || 'Staff'} • {updates.length}/{totalDays}{' '}
                              day updates • {totalFiles} files · {totalLinks} links
                            </div>
                          </div>

                          <button
                            onClick={() => setDetailTaskId(t.id)}
                            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-mono font-bold shrink-0 cursor-pointer"
                          >
                            View Progress
                          </button>
                        </div>
                      );
                    })}

                  {/* Submitted Proofs */}
                  {visibleSubs.map((sub) => {
                    const parentTask = tasks.find((t) => t.id === sub.task_id);
                    return (
                      <div
                        key={sub.id}
                        className="p-5 rounded-3xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-mono font-bold text-violet-500">
                              {parentTask?.task_code || 'TASK'}
                            </span>
                            <span className="font-bold text-sm">{parentTask?.title || 'Task Submission'}</span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                                sub.review_status === 'approved'
                                  ? 'bg-emerald-500/15 text-emerald-500'
                                  : sub.review_status === 'revision_requested'
                                    ? 'bg-amber-500/15 text-amber-500'
                                    : 'bg-violet-500/15 text-violet-500'
                              }`}
                            >
                              {sub.review_status}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-zinc-400">{sub.submission_notes}</p>
                          <div className="text-[11px] font-mono text-slate-500 dark:text-zinc-500">
                            By {employeesMap[sub.submitted_by]?.full_name || 'Employee'} •{' '}
                            {new Date(sub.created_at).toLocaleString()} • {sub.files?.length || 0} files ·{' '}
                            {sub.external_links?.length || 0} links
                          </div>
                        </div>

                        {parentTask && (
                          <button
                            onClick={() => setDetailTaskId(parentTask.id)}
                            className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-mono font-bold shrink-0 cursor-pointer"
                          >
                            Inspect Files &amp; Review
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })()}

        {/* TAB 3.5: SALARIES & PAYSLIPS */}
        {activeTab === 'salaries' && (
          <div className="space-y-4">
            {/* Salary KPIs */}
            {isPrivileged ? (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                <div className="p-5 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10">
                  <div className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">
                    Total Payroll ({formatSalaryMonthLabel(salaryMonthFilter) || 'All'})
                  </div>
                  <div className="text-2xl sm:text-3xl font-black font-display text-violet-500 mt-1">
                    ₹{salaryStats.monthTotal.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="p-5 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10">
                  <div className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">Paid Out</div>
                  <div className="text-2xl sm:text-3xl font-black font-display text-emerald-500 mt-1">
                    ₹{salaryStats.monthPaid.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="p-5 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10">
                  <div className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">Pending Payouts</div>
                  <div className="text-2xl sm:text-3xl font-black font-display text-amber-500 mt-1">
                    ₹{salaryStats.monthPending.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="p-5 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10">
                  <div className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">Payslips Generated</div>
                  <div className="text-2xl sm:text-3xl font-black font-display text-blue-500 mt-1">
                    {filteredSalaries.length}
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10">
                  <div className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">Configured Base Salary</div>
                  <div className="text-2xl font-black font-display text-violet-500 mt-1">
                    ₹{Number(salaryStats.myComp?.base_monthly_salary || 0).toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="p-5 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10">
                  <div className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">Total Credited</div>
                  <div className="text-2xl font-black font-display text-emerald-500 mt-1">
                    ₹{salaryStats.myYtdPaid.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="p-5 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10">
                  <div className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">Payout Account / UPI</div>
                  <div className="text-sm font-mono font-bold mt-2 truncate">
                    {salaryStats.myComp?.upi_id || salaryStats.myComp?.account_masked || 'Contact HR to set'}
                  </div>
                </div>
              </div>
            )}

            {/* Payroll Toolbar */}
            <div className="p-4 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5 flex-1">
                <input
                  type="month"
                  value={salaryMonthFilter}
                  onChange={(e) => setSalaryMonthFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono"
                />
                <button
                  type="button"
                  onClick={() => setSalaryMonthFilter('')}
                  className={`px-3 py-2 rounded-xl text-xs font-mono font-bold border cursor-pointer ${
                    salaryMonthFilter === ''
                      ? 'bg-violet-600 text-white border-violet-600'
                      : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10'
                  }`}
                >
                  All Months
                </button>
                <select
                  value={salaryStatusFilter}
                  onChange={(e) => setSalaryStatusFilter(e.target.value as any)}
                  className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-xs font-mono"
                >
                  <option value="all">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="processing">Processing</option>
                  <option value="paid">Paid ✓</option>
                </select>
                {isPrivileged && (
                  <div className="relative min-w-[180px] flex-1">
                    <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={salarySearch}
                      onChange={(e) => setSalarySearch(e.target.value)}
                      placeholder="Search employee or payslip..."
                      className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono"
                    />
                  </div>
                )}
              </div>

              {isPrivileged && (
                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => {
                      setSalaryProfileEmpId(employees[0]?.id || null);
                      setShowSalaryProfileModal(true);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 border border-slate-200 dark:border-white/10 text-xs font-mono font-bold cursor-pointer"
                  >
                    Set Base Salaries
                  </button>
                  <button
                    type="button"
                    onClick={handleGenerateMonthlyPayroll}
                    className="px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-mono font-bold cursor-pointer"
                  >
                    Generate Month Payroll
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSalary(null);
                      setShowSalaryModal(true);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Issue Payslip</span>
                  </button>
                </div>
              )}
            </div>

            {/* Salary Ledger Table (Monthly Payslips) */}
            {filteredSalaries.length === 0 ? (
              <div className="p-12 text-center rounded-3xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 text-xs font-mono text-slate-500 dark:text-zinc-400">
                No monthly payslips generated for this filter yet.{' '}
                {isPrivileged ? 'Click "Generate Month Payroll" or "Issue Payslip" above to create monthly payslips from the configured base salaries below.' : ''}
              </div>
            ) : (
              <div className="rounded-3xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-mono">
                    <thead className="bg-slate-50 dark:bg-white/[0.03] border-b border-slate-200 dark:border-white/10">
                      <tr>
                        <th className="p-4 whitespace-nowrap">Payslip #</th>
                        <th className="p-4 whitespace-nowrap">Employee</th>
                        <th className="p-4 whitespace-nowrap">Month</th>
                        <th className="p-4 text-center whitespace-nowrap">Attendance</th>
                        <th className="p-4 text-right whitespace-nowrap">Gross</th>
                        <th className="p-4 text-right whitespace-nowrap">Deductions</th>
                        <th className="p-4 text-right whitespace-nowrap">Net Payable</th>
                        <th className="p-4 text-center whitespace-nowrap">Status</th>
                        <th className="p-4 text-right whitespace-nowrap">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                      {filteredSalaries.map((sal) => {
                        const emp = employeesMap[sal.employee_id];
                        return (
                          <tr key={sal.id} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02] align-middle">
                            <td className="p-4 font-bold text-violet-500 whitespace-nowrap">{sal.payslip_number}</td>
                            <td className="p-4">
                              <div className="font-bold text-slate-900 dark:text-white">{emp?.full_name || 'Staff'}</div>
                              <div className="text-[10px] text-slate-500 dark:text-zinc-400">
                                {emp?.employee_code} • {sal.payment_mode}
                              </div>
                            </td>
                            <td className="p-4 whitespace-nowrap">{formatSalaryMonthLabel(sal.salary_month)}</td>
                            <td className="p-4 text-center whitespace-nowrap tabular-nums">
                              {sal.present_days}/{sal.working_days} Days
                            </td>
                            <td className="p-4 text-right whitespace-nowrap tabular-nums">₹{Number(sal.gross_salary).toLocaleString('en-IN')}</td>
                            <td className="p-4 text-right whitespace-nowrap tabular-nums text-rose-500">
                              - ₹{Number(sal.deductions).toLocaleString('en-IN')}
                            </td>
                            <td className="p-4 text-right whitespace-nowrap tabular-nums font-black text-emerald-600 dark:text-emerald-400">
                              ₹{Number(sal.net_salary).toLocaleString('en-IN')}
                            </td>
                            <td className="p-4 text-center whitespace-nowrap">
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
                                  sal.payment_status === 'paid'
                                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30'
                                    : sal.payment_status === 'processing'
                                      ? 'bg-blue-500/15 text-blue-600 dark:text-blue-300 border-blue-500/30'
                                      : 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30'
                                }`}
                              >
                                {sal.payment_status === 'paid' ? 'Paid ✓' : sal.payment_status}
                              </span>
                            </td>
                            <td className="p-4 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                {isPrivileged && sal.payment_status !== 'paid' && (
                                  <button
                                    onClick={() => handleMarkSalaryPaid(sal)}
                                    className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                                    title="Mark salary as paid"
                                  >
                                    <CheckCircle className="w-3 h-3" />
                                    <span>Mark Paid</span>
                                  </button>
                                )}
                                <button
                                  onClick={() => setActivePayslip(sal)}
                                  className="px-2.5 py-1.5 rounded-lg bg-violet-600/15 hover:bg-violet-600/25 text-violet-600 dark:text-violet-300 border border-violet-500/30 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                                  title="Preview & Print Payslip"
                                >
                                  <Printer className="w-3 h-3" />
                                  <span>Payslip</span>
                                </button>
                                {isPrivileged && (
                                  <>
                                    <button
                                      onClick={() => {
                                        setEditingSalary(sal);
                                        setShowSalaryModal(true);
                                      }}
                                      className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 cursor-pointer"
                                      title="Edit Payslip"
                                    >
                                      <Edit3 className="w-3.5 h-3.5 text-violet-500" />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteSalary(sal)}
                                      className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 cursor-pointer"
                                      title="Delete Payslip"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Configured Staff Base Salaries Registry (hr_compensation logs) */}
            {isPrivileged && (
              <div className="rounded-3xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 overflow-hidden">
                <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-white/10 flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <h3 className="text-sm font-bold font-display">
                      Configured Staff Base Salaries ({compensations.length})
                    </h3>
                    <p className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">
                      Saved compensation profiles used when generating monthly payroll
                    </p>
                  </div>
                </div>

                {compensations.length === 0 ? (
                  <div className="p-8 text-center text-xs font-mono text-slate-500 dark:text-zinc-400">
                    No base salaries configured yet. Click <strong>Set Base Salaries</strong> above to configure an employee&apos;s salary.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs font-mono">
                      <thead className="bg-slate-50 dark:bg-white/[0.03] border-b border-slate-200 dark:border-white/10">
                        <tr>
                          <th className="p-4 whitespace-nowrap">Employee</th>
                          <th className="p-4 text-right whitespace-nowrap">Base Salary</th>
                          <th className="p-4 text-right whitespace-nowrap">Default HRA</th>
                          <th className="p-4 text-right whitespace-nowrap">Monthly Total</th>
                          <th className="p-4 whitespace-nowrap">UPI / Bank</th>
                          <th className="p-4 whitespace-nowrap">Updated</th>
                          <th className="p-4 text-right whitespace-nowrap">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                        {compensations.map((comp) => {
                          const emp = employeesMap[comp.employee_id];
                          const monthlyTotal = Number(comp.base_monthly_salary || 0) + Number(comp.hra_allowance || 0);
                          return (
                            <tr key={comp.id} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02] align-middle">
                              <td className="p-4">
                                <div className="font-bold text-slate-900 dark:text-white">{emp?.full_name || 'Staff'}</div>
                                <div className="text-[10px] text-slate-500 dark:text-zinc-400">
                                  {emp?.employee_code} • {emp?.designation}
                                </div>
                              </td>
                              <td className="p-4 text-right whitespace-nowrap tabular-nums font-bold">₹{Number(comp.base_monthly_salary).toLocaleString('en-IN')}</td>
                              <td className="p-4 text-right whitespace-nowrap tabular-nums">₹{Number(comp.hra_allowance).toLocaleString('en-IN')}</td>
                              <td className="p-4 text-right whitespace-nowrap tabular-nums font-black text-violet-600 dark:text-violet-400">
                                ₹{monthlyTotal.toLocaleString('en-IN')}
                              </td>
                              <td className="p-4 whitespace-nowrap text-slate-600 dark:text-zinc-300">
                                {comp.upi_id || comp.account_masked || comp.bank_name || '—'}
                              </td>
                              <td className="p-4 whitespace-nowrap text-slate-500 dark:text-zinc-400 tabular-nums">
                                {new Date(comp.updated_at).toLocaleDateString('en-IN')}
                              </td>
                              <td className="p-4 text-right whitespace-nowrap">
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    onClick={() => {
                                      setSalaryProfileEmpId(comp.employee_id);
                                      setShowSalaryProfileModal(true);
                                    }}
                                    className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                                  >
                                    <Edit3 className="w-3 h-3 text-violet-500" />
                                    <span>Edit Base</span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: TEAM DIRECTORY & REPORTING HIERARCHY */}
        {activeTab === 'team' && (
          <div className="space-y-4">
            {/* Org Reporting Tree ("Who Reports to Who") */}
            <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-violet-500/15 text-violet-500">
                    <Shield className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold font-display">Reporting Hierarchy (Super Admin → Managers → Staff)</h3>
                    <p className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">
                      Super Admin oversees all activity; Managers watch &amp; review their direct reports&apos; tasks; Employees/Interns execute &amp; submit proofs
                    </p>
                  </div>
                </div>
              </div>

              {(() => {
                const superAdmins = employees.filter((e) => e.is_founder || e.role === 'founder' || e.role === 'hr');
                const managersList = employees.filter((e) => !e.is_founder && e.role === 'manager');
                const managerIds = new Set(managersList.map((m) => m.id));
                const directToAdminStaff = employees.filter(
                  (e) =>
                    !e.is_founder &&
                    !['founder', 'hr', 'manager'].includes(e.role) &&
                    (!e.manager_id || !managerIds.has(e.manager_id))
                );

                return (
                  <div className="space-y-4">
                    {/* Tier 1: Super Admin */}
                    <div className="p-4 rounded-2xl bg-violet-500/[0.06] border border-violet-500/25 space-y-2.5">
                      <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">
                        Tier 1 • Super Admin (All Tasks, Proofs &amp; Org Oversight)
                      </div>
                      <div className="flex flex-wrap gap-2.5">
                        {superAdmins.map((sa) => (
                          <div
                            key={sa.id}
                            className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#0c091a] border border-violet-500/30 flex items-center gap-2.5 text-xs"
                          >
                            <span className="font-bold">{sa.full_name}</span>
                            <span className="px-2 py-0.5 rounded bg-violet-500/15 text-violet-600 dark:text-violet-300 text-[10px] font-mono font-bold uppercase">
                              {HR_ROLE_LABELS[sa.role]}
                            </span>
                            <span className="text-[10px] font-mono text-slate-500">{sa.employee_code}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Tier 2 & 3: Managers + Their Reporting Employees/Interns */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {managersList.map((mgr) => {
                        const reports = employees.filter((e) => e.manager_id === mgr.id);
                        const mgrOpen = tasks.filter(
                          (t) => (t.assigned_to === mgr.id || reports.some((r) => r.id === t.assigned_to)) && t.status !== 'completed'
                        ).length;
                        const mgrReview = tasks.filter(
                          (t) => reports.some((r) => r.id === t.assigned_to) && t.status === 'pending_review'
                        ).length;

                        return (
                          <div
                            key={mgr.id}
                            className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 space-y-3"
                          >
                            <div className="flex items-start justify-between gap-2 flex-wrap">
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="px-2 py-0.5 rounded bg-blue-500/15 text-blue-600 dark:text-blue-300 text-[10px] font-mono font-bold uppercase">
                                    Manager
                                  </span>
                                  <span className="text-sm font-bold">{mgr.full_name}</span>
                                </div>
                                <div className="text-[11px] font-mono text-slate-500 dark:text-zinc-400 mt-0.5">
                                  Reports to:{' '}
                                  <strong>
                                    {mgr.manager_id ? employeesMap[mgr.manager_id]?.full_name || 'Super Admin' : 'Super Admin / Founder'}
                                  </strong>{' '}
                                  • Team Active: {mgrOpen} · Pending Review: {mgrReview}
                                </div>
                              </div>
                              {isPrivileged && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingTask(null);
                                    setAssignDefaultEmpId(mgr.id);
                                    setShowAssignModal(true);
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-violet-600/15 text-violet-600 dark:text-violet-300 text-[11px] font-mono font-bold cursor-pointer"
                                >
                                  + Assign Manager
                                </button>
                              )}
                            </div>

                            {reports.length === 0 ? (
                              <div className="text-[11px] font-mono text-slate-400 italic">
                                No direct reports assigned under {mgr.full_name} yet.
                              </div>
                            ) : (
                              <div className="pl-3 border-l-2 border-violet-500/30 space-y-2">
                                {reports.map((rep) => {
                                  const repActive = tasks.filter((t) => t.assigned_to === rep.id && t.status !== 'completed').length;
                                  const repReview = tasks.filter((t) => t.assigned_to === rep.id && t.status === 'pending_review').length;
                                  return (
                                    <div
                                      key={rep.id}
                                      className="p-2.5 rounded-xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 flex items-center justify-between gap-2 flex-wrap text-xs"
                                    >
                                      <div>
                                        <span className="font-bold">{rep.full_name}</span>{' '}
                                        <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/10 text-[10px] font-mono uppercase">
                                          {rep.role}
                                        </span>
                                        <span className="text-[11px] font-mono text-slate-500 dark:text-zinc-400 ml-2">
                                          {repActive} active · {repReview} review
                                        </span>
                                      </div>
                                      {(isPrivileged || profile.id === mgr.id) && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setEditingTask(null);
                                            setAssignDefaultEmpId(rep.id);
                                            setShowAssignModal(true);
                                          }}
                                          className="px-2 py-1 rounded-lg bg-emerald-600/15 text-emerald-600 dark:text-emerald-300 text-[10px] font-mono font-bold cursor-pointer"
                                        >
                                          + Assign
                                        </button>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })}

                      {directToAdminStaff.length > 0 && (
                        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 space-y-2.5">
                          <div className="text-xs font-bold">
                            Reporting Directly to Super Admin ({directToAdminStaff.length})
                          </div>
                          <div className="pl-3 border-l-2 border-emerald-500/30 space-y-2">
                            {directToAdminStaff.map((rep) => {
                              const repActive = tasks.filter((t) => t.assigned_to === rep.id && t.status !== 'completed').length;
                              return (
                                <div
                                  key={rep.id}
                                  className="p-2.5 rounded-xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 flex items-center justify-between gap-2 flex-wrap text-xs"
                                >
                                  <div>
                                    <span className="font-bold">{rep.full_name}</span>{' '}
                                    <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/10 text-[10px] font-mono uppercase">
                                      {rep.role}
                                    </span>
                                    <span className="text-[11px] font-mono text-slate-500 dark:text-zinc-400 ml-2">
                                      {repActive} active task(s)
                                    </span>
                                  </div>
                                  {isPrivileged && (
                                    <div className="flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingTask(null);
                                          setAssignDefaultEmpId(rep.id);
                                          setShowAssignModal(true);
                                        }}
                                        className="px-2 py-1 rounded-lg bg-emerald-600/15 text-emerald-600 dark:text-emerald-300 text-[10px] font-mono font-bold cursor-pointer"
                                      >
                                        + Assign
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingEmployee(rep);
                                          setShowEmployeeModal(true);
                                        }}
                                        className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-white/5 text-[10px] font-mono font-bold cursor-pointer"
                                      >
                                        Set Manager
                                      </button>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {employees.map((emp) => {
                const empReports = employees.filter((e) => e.manager_id === emp.id);
                const empActiveTasks = tasks.filter((t) => t.assigned_to === emp.id && t.status !== 'completed').length;
                const empDoneTasks = tasks.filter((t) => t.assigned_to === emp.id && t.status === 'completed').length;
                const canAssignThisPerson = isPrivileged || (profile.role === 'manager' && (emp.manager_id === profile.id || emp.id === profile.id));
                return (
                <div
                  key={emp.id}
                  className="p-5 rounded-3xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono font-bold text-violet-500">{emp.employee_code}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-mono uppercase font-bold ${
                            emp.status === 'active'
                              ? 'bg-emerald-500/15 text-emerald-500'
                              : 'bg-rose-500/15 text-rose-500'
                          }`}
                        >
                          {emp.status}
                        </span>
                      </div>
                      <h3 className="text-base font-bold font-display mt-1">{emp.full_name}</h3>
                      <p className="text-xs font-mono text-slate-500 dark:text-zinc-400">
                        {emp.designation} • {emp.department}
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-300 text-[10px] font-mono font-bold uppercase">
                      {emp.is_founder || emp.role === 'founder' ? 'Super Admin' : emp.role}
                    </span>
                  </div>

                  <div className="text-xs font-mono space-y-1 text-slate-600 dark:text-zinc-400">
                    <div className="truncate">Email: {emp.email}</div>
                    {emp.phone && <div>Phone: {emp.phone}</div>}
                    <div>
                      Reports To:{' '}
                      <strong className="text-slate-800 dark:text-zinc-200">
                        {emp.is_founder || emp.role === 'founder'
                          ? 'Top-Level Super Admin'
                          : emp.manager_id
                            ? employeesMap[emp.manager_id]?.full_name || 'Assigned Manager'
                            : 'Super Admin / Founder'}
                      </strong>
                    </div>
                    {empReports.length > 0 && (
                      <div className="text-violet-600 dark:text-violet-300">
                        Manages ({empReports.length}): {empReports.map((r) => r.full_name).join(', ')}
                      </div>
                    )}
                    <div>
                      Tasks: {empActiveTasks} active · {empDoneTasks} completed
                    </div>
                    {compensationsMap[emp.id] && (
                      <div className="text-emerald-600 dark:text-emerald-400 font-bold">
                        Base Salary: ₹{Number(compensationsMap[emp.id].base_monthly_salary).toLocaleString('en-IN')} / mo
                      </div>
                    )}
                  </div>

                  {(isPrivileged || canAssignThisPerson) && (
                    <div className="pt-3 border-t border-slate-100 dark:border-white/10 flex items-center gap-2 flex-wrap">
                      {canAssignThisPerson && emp.status === 'active' && (
                        <button
                          onClick={() => {
                            setEditingTask(null);
                            setAssignDefaultEmpId(emp.id);
                            setShowAssignModal(true);
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-violet-600/15 text-violet-600 dark:text-violet-300 text-xs font-mono font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Assign Task</span>
                        </button>
                      )}
                      {isPrivileged && (
                        <>
                          <button
                            onClick={() => {
                              setEditingEmployee(emp);
                              setShowEmployeeModal(true);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/5 text-xs font-mono font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Edit3 className="w-3 h-3 text-violet-500" />
                            <span>Edit</span>
                          </button>
                          <button
                            onClick={() => {
                              setSalaryProfileEmpId(emp.id);
                              setShowSalaryProfileModal(true);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 text-xs font-mono font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Wallet className="w-3 h-3" />
                            <span>Salary</span>
                          </button>
                          <button
                            onClick={() => handleResetStaffPassword(emp)}
                            className="px-2.5 py-1.5 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-300 text-xs font-mono font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <KeyRound className="w-3 h-3" />
                            <span>Reset Password</span>
                          </button>
                          {!emp.is_founder && (
                            <button
                              onClick={() => handleToggleEmployeeStatus(emp)}
                              className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1 cursor-pointer ${
                                emp.status === 'active'
                                  ? 'bg-rose-500/10 text-rose-500'
                                  : 'bg-emerald-500/10 text-emerald-500'
                              }`}
                            >
                              {emp.status === 'active' ? <UserX className="w-3 h-3" /> : <UserCheck className="w-3 h-3" />}
                              <span>{emp.status === 'active' ? 'Deactivate' : 'Activate'}</span>
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 5: ATTENDANCE & EOD */}
        {activeTab === 'attendance' && (
          <HrAttendanceBoard
            profile={profile}
            employees={employees}
            directReportIds={roleScoped.directReportIds}
            attendance={roleScoped.scopedAttendance}
            leaves={roleScoped.scopedLeaves}
            isPrivileged={isPrivileged}
            canManageTasks={canManageTasks}
            todayKey={todayStr}
            selectedDate={selectedAttendanceDate}
            nowMs={nowMs}
            onDateChange={handleAttendanceDateChange}
            onUpdateAttendanceTime={handleUpdateAttendanceTime}
            onQuickCloseSession={handleQuickCloseSession}
          />
        )}

        {/* TAB 5.5: DEDICATED LIVE ACTIVITY WATCHTOWER */}
        {activeTab === 'activity' && canManageTasks && (
          <HrActivityWatchtower
            isPrivileged={isPrivileged}
            items={activityFeed}
            employees={
              isPrivileged
                ? employees
                : employees.filter((e) => e.id === profile.id || roleScoped.directReportIds.has(e.id))
            }
            todayKey={todayStr}
            onOpenTask={(taskId) => setDetailTaskId(taskId)}
          />
        )}

        {/* TAB 6: LEAVES */}
        {activeTab === 'leaves' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                onClick={() => setShowLeaveModal(true)}
                className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Apply for Leave</span>
              </button>
            </div>

            {roleScoped.scopedLeaves.length === 0 ? (
              <div className="p-10 text-center rounded-3xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 text-xs font-mono text-slate-500">
                No leave requests submitted yet.
              </div>
            ) : (
              <div className="space-y-3">
                {roleScoped.scopedLeaves.map((lv) => (
                  <div
                    key={lv.id}
                    className="p-5 rounded-3xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm">{employeesMap[lv.employee_id]?.full_name || 'Staff'}</span>
                        <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-white/10 text-[10px] font-mono uppercase">
                          {lv.leave_type}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                            lv.status === 'approved'
                              ? 'bg-emerald-500/15 text-emerald-500'
                              : lv.status === 'rejected'
                                ? 'bg-rose-500/15 text-rose-500'
                                : 'bg-amber-500/15 text-amber-500'
                          }`}
                        >
                          {lv.status}
                        </span>
                      </div>
                      <div className="text-xs font-mono text-slate-500 dark:text-zinc-400">
                        {lv.start_date} to {lv.end_date}
                      </div>
                      <p className="text-xs text-slate-700 dark:text-zinc-300">{lv.reason}</p>
                    </div>

                    {canManageTasks && lv.status === 'pending' && (
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => handleLeaveDecision(lv, 'approved')}
                          className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold cursor-pointer"
                        >
                          Approve ✓
                        </button>
                        <button
                          onClick={() => handleLeaveDecision(lv, 'rejected')}
                          className="px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-500 text-xs font-mono font-bold cursor-pointer"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Modals & Drawers */}
      <AssignTaskModal
        isOpen={showAssignModal}
        onClose={() => {
          setShowAssignModal(false);
          setEditingTask(null);
          setAssignDefaultEmpId(undefined);
        }}
        employees={assignableEmployees}
        projectOptions={projectOptions}
        editingTask={editingTask}
        defaultAssignedTo={assignDefaultEmpId}
        onSave={handleSaveTask}
      />

      <SubmitWorkModal
        task={submitWorkTask}
        onClose={() => setSubmitWorkTask(null)}
        onSubmitWork={handleSubmitFinishedWork}
      />

      <DailyUpdateModal
        task={dailyUpdateModalState?.task || null}
        existingUpdates={
          dailyUpdateModalState?.task ? dailyUpdatesByTask[dailyUpdateModalState.task.id] || [] : []
        }
        initialDayNumber={dailyUpdateModalState?.dayNumber}
        onClose={() => setDailyUpdateModalState(null)}
        onSaveDailyUpdate={handleSaveDailyUpdate}
      />

      <TaskDetailDrawer
        task={detailTask}
        submissions={detailTask ? submissionsByTask[detailTask.id] || [] : []}
        dailyUpdates={detailTask ? dailyUpdatesByTask[detailTask.id] || [] : []}
        employeesMap={employeesMap}
        canManage={canManageTasks}
        isSuperAdmin={isPrivileged}
        currentEmployeeId={profile.id}
        onClose={() => setDetailTaskId(null)}
        onReviewSubmission={handleReviewSubmission}
        onReopenTask={handleReopenTask}
        onOpenSubmitWork={(t) => setSubmitWorkTask(t)}
        onOpenDailyUpdate={(t, dayNumber) => setDailyUpdateModalState({ task: t, dayNumber })}
        onToggleChecklist={handleToggleChecklist}
      />

      <AddEmployeeModal
        isOpen={showEmployeeModal}
        onClose={() => {
          setShowEmployeeModal(false);
          setEditingEmployee(null);
        }}
        managers={employees.filter((e) => ['founder', 'hr', 'manager'].includes(e.role) && e.status === 'active')}
        editingEmployee={editingEmployee}
        onSave={handleSaveEmployee}
      />

      <ApplyLeaveModal
        isOpen={showLeaveModal}
        onClose={() => setShowLeaveModal(false)}
        onSubmit={handleApplyLeave}
      />

      <SalaryProfileModal
        isOpen={showSalaryProfileModal}
        onClose={() => {
          setShowSalaryProfileModal(false);
          setSalaryProfileEmpId(null);
        }}
        employees={employees}
        compensationsMap={compensationsMap}
        initialEmployeeId={salaryProfileEmpId || undefined}
        onSave={handleSaveCompensation}
      />

      <CreateEditSalaryModal
        isOpen={showSalaryModal}
        onClose={() => {
          setShowSalaryModal(false);
          setEditingSalary(null);
        }}
        employees={employees}
        compensationsMap={compensationsMap}
        attendance={attendance}
        defaultMonth={salaryMonthFilter || new Date().toISOString().slice(0, 7)}
        editingSalary={editingSalary}
        onSave={handleSaveSalary}
      />

      <PrintablePayslipModal
        salary={activePayslip}
        employee={activePayslip ? employeesMap[activePayslip.employee_id] : undefined}
        compensation={activePayslip ? compensationsMap[activePayslip.employee_id] : undefined}
        isPrivileged={isPrivileged}
        sendingMail={!!activePayslip && sendingSalaryMailId === activePayslip.id}
        onClose={() => setActivePayslip(null)}
        onEdit={(sal) => {
          setEditingSalary(sal);
          setShowSalaryModal(true);
        }}
        onMarkPaid={handleMarkSalaryPaid}
        onEmailPayslip={handleEmailPayslip}
      />

      <MarkSalaryPaidModal
        salary={payingSalary}
        employee={payingSalary ? employeesMap[payingSalary.employee_id] : undefined}
        compensation={payingSalary ? compensationsMap[payingSalary.employee_id] : undefined}
        onClose={() => setPayingSalary(null)}
        onConfirmPaid={handleConfirmMarkSalaryPaid}
      />
      {(savingAttendance || sendingSalaryMailId) && (
        <PyrowLoader
          overlay
          size="xl"
          label={savingAttendance ? 'Saving Attendance & EOD...' : 'Sending Payslip Email...'}
        />
      )}
    </div>
  );
};
