import { supabase } from './supabase';
import { buildPyrowEmailHtml, sendHostingerEmail } from './hostingerMail';

export type HrRole = 'founder' | 'hr' | 'manager' | 'employee' | 'intern';
export type HrTaskStatus = 'assigned' | 'in_progress' | 'pending_review' | 'revision' | 'completed';
export type HrPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface HrEmployee {
  id: string;
  auth_user_id: string | null;
  employee_code: string;
  full_name: string;
  email: string;
  phone?: string | null;
  role: HrRole;
  department: string;
  designation: string;
  manager_id?: string | null;
  is_founder: boolean;
  joining_date: string;
  status: 'active' | 'inactive';
  created_at: string;
}

export interface HrChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface HrTask {
  id: string;
  task_code: string;
  title: string;
  description?: string | null;
  checklist: HrChecklistItem[];
  project_name?: string | null;
  client_project_id?: string | null;
  department: string;
  priority: HrPriority;
  required_proof_type: string;
  reference_links: string[];
  assigned_by?: string | null;
  assigned_to: string;
  status: HrTaskStatus;
  start_date?: string | null;
  require_daily_update?: boolean;
  total_days?: number;
  progress_percent?: number;
  due_at?: string | null;
  started_at?: string | null;
  submitted_at?: string | null;
  completed_at?: string | null;
  created_at: string;
  updated_at: string;
}

export interface HrSubmissionFile {
  name: string;
  path: string;
  size: number;
  type: string;
}

export interface HrTaskSubmission {
  id: string;
  task_id: string;
  submitted_by: string;
  submission_notes?: string | null;
  external_links: string[];
  files: HrSubmissionFile[];
  hours_spent?: number | null;
  review_status: 'pending' | 'approved' | 'revision_requested';
  reviewed_by?: string | null;
  reviewer_comment?: string | null;
  reviewed_at?: string | null;
  created_at: string;
}

export interface HrTaskDailyUpdate {
  id: string;
  task_id: string;
  employee_id: string;
  day_number: number;
  update_date: string;
  update_note: string;
  blockers?: string | null;
  progress_percent: number;
  hours_spent?: number | null;
  files: HrSubmissionFile[];
  external_links: string[];
  created_at: string;
}

export interface HrAttendance {
  id: string;
  employee_id: string;
  work_date: string;
  check_in_at: string;
  check_out_at?: string | null;
  work_mode: 'office' | 'wfh' | 'field';
  eod_summary?: string | null;
  created_at: string;
}

/**
 * Formats a Date into a local YYYY-MM-DD key (avoids UTC drift in IST).
 */
export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Shifts a YYYY-MM-DD date key by a signed number of days.
 */
export function shiftDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + deltaDays);
  return getLocalDateKey(dt);
}

export type HrAttendanceState = 'active' | 'stale_open' | 'completed';

/**
 * Classifies an attendance record relative to today's local date key.
 */
export function getAttendanceState(record: HrAttendance, todayKey: string): HrAttendanceState {
  if (record.check_out_at) return 'completed';
  if (record.work_date < todayKey) return 'stale_open';
  return 'active';
}

/**
 * Computes duration in whole minutes between check-in and check-out (or nowMs if active).
 */
export function getAttendanceDurationMinutes(record: HrAttendance, nowMs: number = Date.now()): number {
  const startMs = new Date(record.check_in_at).getTime();
  if (Number.isNaN(startMs)) return 0;
  const endMs = record.check_out_at ? new Date(record.check_out_at).getTime() : nowMs;
  if (Number.isNaN(endMs) || endMs <= startMs) return 0;
  return Math.floor((endMs - startMs) / 60000);
}

/**
 * Formats a duration in minutes into a compact human label (e.g., "6h 40m", "45m").
 */
