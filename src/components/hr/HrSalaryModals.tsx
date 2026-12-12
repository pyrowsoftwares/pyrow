import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Wallet,
  CreditCard,
  Printer,
  Mail,
  CheckCircle,
  Check,
  Edit3,
  Building2,
} from 'lucide-react';
import { PyrowLoader } from '../ui/PyrowLoader';
import {
  HrEmployee,
  HrCompensation,
  HrSalaryRecord,
  HrSalaryPaymentStatus,
  HrAttendance,
  HR_PAYMENT_MODES,
  computeSalaryTotals,
  formatSalaryMonthLabel,
} from '../../lib/hrService';
import { numberToIndianWords } from '../../lib/utils';
import {
  cleanNumericInput,
  validatePAN,
  validateUpiId,
  validateAccountMasked,
  validateTransactionRef,
} from '../../lib/formValidation';
import { showAlert } from '../../lib/sweetAlert';

function escapeHtml(value: string): string {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Opens a clean A4-formatted Pyrow Official Payslip window for printing or Save as PDF.
 */
export function printPayslipDocument(
  salary: HrSalaryRecord,
  employee: HrEmployee | undefined,
  compensation: HrCompensation | undefined
) {
  const origin = window.location.origin;
  const monthLabel = formatSalaryMonthLabel(salary.salary_month);
  const net = Number(salary.net_salary || 0);
  const gross = Number(salary.gross_salary || 0);

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Payslip ${escapeHtml(salary.payslip_number)} - Pyrow</title>
  <style>
    @page { size: A4 portrait; margin: 12mm 14mm; }
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      background: #ffffff !important;
      color: #0f172a !important;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
      font-size: 12px;
      line-height: 1.5;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    .wrapper { max-width: 100%; padding: 8px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #e2e8f0; padding-bottom: 14px; margin-bottom: 18px; }
    .brand-group { display: flex; align-items: center; gap: 10px; margin-bottom: 6px; }
    .brand-icon { height: 34px; width: auto; }
    .brand-wordmark { height: 24px; width: auto; }
    .badge { display: inline-block; font-size: 9px; font-family: monospace; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; padding: 3px 8px; border-radius: 4px; background: #ede9fe; color: #5b21b6; }
    .status-paid { background: #d1fae5; color: #065f46; }
    .status-pending { background: #fef3c7; color: #92400e; }
    .meta-right { text-align: right; }
    .doc-num { font-size: 15px; font-weight: 900; font-family: monospace; }
    .grid-box { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px; margin-bottom: 18px; font-family: monospace; font-size: 11px; }
    .grid-box div span.lbl { color: #64748b; display: inline-block; width: 125px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
    th { background: #f1f5f9; text-align: left; padding: 9px 12px; font-size: 11px; font-family: monospace; text-transform: uppercase; border-bottom: 2px solid #cbd5e1; }
    td { padding: 9px 12px; border-bottom: 1px solid #e2e8f0; font-size: 12px; }
    .right { text-align: right; font-family: monospace; }
    .net-box { background: #ecfdf5; border: 1.5px solid #a7f3d0; border-radius: 10px; padding: 14px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
    .net-amt { font-size: 20px; font-weight: 900; color: #065f46; font-family: monospace; }
    .words { padding: 10px 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; font-family: monospace; font-size: 11px; margin-bottom: 18px; }
    .footer { border-top: 1px solid #e2e8f0; padding-top: 12px; font-size: 10px; color: #64748b; font-family: monospace; display: flex; justify-content: space-between; }
  </style>
</head>
<body>
  <div class="wrapper">
    <div class="header">
      <div>
        <div class="brand-group">
          <img src="${origin}/assets/pyrow-icon-transparent.png" class="brand-icon" alt="Pyrow" />
          <img src="${origin}/assets/pyrow-logo-transparent.png" class="brand-wordmark" alt="Pyrow" />
          <span class="badge">SALARY PAYSLIP</span>
          <span class="badge ${salary.payment_status === 'paid' ? 'status-paid' : 'status-pending'}">
            ${salary.payment_status === 'paid' ? 'PAID' : escapeHtml(salary.payment_status.toUpperCase())}
          </span>
        </div>
        <div style="font-size:11px; color:#475569; font-family:monospace;">
          Pyrow Technologies • support@pyrow.in • +91 93630 46093
        </div>
      </div>
      <div class="meta-right">
        <div class="doc-num">${escapeHtml(salary.payslip_number)}</div>
        <div style="font-size:11px; color:#475569; font-family:monospace;">Pay Period: ${escapeHtml(monthLabel)}</div>
        <div style="font-size:10px; color:#64748b; font-family:monospace;">Generated: ${new Date(salary.created_at).toLocaleDateString('en-IN')}</div>
      </div>
    </div>

    <div class="grid-box">
      <div>
        <div><span class="lbl">Employee Name:</span><strong>${escapeHtml(employee?.full_name || 'Staff')}</strong></div>
        <div><span class="lbl">Employee Code:</span>${escapeHtml(employee?.employee_code || '-')}</div>
        <div><span class="lbl">Department:</span>${escapeHtml(employee?.department || '-')}</div>
        <div><span class="lbl">Designation:</span>${escapeHtml(employee?.designation || '-')}</div>
      </div>
      <div>
        <div><span class="lbl">Attendance:</span><strong>${salary.present_days} / ${salary.working_days} Days</strong></div>
        <div><span class="lbl">Payment Mode:</span>${escapeHtml(salary.payment_mode)}</div>
        <div><span class="lbl">Bank / UPI:</span>${escapeHtml(compensation?.upi_id || compensation?.account_masked || 'On File')}</div>
        <div><span class="lbl">UTR / Txn Ref:</span>${escapeHtml(salary.transaction_ref || '-')}</div>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th>Salary Component</th>
          <th class="right">Amount (INR)</th>
        </tr>
      </thead>
      <tbody>
        <tr><td>Basic Monthly Salary</td><td class="right">₹${Number(salary.basic_salary).toLocaleString('en-IN')}</td></tr>
        <tr><td>HRA &amp; Allowances</td><td class="right">₹${Number(salary.hra_allowance).toLocaleString('en-IN')}</td></tr>
        <tr><td>Performance Bonus / Incentives</td><td class="right">₹${Number(salary.bonus).toLocaleString('en-IN')}</td></tr>
        <tr style="background:#f8fafc; font-weight:700;"><td>Gross Earnings</td><td class="right">₹${gross.toLocaleString('en-IN')}</td></tr>
        <tr><td style="color:#b91c1c;">Less: Deductions / LOP / Advances</td><td class="right" style="color:#b91c1c;">- ₹${Number(salary.deductions).toLocaleString('en-IN')}</td></tr>
      </tbody>
    </table>

    <div class="net-box">
      <div>
        <div style="font-size:11px; font-family:monospace; color:#047857; font-weight:700; text-transform:uppercase;">Net Salary Payable</div>
        <div style="font-size:11px; color:#065f46; font-family:monospace;">${salary.paid_at ? `Credited on ${new Date(salary.paid_at).toLocaleDateString('en-IN')}` : 'Scheduled Payout'}</div>
      </div>
      <div class="net-amt">₹${net.toLocaleString('en-IN')}</div>
    </div>

    <div class="words">
      <strong>Amount in Words:</strong> ${escapeHtml(numberToIndianWords(net))}
    </div>

    ${salary.notes ? `<div style="font-size:11px; font-family:monospace; color:#334155; margin-bottom:14px;"><strong>Notes:</strong> ${escapeHtml(salary.notes)}</div>` : ''}

    <div class="footer">
      <span>System-generated official payslip from Pyrow HR Portal (pyrow.in/hr)</span>
      <span>Authorized Signatory — Pyrow Technologies</span>
    </div>
  </div>
  <script>
    window.onload = function() { setTimeout(function() { window.print(); }, 250); };
  </script>
</body>
</html>`;

  const win = window.open('', '_blank', 'width=860,height=900');
  if (win) {
    win.document.open();
    win.document.write(html);
    win.document.close();
  }
}

interface SalaryProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  employees: HrEmployee[];
  compensationsMap: Record<string, HrCompensation>;
  initialEmployeeId?: string;
  onSave: (payload: {
    employee_id: string;
    base_monthly_salary: number;
    hra_allowance: number;
    bank_name: string;
    account_masked: string;
    upi_id: string;
    pan_masked: string;
  }) => Promise<void>;
}

export const SalaryProfileModal: React.FC<SalaryProfileModalProps> = ({
  isOpen,
  onClose,
  employees,
  compensationsMap,
  initialEmployeeId,
  onSave,
}) => {
  const activeEmployees = employees.filter((e) => e.status === 'active');
  const [employeeId, setEmployeeId] = useState('');
  const [baseSalary, setBaseSalary] = useState('');
  const [hra, setHra] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountMasked, setAccountMasked] = useState('');
  const [upiId, setUpiId] = useState('');
  const [panMasked, setPanMasked] = useState('');
  const [saving, setSaving] = useState(false);

  const compErrors = {
    upiId: upiId.trim() && !validateUpiId(upiId).isValid ? validateUpiId(upiId).error : undefined,
    bankName:
      bankName.trim() && !/^[a-zA-Z0-9\s.&()-]{2,80}$/.test(bankName.trim())
        ? 'Bank Name must be 2-80 valid characters.'
        : undefined,
    accountMasked:
      accountMasked.trim() && !validateAccountMasked(accountMasked).isValid
        ? validateAccountMasked(accountMasked).error
        : undefined,
    panMasked: panMasked.trim() && !validatePAN(panMasked).isValid ? validatePAN(panMasked).error : undefined,
  };

  const loadForEmployee = (id: string) => {
    const comp = compensationsMap[id];
    setBaseSalary(comp && comp.base_monthly_salary > 0 ? String(comp.base_monthly_salary) : '');
    setHra(comp && comp.hra_allowance > 0 ? String(comp.hra_allowance) : '');
    setBankName(comp?.bank_name || '');
    setAccountMasked(comp?.account_masked || '');
    setUpiId(comp?.upi_id || '');
    setPanMasked(comp?.pan_masked || '');
  };

  useEffect(() => {
    if (!isOpen) return;
    const defaultId = initialEmployeeId || activeEmployees[0]?.id || '';
    setEmployeeId(defaultId);
    if (defaultId) loadForEmployee(defaultId);
  }, [isOpen, initialEmployeeId]);

  const handleEmployeeChange = (id: string) => {
    setEmployeeId(id);
    loadForEmployee(id);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!employeeId) return;
    const parsedBase = Number(baseSalary) || 0;
    if (parsedBase <= 0) {
      await showAlert({
        title: 'Invalid Base Salary',
        text: 'Base Monthly Salary must be greater than ₹0.',
        icon: 'warning',
      });
      return;
    }
    if (bankName.trim() && !/^[a-zA-Z0-9\s.&()-]{2,80}$/.test(bankName.trim())) {
      await showAlert({ title: 'Invalid Bank Name', text: 'Bank Name must be 2-80 valid characters.', icon: 'warning' });
      return;
    }
    const acctCheck = validateAccountMasked(accountMasked);
    if (!acctCheck.isValid) {
      await showAlert({ title: 'Invalid Account Ref', text: acctCheck.error || 'Invalid account ref.', icon: 'warning' });
      return;
    }
    const upiCheck = validateUpiId(upiId);
    if (!upiCheck.isValid) {
      await showAlert({ title: 'Invalid UPI ID', text: upiCheck.error || 'Invalid UPI ID.', icon: 'warning' });
      return;
    }
    const panCheck = validatePAN(panMasked);
    if (!panCheck.isValid) {
      await showAlert({ title: 'Invalid PAN Format', text: panCheck.error || 'Invalid PAN format.', icon: 'warning' });
      return;
    }
    setSaving(true);
    try {
      await onSave({
        employee_id: employeeId,
        base_monthly_salary: parsedBase,
        hra_allowance: Math.max(0, Number(hra) || 0),
        bank_name: bankName.trim(),
        account_masked: acctCheck.cleanedValue || '',
        upi_id: upiCheck.cleanedValue || '',
        pan_masked: panCheck.cleanedValue || '',
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="fixed inset-0" onClick={() => !saving && onClose()} />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="relative w-full max-w-lg bg-white dark:bg-[#0b0818] border border-slate-200 dark:border-white/15 rounded-2xl p-5 sm:p-6 shadow-2xl z-10 max-h-[92vh] overflow-y-auto text-slate-900 dark:text-white"
          >
            {saving && <PyrowLoader overlay size="xl" label="Saving Salary Profile..." />}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
              <div className="flex items-center gap-2.5">
                <Building2 className="w-5 h-5 text-violet-500" />
                <div>
                  <h3 className="text-lg font-bold font-display">Staff Compensation Profile</h3>
                  <p className="text-xs font-mono text-slate-500 dark:text-zinc-400">
                    Base salary &amp; payout details (visible only to Founder/HR &amp; self)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/5 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form noValidate onSubmit={handleSubmit} className="space-y-3 mt-4">
              <div>
                <label className="block text-xs font-mono font-bold mb-1.5">Select Team Member *</label>
                <select
                  required
                  value={employeeId}
                  onChange={(e) => handleEmployeeChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-sm"
                >
                  {activeEmployees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.full_name} ({emp.employee_code} • {emp.designation})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-start">
                <div>
                  <label className="block text-xs font-mono font-bold mb-1.5">Base Monthly Salary (₹) *</label>
                  <input
                    required
                    type="text"
                    inputMode="numeric"
                    value={baseSalary}
                    onChange={(e) => setBaseSalary(cleanNumericInput(e.target.value, false))}
                    placeholder="e.g., 25000"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono font-bold mb-1.5">Default HRA / Allowance (₹)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={hra}
                    onChange={(e) => setHra(cleanNumericInput(e.target.value, true))}
                    placeholder="0"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-start">
                <div>
                  <label className="block text-xs font-mono font-bold mb-1.5">UPI ID (Optional)</label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="name@okhdfcbank"
                    className={`w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border text-xs font-mono focus:outline-none ${
                      compErrors.upiId ? 'border-rose-500' : 'border-slate-200 dark:border-white/10 focus:border-violet-500'
                    }`}
                  />
                  {compErrors.upiId && <p className="text-[11px] font-mono text-rose-500 mt-1">{compErrors.upiId}</p>}
                </div>
                <div>
                  <label className="block text-xs font-mono font-bold mb-1.5">Bank Name</label>
                  <input
                    type="text"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    placeholder="HDFC / SBI / ICICI"
                    className={`w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border text-xs font-mono focus:outline-none ${
                      compErrors.bankName ? 'border-rose-500' : 'border-slate-200 dark:border-white/10 focus:border-violet-500'
                    }`}
                  />
                  {compErrors.bankName && <p className="text-[11px] font-mono text-rose-500 mt-1">{compErrors.bankName}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-start">
                <div>
                  <label className="block text-xs font-mono font-bold mb-1.5">Masked Account Ref</label>
                  <input
                    type="text"
                    value={accountMasked}
                    onChange={(e) => setAccountMasked(e.target.value)}
                    placeholder="XXXX-XXXX-4521"
                    className={`w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border text-xs font-mono focus:outline-none ${
                      compErrors.accountMasked ? 'border-rose-500' : 'border-slate-200 dark:border-white/10 focus:border-violet-500'
                    }`}
                  />
                  {compErrors.accountMasked && <p className="text-[11px] font-mono text-rose-500 mt-1">{compErrors.accountMasked}</p>}
                </div>
                <div>
                  <label className="block text-xs font-mono font-bold mb-1.5">Masked PAN (Tax Ref)</label>
                  <input
                    type="text"
                    maxLength={10}
                    value={panMasked}
                    onChange={(e) => setPanMasked(e.target.value.toUpperCase())}
                    placeholder="ABCDE1234F"
                    className={`w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border text-xs font-mono uppercase focus:outline-none ${
                      compErrors.panMasked ? 'border-rose-500' : 'border-slate-200 dark:border-white/10 focus:border-violet-500'
                    }`}
                  />
                  {compErrors.panMasked && <p className="text-[11px] font-mono text-rose-500 mt-1">{compErrors.panMasked}</p>}
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-white/10">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/5 text-xs font-mono font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-mono font-bold flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {saving && <PyrowLoader size="xs" />}
                  <span>Save Compensation</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

interface CreateEditSalaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  employees: HrEmployee[];
  compensationsMap: Record<string, HrCompensation>;
  attendance: HrAttendance[];
  defaultMonth: string;
  editingSalary: HrSalaryRecord | null;
  onSave: (payload: {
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
  }) => Promise<void>;
}

export const CreateEditSalaryModal: React.FC<CreateEditSalaryModalProps> = ({
  isOpen,
  onClose,
  employees,
  compensationsMap,
  attendance,
  defaultMonth,
  editingSalary,
  onSave,
}) => {
  const activeEmployees = employees.filter((e) => e.status === 'active');
  const [employeeId, setEmployeeId] = useState('');
  const [salaryMonth, setSalaryMonth] = useState(defaultMonth);
  const [basicSalary, setBasicSalary] = useState('');
  const [hraAllowance, setHraAllowance] = useState('');
  const [bonus, setBonus] = useState('');
  const [deductions, setDeductions] = useState('');
  const [workingDays, setWorkingDays] = useState('30');
  const [presentDays, setPresentDays] = useState('30');
  const [paymentStatus, setPaymentStatus] = useState<HrSalaryPaymentStatus>('pending');
  const [paymentMode, setPaymentMode] = useState(HR_PAYMENT_MODES[0]);
  const [transactionRef, setTransactionRef] = useState('');
  const [notes, setNotes] = useState('');
  const [notifyEmail, setNotifyEmail] = useState(false);
  const [saving, setSaving] = useState(false);

  const countAttendanceForMonth = (empId: string, ym: string) => {
    return attendance.filter((a) => a.employee_id === empId && a.work_date.startsWith(ym)).length;
  };

  const prefillFromCompensation = (empId: string, ym: string) => {
    const comp = compensationsMap[empId];
    setBasicSalary(comp && comp.base_monthly_salary > 0 ? String(comp.base_monthly_salary) : '');
    setHraAllowance(comp && comp.hra_allowance > 0 ? String(comp.hra_allowance) : '');
    const attCount = countAttendanceForMonth(empId, ym);
    setPresentDays(attCount > 0 ? String(attCount) : '30');
    if (comp?.upi_id && !comp?.account_masked) {
      setPaymentMode('UPI');
    } else {
      setPaymentMode('Bank Transfer / NEFT');
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    if (editingSalary) {
      setEmployeeId(editingSalary.employee_id);
      setSalaryMonth(editingSalary.salary_month);
      setBasicSalary(editingSalary.basic_salary > 0 ? String(editingSalary.basic_salary) : '');
      setHraAllowance(editingSalary.hra_allowance > 0 ? String(editingSalary.hra_allowance) : '');
      setBonus(editingSalary.bonus > 0 ? String(editingSalary.bonus) : '');
      setDeductions(editingSalary.deductions > 0 ? String(editingSalary.deductions) : '');
      setWorkingDays(String(editingSalary.working_days));
      setPresentDays(String(editingSalary.present_days));
      setPaymentStatus(editingSalary.payment_status);
      setPaymentMode(editingSalary.payment_mode || HR_PAYMENT_MODES[0]);
      setTransactionRef(editingSalary.transaction_ref || '');
      setNotes(editingSalary.notes || '');
      setNotifyEmail(false);
    } else {
      const empId = activeEmployees[0]?.id || '';
      setEmployeeId(empId);
      setSalaryMonth(defaultMonth);
      setBonus('');
      setDeductions('');
      setWorkingDays('30');
      setPaymentStatus('pending');
      setTransactionRef('');
      setNotes('');
      setNotifyEmail(false);
      if (empId) prefillFromCompensation(empId, defaultMonth);
    }
  }, [isOpen, editingSalary, defaultMonth]);

  const { gross, net } = computeSalaryTotals({
    basic: Number(basicSalary),
    hra: Number(hraAllowance),
    bonus: Number(bonus),
    deductions: Number(deductions),
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!employeeId || !salaryMonth) {
      await showAlert({ title: 'Missing Fields', text: 'Please select employee and salary month.', icon: 'warning' });
      return;
    }
    if ((Number(basicSalary) || 0) <= 0) {
      await showAlert({
        title: 'Invalid Basic Salary',
        text: 'Basic Salary must be greater than ₹0.',
        icon: 'warning',
      });
      return;
    }
    const parsedWorkingDays = Number(workingDays) || 0;
    const parsedPresentDays = Number(presentDays) || 0;
    if (parsedWorkingDays < 1 || parsedWorkingDays > 31) {
      await showAlert({ title: 'Invalid Working Days', text: 'Working Days must be between 1 and 31.', icon: 'warning' });
      return;
    }
    if (parsedPresentDays < 0 || parsedPresentDays > parsedWorkingDays) {
      await showAlert({
        title: 'Invalid Present Days',
        text: `Present Days must be between 0 and ${parsedWorkingDays}.`,
        icon: 'warning',
      });
      return;
    }
    const txCheck = validateTransactionRef(transactionRef);
    if (!txCheck.isValid) {
      await showAlert({ title: 'Invalid UTR / Ref', text: txCheck.error || 'Invalid transaction reference.', icon: 'warning' });
      return;
    }
    setSaving(true);
    try {
      await onSave({
        id: editingSalary?.id,
        employee_id: employeeId,
        salary_month: salaryMonth,
        basic_salary: Math.max(0, Number(basicSalary) || 0),
        hra_allowance: Math.max(0, Number(hraAllowance) || 0),
        bonus: Math.max(0, Number(bonus) || 0),
        deductions: Math.max(0, Number(deductions) || 0),
        gross_salary: gross,
        net_salary: net,
        working_days: parsedWorkingDays,
        present_days: parsedPresentDays,
        payment_status: paymentStatus,
        payment_mode: paymentMode,
        transaction_ref: txCheck.cleanedValue || '',
        notes: notes.trim(),
        notifyEmail,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="fixed inset-0" onClick={() => !saving && onClose()} />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="relative w-full max-w-2xl bg-white dark:bg-[#0b0818] border border-slate-200 dark:border-white/15 rounded-3xl p-6 sm:p-8 shadow-2xl z-10 max-h-[92vh] overflow-y-auto text-slate-900 dark:text-white"
          >
            {saving && <PyrowLoader overlay size="xl" label="Saving Payslip..." />}
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-white/10">
              <div className="flex items-center gap-2.5">
                <Wallet className="w-5 h-5 text-emerald-500" />
                <div>
                  <h3 className="text-lg font-bold font-display">
                    {editingSalary ? `Edit Payslip ${editingSalary.payslip_number}` : 'Create / Issue Monthly Salary'}
                  </h3>
                  <p className="text-xs font-mono text-slate-500 dark:text-zinc-400">
                    Auto-calculates gross, deductions &amp; net payable
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/5 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form noValidate onSubmit={handleSubmit} className="space-y-3 mt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-mono font-bold mb-1.5">Employee *</label>
                  <select
                    required
                    disabled={!!editingSalary}
                    value={employeeId}
                    onChange={(e) => {
                      setEmployeeId(e.target.value);
                      prefillFromCompensation(e.target.value, salaryMonth);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-sm disabled:opacity-60"
                  >
                    {activeEmployees.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.full_name} ({emp.employee_code})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-mono font-bold mb-1.5">Salary Month *</label>
                  <input
                    required
                    disabled={!!editingSalary}
                    type="month"
                    value={salaryMonth}
                    onChange={(e) => {
                      setSalaryMonth(e.target.value);
                      if (employeeId) prefillFromCompensation(employeeId, e.target.value);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm font-mono disabled:opacity-60"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-start">
                <div>
                  <label className="block text-[11px] font-mono font-bold mb-1 whitespace-nowrap">Basic Salary (₹) *</label>
                  <input
                    required
                    type="text"
                    inputMode="numeric"
                    value={basicSalary}
                    onChange={(e) => setBasicSalary(cleanNumericInput(e.target.value, false))}
                    placeholder="e.g., 25000"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono font-bold mb-1 whitespace-nowrap">HRA (₹)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={hraAllowance}
                    onChange={(e) => setHraAllowance(cleanNumericInput(e.target.value, true))}
                    placeholder="0"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono font-bold mb-1 whitespace-nowrap">Bonus (₹)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={bonus}
                    onChange={(e) => setBonus(cleanNumericInput(e.target.value, true))}
                    placeholder="0"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono font-bold mb-1 text-rose-500 whitespace-nowrap">Deductions (₹)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={deductions}
                    onChange={(e) => setDeductions(cleanNumericInput(e.target.value, true))}
                    placeholder="0"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-start">
                <div>
                  <label className="block text-[11px] font-mono font-bold mb-1 whitespace-nowrap">Working Days</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={workingDays}
                    onChange={(e) => setWorkingDays(cleanNumericInput(e.target.value, false))}
                    placeholder="30"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono font-bold mb-1 whitespace-nowrap">Present Days</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={presentDays}
                    onChange={(e) => setPresentDays(cleanNumericInput(e.target.value, true))}
                    placeholder="0"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono font-bold mb-1 whitespace-nowrap">Status</label>
                  <select
                    value={paymentStatus}
                    onChange={(e) => setPaymentStatus(e.target.value as HrSalaryPaymentStatus)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-xs font-mono"
                  >
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="paid">Paid ✓</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-mono font-bold mb-1 whitespace-nowrap">Payment Mode</label>
                  <select
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-xs font-mono"
                  >
                    {HR_PAYMENT_MODES.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-mono font-bold mb-1">UTR / Transaction Reference</label>
                  <input
                    type="text"
                    value={transactionRef}
                    onChange={(e) => setTransactionRef(e.target.value)}
                    placeholder="e.g., UTR4321987654"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono font-bold mb-1">Notes / Remarks</label>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g., Includes Q4 project bonus"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between flex-wrap gap-3">
                <div>
                  <div className="text-[11px] font-mono text-emerald-700 dark:text-emerald-300">
                    Gross Earnings: ₹{gross.toLocaleString('en-IN')}
                  </div>
                  <div className="text-xs font-mono text-slate-500 dark:text-zinc-400">
                    Deductions: - ₹{Math.max(0, Number(deductions) || 0).toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] font-mono uppercase text-emerald-700 dark:text-emerald-300 font-bold">
                    Net Salary Payable
                  </div>
                  <div className="text-2xl font-black font-display text-emerald-600 dark:text-emerald-400">
                    ₹{net.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              <label className="flex items-center gap-2.5 p-3 rounded-xl bg-violet-500/5 border border-violet-500/20 cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifyEmail}
                  onChange={(e) => setNotifyEmail(e.target.checked)}
                  className="rounded accent-violet-600 w-4 h-4"
                />
                <span className="text-xs font-mono">
                  Email payslip notification to employee from <code className="font-bold">support@pyrow.in</code>
                </span>
              </label>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-white/10">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/5 text-xs font-mono font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold flex items-center gap-2 cursor-pointer shadow-lg disabled:opacity-50"
                >
                  {saving && <PyrowLoader size="xs" />}
                  <span>{editingSalary ? 'Update Payslip' : 'Save & Issue Payslip'}</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

interface PrintablePayslipModalProps {
  salary: HrSalaryRecord | null;
  employee: HrEmployee | undefined;
  compensation: HrCompensation | undefined;
  isPrivileged: boolean;
  sendingMail: boolean;
  onClose: () => void;
  onEdit: (salary: HrSalaryRecord) => void;
  onMarkPaid: (salary: HrSalaryRecord) => void;
  onEmailPayslip: (salary: HrSalaryRecord) => void;
}

interface MarkSalaryPaidModalProps {
  salary: HrSalaryRecord | null;
  employee: HrEmployee | undefined;
  compensation: HrCompensation | undefined;
  onClose: () => void;
  onConfirmPaid: (
    salary: HrSalaryRecord,
    payload: { payment_mode: string; transaction_ref: string; notes: string }
  ) => Promise<void>;
}

export const MarkSalaryPaidModal: React.FC<MarkSalaryPaidModalProps> = ({
  salary,
  employee,
  compensation,
  onClose,
  onConfirmPaid,
}) => {
  const [paymentMode, setPaymentMode] = useState<string>(HR_PAYMENT_MODES[0]);
  const [transactionRef, setTransactionRef] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!salary) return;
    setPaymentMode(salary.payment_mode || HR_PAYMENT_MODES[0]);
    setTransactionRef(salary.transaction_ref || '');
    setNotes(salary.notes || '');
  }, [salary]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!salary) return;
    const txCheck = validateTransactionRef(transactionRef);
    if (!txCheck.isValid) {
      await showAlert({ title: 'Invalid UTR / Ref', text: txCheck.error || 'Invalid transaction reference.', icon: 'warning' });
      return;
    }
    setSaving(true);
    try {
      await onConfirmPaid(salary, {
        payment_mode: paymentMode,
        transaction_ref: txCheck.cleanedValue || '',
        notes: notes.trim(),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {salary && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="fixed inset-0" onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="relative w-full max-w-lg rounded-3xl bg-white dark:bg-[#0d0d14] border border-slate-200 dark:border-white/10 shadow-2xl p-6 z-10 max-h-[90vh] overflow-y-auto"
          >
            {saving && <PyrowLoader overlay size="xl" label="Confirming Salary Payment..." />}
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-500">
                  <CheckCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold font-display">Mark Salary as Paid</h3>
                  <p className="text-xs font-mono text-slate-500 dark:text-zinc-400">
                    {salary.payslip_number} • {formatSalaryMonthLabel(salary.salary_month)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/5 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form noValidate onSubmit={handleSubmit} className="space-y-3 mt-4">
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <div className="text-xs font-bold">{employee?.full_name || 'Employee'}</div>
                  <div className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">
                    {employee?.employee_code || '-'} • {compensation?.upi_id || compensation?.account_masked || 'Payout account on file'}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] font-mono uppercase font-bold text-emerald-600 dark:text-emerald-300">
                    Net Payout
                  </div>
                  <div className="text-xl font-black font-display text-emerald-600 dark:text-emerald-400">
                    ₹{Number(salary.net_salary).toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-bold mb-1.5">Payment Mode</label>
                <select
                  value={paymentMode}
                  onChange={(e) => setPaymentMode(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-xs font-mono"
                >
                  {HR_PAYMENT_MODES.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono font-bold mb-1.5">
                  UTR / Transaction Reference <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  autoFocus
                  value={transactionRef}
                  onChange={(e) => setTransactionRef(e.target.value)}
                  placeholder="e.g., UTR428910394812 / IMPS / UPI Ref"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold mb-1.5">
                  Payout Note <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., Settled via company HDFC account"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-white/10">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/5 text-xs font-mono font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold flex items-center gap-2 cursor-pointer shadow-lg disabled:opacity-50"
                >
                  {saving ? <PyrowLoader size="xs" /> : <CheckCircle className="w-3.5 h-3.5" />}
                  <span>Confirm &amp; Mark Paid</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export const PrintablePayslipModal: React.FC<PrintablePayslipModalProps> = ({
  salary,
  employee,
  compensation,
  isPrivileged,
  sendingMail,
  onClose,
  onEdit,
  onMarkPaid,
  onEmailPayslip,
}) => {
  return (
    <AnimatePresence>
      {salary && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="fixed inset-0" onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="relative w-full max-w-3xl bg-white text-slate-900 rounded-3xl p-8 sm:p-10 shadow-2xl z-10 max-h-[92vh] overflow-y-auto space-y-6"
          >
            <div className="flex items-start justify-between border-b pb-5 border-slate-200 gap-3 flex-wrap">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <img src="/assets/pyrow-icon-transparent.png" alt="Pyrow" className="h-8 w-auto object-contain" />
                  <img src="/assets/pyrow-logo-transparent.png" alt="Pyrow" className="h-6 w-auto object-contain" />
                  <span className="text-[9px] font-mono font-bold uppercase tracking-widest px-2.5 py-0.5 rounded bg-violet-100 text-violet-800 border border-violet-200">
                    OFFICIAL PAYSLIP
                  </span>
                  <span
                    className={`text-[9px] font-mono font-bold uppercase tracking-widest px-2.5 py-0.5 rounded border ${
                      salary.payment_status === 'paid'
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                        : 'bg-amber-100 text-amber-800 border-amber-300'
                    }`}
                  >
                    {salary.payment_status === 'paid' ? 'PAID ✓' : salary.payment_status.toUpperCase()}
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-mono">
                  Pyrow Technologies • support@pyrow.in • +91 93630 46093
                </p>
              </div>
              <div className="text-right">
                <div className="text-lg font-black font-mono text-slate-900">{salary.payslip_number}</div>
                <div className="text-xs font-mono text-slate-500">
                  Pay Period: <strong>{formatSalaryMonthLabel(salary.salary_month)}</strong>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-mono">
              <div className="space-y-1">
                <div>
                  <span className="text-slate-500">Employee: </span>
                  <strong>{employee?.full_name || 'Staff'}</strong>
                </div>
                <div>
                  <span className="text-slate-500">Code: </span>
                  <span>{employee?.employee_code || '-'}</span>
                </div>
                <div>
                  <span className="text-slate-500">Department: </span>
                  <span>{employee?.department || '-'}</span>
                </div>
                <div>
                  <span className="text-slate-500">Designation: </span>
                  <span>{employee?.designation || '-'}</span>
                </div>
              </div>
              <div className="space-y-1">
                <div>
                  <span className="text-slate-500">Days Worked: </span>
                  <strong>
                    {salary.present_days} / {salary.working_days} Days
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500">Payment Mode: </span>
                  <span>{salary.payment_mode}</span>
                </div>
                <div>
                  <span className="text-slate-500">Bank / UPI: </span>
                  <span>{compensation?.upi_id || compensation?.account_masked || 'On File'}</span>
                </div>
                <div>
                  <span className="text-slate-500">UTR / Ref: </span>
                  <span>{salary.transaction_ref || 'Pending'}</span>
                </div>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200">
              <table className="w-full text-xs">
                <thead className="bg-slate-100 text-slate-700 font-mono uppercase">
                  <tr>
                    <th className="p-3 text-left">Salary Component</th>
                    <th className="p-3 text-right">Amount (INR)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr>
                    <td className="p-3">Basic Monthly Salary</td>
                    <td className="p-3 text-right font-mono">₹{Number(salary.basic_salary).toLocaleString('en-IN')}</td>
                  </tr>
                  <tr>
                    <td className="p-3">HRA &amp; Allowances</td>
                    <td className="p-3 text-right font-mono">₹{Number(salary.hra_allowance).toLocaleString('en-IN')}</td>
                  </tr>
                  <tr>
                    <td className="p-3">Performance Bonus / Incentives</td>
                    <td className="p-3 text-right font-mono">₹{Number(salary.bonus).toLocaleString('en-IN')}</td>
                  </tr>
                  <tr className="bg-slate-50 font-bold">
                    <td className="p-3">Gross Earnings</td>
                    <td className="p-3 text-right font-mono">₹{Number(salary.gross_salary).toLocaleString('en-IN')}</td>
                  </tr>
                  <tr className="text-rose-700">
                    <td className="p-3">Less: Deductions / LOP / Advances</td>
                    <td className="p-3 text-right font-mono">- ₹{Number(salary.deductions).toLocaleString('en-IN')}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between flex-wrap gap-2">
              <div>
                <div className="text-[11px] font-mono font-bold text-emerald-800 uppercase">Net Salary Payable</div>
                <div className="text-xs font-mono text-emerald-900 mt-0.5">
                  {numberToIndianWords(Number(salary.net_salary))}
                </div>
              </div>
              <div className="text-2xl font-black font-mono text-emerald-800">
                ₹{Number(salary.net_salary).toLocaleString('en-IN')}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-mono font-bold cursor-pointer self-start sm:self-auto shrink-0"
              >
                Close
              </button>
              <div className="flex items-center gap-2 overflow-x-auto sm:overflow-visible">
                {isPrivileged && salary.payment_status !== 'paid' && (
                  <button
                    type="button"
                    onClick={() => onMarkPaid(salary)}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs font-mono flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>Mark Paid</span>
                  </button>
                )}
                {isPrivileged && salary.payment_status === 'paid' && (
                  <span className="px-3 py-2 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold text-xs font-mono flex items-center gap-1.5 whitespace-nowrap shrink-0">
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Paid ✓</span>
                  </span>
                )}
                {isPrivileged && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = salary;
                      onClose();
                      onEdit(target);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-violet-600/10 hover:bg-violet-600/20 text-violet-700 border border-violet-500/30 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                )}
                {isPrivileged && employee?.email && (
                  <button
                    type="button"
                    disabled={sendingMail}
                    onClick={() => onEmailPayslip(salary)}
                    className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs font-mono flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    {sendingMail ? <PyrowLoader size="xs" /> : <Mail className="w-3.5 h-3.5" />}
                    <span>Email</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => printPayslipDocument(salary, employee, compensation)}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs font-mono flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