export function formatDuration(totalMinutes: number): string {
  const safe = Math.max(0, Math.floor(totalMinutes));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

/**
 * Formats an ISO timestamp into a compact local clock time (e.g., "09:42 AM").
 */
export function formatClockTime(iso?: string | null): string {
  if (!iso) return '—';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '—';
  return dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
}

/**
 * Converts a Date or ISO timestamp into an <input type="datetime-local"> string.
 */
export function toDateTimeLocalValue(iso?: string | null): string {
  if (!iso) return '';
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return '';
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  const hh = String(dt.getHours()).padStart(2, '0');
  const mm = String(dt.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${d}T${hh}:${mm}`;
}

/**
 * Exports a single day's attendance rows as a downloadable CSV file.
 */
export function exportDayAttendanceCsv(
  rows: Array<{
    employee: HrEmployee;
    attendance?: HrAttendance;
    statusLabel: string;
    durationMinutes: number;
  }>,
  dateKey: string
): void {
  const esc = (val: string | number | null | undefined) => {
    const s = String(val ?? '');
    if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  };
  const header = [
    'Date',
    'Employee Code',
    'Name',
    'Role',
    'Department',
    'Status',
    'Mode',
    'Login Time',
    'Logout Time',
    'Hours Worked',
    'Minutes',
    'EOD Summary',
  ];
  const lines = [header.join(',')];
  rows.forEach(({ employee, attendance, statusLabel, durationMinutes }) => {
    lines.push(
      [
        dateKey,
        employee.employee_code,
        employee.full_name,
        HR_ROLE_LABELS[employee.role] || employee.role,
        employee.department,
        statusLabel,
        attendance ? attendance.work_mode.toUpperCase() : '',
        attendance ? formatClockTime(attendance.check_in_at) : '',
        attendance?.check_out_at ? formatClockTime(attendance.check_out_at) : '',
        attendance ? formatDuration(durationMinutes) : '',
        attendance ? durationMinutes : 0,
        attendance?.eod_summary || '',
      ]
        .map(esc)
        .join(',')
    );
  });

  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `pyrow-attendance-${dateKey}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export type HrSalaryPaymentStatus = 'pending' | 'processing' | 'paid';

export interface HrCompensation {
  id: string;
  employee_id: string;
  base_monthly_salary: number;
  hra_allowance: number;
  bank_name?: string | null;
  account_masked?: string | null;
  upi_id?: string | null;
  pan_masked?: string | null;
  updated_at: string;
}

export interface HrSalaryRecord {
  id: string;
  payslip_number: string;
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
  transaction_ref?: string | null;
  paid_at?: string | null;
  notes?: string | null;
  created_by?: string | null;
  created_at: string;
}

export const HR_PAYMENT_MODES = [
  'Bank Transfer / NEFT',
  'UPI',
  'IMPS',
  'Cheque',
  'Cash',
];

/**
 * Computes gross and net salary safely from earnings and deductions.
 */
export function computeSalaryTotals(params: {
  basic: number;
  hra: number;
  bonus: number;
  deductions: number;
}) {
  const gross = Math.max(0, Number(params.basic || 0) + Number(params.hra || 0) + Number(params.bonus || 0));
  const net = Math.max(0, gross - Math.max(0, Number(params.deductions || 0)));
  return { gross, net };
}

/**
 * Formats YYYY-MM string into human-readable month label (e.g., "December 2026").
 */
export function formatSalaryMonthLabel(ym: string): string {
  if (!ym || !/^\d{4}-\d{2}$/.test(ym)) return ym;
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleString('en-IN', { month: 'long', year: 'numeric' });
}

export interface HrLeave {
  id: string;
  employee_id: string;
  leave_type: 'casual' | 'sick' | 'earned' | 'unpaid';
  start_date: string;
  end_date: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewed_by?: string | null;
  reviewer_note?: string | null;
  created_at: string;
}

export const HR_DEPARTMENTS = [
  'Executive & Engineering',
  'Engineering',
  'UI/UX & Graphic Design',
  'Digital Marketing',
  'Sales & Operations',
  'HR & Administration',
];

export const HR_PROOF_TYPES = [
  'Any Proof (File or Link)',
  'Design / Screenshot Image',
  'GitHub PR / Live URL',
  'PDF / Document / ZIP',
  'Video / Screen Recording',
];

export const HR_ROLE_LABELS: Record<HrRole, string> = {
  founder: 'Founder & CEO',
  hr: 'HR Admin',
  manager: 'Manager',
  employee: 'Employee',
  intern: 'Intern',
};

/**
 * Calculates total task duration in days (1..90) between start_date and due_at.
 */
export function computeTaskDayCount(startDate?: string | null, dueAt?: string | null): number {
  if (!dueAt) return 1;
  const start = startDate ? new Date(`${startDate.slice(0, 10)}T00:00:00`) : new Date();
  const due = new Date(`${dueAt.slice(0, 10)}T00:00:00`);
  const diffDays = Math.round((due.getTime() - start.getTime()) / 86400000);
  if (Number.isNaN(diffDays)) return 1;
  return Math.max(1, Math.min(90, diffDays === 0 ? 1 : diffDays));
}

/**
 * Computes which day number (1..totalDays) corresponds to today for a task.
 */
export function getCurrentTaskDayNumber(startDate?: string | null, totalDays = 1): number {
  if (!startDate) return 1;
  const start = new Date(`${startDate.slice(0, 10)}T00:00:00`);
  const today = new Date(`${new Date().toISOString().slice(0, 10)}T00:00:00`);
  const diff = Math.floor((today.getTime() - start.getTime()) / 86400000) + 1;
  return Math.max(1, Math.min(totalDays, diff));
}

/**
 * Fetches the active HR employee profile linked to the signed-in Supabase user.
 */
export async function fetchCurrentHrProfile(authUserId: string, email?: string): Promise<HrEmployee | null> {
  const { data: byUid } = await supabase
    .from('hr_employees')
    .select('*')
    .eq('auth_user_id', authUserId)
    .maybeSingle();

  if (byUid) return byUid as HrEmployee;

  if (email) {
    const { data: byEmail } = await supabase
      .from('hr_employees')
      .select('*')
      .ilike('email', email.trim())
      .maybeSingle();
    if (byEmail) return byEmail as HrEmployee;
  }

  return null;
}

function isDeadRefreshTokenError(msg?: string): boolean {
  if (!msg) return false;
  return /refresh token not found|invalid refresh token|session_not_found|session not found/i.test(msg);
}

/**
 * Obtains a valid, non-expired Supabase access token (refreshing automatically when stale).
 * Clears the local zombie session automatically when the refresh token is permanently invalid.
 */
async function getValidAccessToken(forceRefresh = false): Promise<string> {
  if (forceRefresh) {
    const { data, error } = await supabase.auth.refreshSession();
    if (error || !data?.session?.access_token) {
      if (isDeadRefreshTokenError(error?.message)) {
        await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
      }
      throw new Error(error?.message || 'Authentication session expired. Please sign in again.');
    }
    return data.session.access_token;
  }

  const { data: sessionData } = await supabase.auth.getSession();
  const session = sessionData?.session;
  if (!session?.access_token) {
    const { data: refreshed, error: refreshErr } = await supabase.auth.refreshSession();
    if (!refreshErr && refreshed?.session?.access_token) {
      return refreshed.session.access_token;
    }
    if (isDeadRefreshTokenError(refreshErr?.message)) {
      await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
    }
    throw new Error(refreshErr?.message || 'Authentication session expired. Please sign in again.');
  }

  const expiresAtMs = (session.expires_at ?? 0) * 1000;
  if (expiresAtMs > 0 && expiresAtMs - Date.now() < 120_000) {
    const { data: refreshed, error: refreshErr } = await supabase.auth.refreshSession();
    if (!refreshErr && refreshed?.session?.access_token) {
      return refreshed.session.access_token;
    }
    if (isDeadRefreshTokenError(refreshErr?.message)) {
      await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
      throw new Error(refreshErr?.message || 'Authentication session expired. Please sign in again.');
    }
  }

  return session.access_token;
}

/**
 * Extracts a human-readable error message from a Supabase FunctionsHttpError response context.
 */
async function extractEdgeFunctionError(error: any, fallbackMessage: string): Promise<{ message: string; status?: number }> {
  const ctx = error?.context;
  const status = typeof ctx?.status === 'number' ? ctx.status : undefined;

  if (ctx && typeof ctx.clone === 'function') {
    try {
      const jsonBody = await ctx.clone().json();
      if (jsonBody?.error && typeof jsonBody.error === 'string') {
        return { message: jsonBody.error, status };
      }
      if (jsonBody?.message && typeof jsonBody.message === 'string') {
        return { message: jsonBody.message, status };
      }
    } catch {
      // Ignore JSON parse failures and try plain text
    }

    try {
      const textBody = await ctx.clone().text();
      if (textBody && textBody.trim().length > 0 && textBody.trim().length < 300) {
        return { message: textBody.trim(), status };
      }
    } catch {
      // Fall through to default error message
    }
  }

  return { message: error?.message || fallbackMessage, status };
}

/**
 * Invokes an authenticated HR Edge Function with automatic token refresh on 401
 * and structured backend error propagation.
 */
async function invokeAuthenticatedEdgeFunction<T = any>(
  functionName: string,
  body: Record<string, unknown>,
  fallbackMessage: string
): Promise<T> {
  let token = await getValidAccessToken(false);

  let result = await supabase.functions.invoke(functionName, {
    body,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (result.error) {
    const parsed = await extractEdgeFunctionError(result.error, fallbackMessage);
    if (parsed.status === 401 || /invalid or expired session|session invalid|jwt/i.test(parsed.message)) {
      try {
        token = await getValidAccessToken(true);
      } catch (refreshErr: any) {
        const reason = refreshErr?.message || parsed.message || 'Session expired';
        throw new Error(`Session expired (${reason}). Please log out and sign in again to upload images.`);
      }
      result = await supabase.functions.invoke(functionName, {
        body,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
    } else {
      throw new Error(parsed.message);
    }
  }

  if (result.error) {
    const parsed = await extractEdgeFunctionError(result.error, fallbackMessage);
    if (parsed.status === 401 || /invalid or expired session|session invalid|jwt/i.test(parsed.message)) {
      throw new Error(`${parsed.message} — Please log out and sign in again to refresh your session.`);
    }
    throw new Error(parsed.message);
  }
  if (result.data?.error) {
    throw new Error(String(result.data.error));
  }

  return result.data as T;
}

/**
 * Requests a short-lived signed upload token from `cloudinary-sign` and uploads
 * all deliverables/images directly from the browser to Cloudinary.
 */
export async function uploadDeliverableFiles(taskCode: string, files: File[]): Promise<HrSubmissionFile[]> {
  if (files.length === 0) return [];

  const signData = await invokeAuthenticatedEdgeFunction<{
    signature?: string;
    cloudName?: string;
    apiKey?: string;
    timestamp?: number;
    folder?: string;
  }>('cloudinary-sign', { folder: taskCode }, 'Unable to authorize Cloudinary upload.');

  if (!signData?.signature || !signData?.cloudName || !signData?.apiKey) {
    throw new Error('Unable to authorize Cloudinary upload.');
  }

  const uploadUrl = `https://api.cloudinary.com/v1_1/${signData.cloudName}/auto/upload`;
  const uploaded: HrSubmissionFile[] = [];

  for (const file of files) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('api_key', String(signData.apiKey));
    formData.append('timestamp', String(signData.timestamp));
    formData.append('folder', String(signData.folder));
    formData.append('signature', String(signData.signature));

    const res = await fetch(uploadUrl, {
      method: 'POST',
      body: formData,
    });
    const resJson = await res.json().catch(() => ({}));

    if (!res.ok || !resJson?.secure_url) {
      throw new Error(`Upload failed for ${file.name}: ${resJson?.error?.message || res.statusText}`);
    }

    uploaded.push({
      name: file.name,
      path: String(resJson.secure_url),
      size: file.size,
      type: file.type || 'application/octet-stream',
    });
  }

  return uploaded;
}

/**
 * Returns the direct Cloudinary HTTPS URL when stored on Cloudinary, or falls
 * back to generating a temporary signed URL for legacy Supabase storage paths.
 */
export async function getDeliverableSignedUrl(path: string): Promise<string> {
  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  const { data, error } = await supabase.storage
    .from('hr-deliverables')
    .createSignedUrl(path, 3600);

  if (error || !data?.signedUrl) {
    throw new Error(error?.message || 'Unable to generate secure file link');
  }
  return data.signedUrl;
}

/**
 * Invokes the privileged `hr-manage-user` Edge Function to create/update/reset staff login accounts.
 */
export async function manageHrUser(payload: Record<string, unknown>): Promise<any> {
  return invokeAuthenticatedEdgeFunction('hr-manage-user', payload, 'User management request failed');
}

/**
 * Sends a branded notification email for HR task assignment, upload, approval, or revision.
 */
export async function notifyHrTaskEmail(params: {
  recipientEmail: string;
  recipientName: string;
  subject: string;
  headline: string;
  subheadline: string;
  primaryMessage: string;
  detailsList: { label: string; value: string }[];
}) {
  if (!params.recipientEmail || !params.recipientEmail.includes('@')) return;

  const html = buildPyrowEmailHtml({
    recipientName: params.recipientName,
    headline: params.headline,
    subheadline: params.subheadline,
    primaryMessage: params.primaryMessage,
    detailsList: params.detailsList,
    callToAction: {
      label: 'Open Pyrow HR Portal',
      url: 'https://pyrow.in/hr',
    },
    noteText: 'This is an automated task & deliverable notification from Pyrow HR Portal.',
  });

  await sendHostingerEmail({
    to: [params.recipientEmail],
    displayName: 'Pyrow HR & Ops',
    subject: params.subject,
    text: `${params.headline}\n\n${params.primaryMessage}\n\nOpen: https://pyrow.in/hr`,
    html,
    emailType: 'direct',
  });
}
