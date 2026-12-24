import React, { useEffect, useState } from 'react';
import { Check, RefreshCw, Save, ShieldCheck, Trash2, Users } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { showAlert, confirmAction } from '../../lib/sweetAlert';

export const ALL_ADMIN_TABS: { id: string; label: string; group: string }[] = [
  { id: 'dashboard', label: 'Overview', group: 'Core' },
  { id: 'enquiries', label: 'Leads & Enquiries', group: 'Core' },
  { id: 'clients', label: 'Clients & Projects', group: 'Core' },
  { id: 'quotations', label: 'Quotation Studio', group: 'Sales' },
  { id: 'billing', label: 'Billing & GST', group: 'Sales' },
  { id: 'social', label: 'Social Content Engine', group: 'Marketing' },
  { id: 'manual-social', label: 'Manual Post Queue', group: 'Marketing' },
  { id: 'email-promotions', label: 'Email Promotions', group: 'Marketing' },
  { id: 'messages', label: 'Contact Messages', group: 'Comms' },
  { id: 'emails', label: 'Email Audit Ledger', group: 'Comms' },
  { id: 'whatsapp', label: 'WhatsApp API', group: 'Comms' },
  { id: 'traffic', label: 'Traffic & Geo', group: 'System' },
  { id: 'database', label: 'Database Health', group: 'System' },
  { id: 'settings', label: 'Security & Settings', group: 'System' },
];

export const ADMIN_ROLE_PRESETS: { id: string; label: string; tabs: string[] }[] = [
  {
    id: 'sales',
    label: 'Sales Exec',
    tabs: ['dashboard', 'enquiries', 'clients', 'quotations', 'messages', 'whatsapp'],
  },
  {
    id: 'accountant',
    label: 'Accountant',
    tabs: ['dashboard', 'billing', 'quotations', 'emails'],
  },
  {
    id: 'marketing',
    label: 'Marketing',
    tabs: ['dashboard', 'social', 'manual-social', 'email-promotions', 'traffic'],
  },
  {
    id: 'pm',
    label: 'Project Manager',
    tabs: ['dashboard', 'clients', 'enquiries', 'messages', 'quotations'],
  },
  {
    id: 'full',
    label: 'All Sections',
    tabs: ALL_ADMIN_TABS.map((t) => t.id),
  },
];

interface HrEmpLite {
  id: string;
  full_name: string;
  email: string;
  role: string;
  department: string | null;
  status: string;
}

interface PermRow {
  email: string;
  employee_id: string | null;
  full_name: string | null;
  allowed_tabs: string[];
  is_super_admin: boolean;
}

export const AdminAccessManager: React.FC = () => {
  const [employees, setEmployees] = useState<HrEmpLite[]>([]);
  const [permMap, setPermMap] = useState<Record<string, string[]>>({});
  const [loading, setLoading] = useState(true);
  const [savingEmail, setSavingEmail] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [{ data: empData, error: empErr }, { data: permData, error: permErr }] = await Promise.all([
        supabase
          .from('hr_employees')
          .select('id, full_name, email, role, department, status')
          .eq('status', 'active')
          .order('full_name', { ascending: true }),
        supabase.from('admin_user_permissions').select('*'),
      ]);
      if (empErr) throw empErr;
      if (permErr) throw permErr;

      setEmployees((empData || []) as HrEmpLite[]);
      const map: Record<string, string[]> = {};
      ((permData || []) as PermRow[]).forEach((row) => {
        map[row.email.toLowerCase()] = Array.isArray(row.allowed_tabs) ? row.allowed_tabs : [];
      });
      setPermMap(map);
    } catch (err: any) {
      await showAlert({
        title: 'Failed to Load Access Rules',
        text: err?.message || 'Unable to load permissions.',
        icon: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const toggleTab = (email: string, tabId: string) => {
    const key = email.toLowerCase();
    setPermMap((prev) => {
      const cur = prev[key] || [];
      const next = cur.includes(tabId) ? cur.filter((t) => t !== tabId) : [...cur, tabId];
      return { ...prev, [key]: next };
    });
  };

  const applyPreset = (email: string, presetTabs: string[]) => {
    const key = email.toLowerCase();
    setPermMap((prev) => ({ ...prev, [key]: [...presetTabs] }));
  };

  const savePermissions = async (emp: HrEmpLite) => {
    const key = emp.email.toLowerCase();
    const tabs = permMap[key] || [];
    setSavingEmail(key);
    try {
      const { error } = await supabase.from('admin_user_permissions').upsert(
        {
          email: key,
          employee_id: emp.id,
          full_name: emp.full_name,
          allowed_tabs: tabs,
          is_super_admin: false,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'email' }
      );
      if (error) throw error;
      await showAlert({
        title: 'Access Updated ✓',
        text:
          tabs.length > 0
            ? `${emp.full_name} now has access to ${tabs.length} /admin section(s).`
            : `${emp.full_name}'s /admin access has been removed.`,
        icon: 'success',
      });
    } catch (err: any) {
      await showAlert({ title: 'Save Failed', text: err?.message, icon: 'error' });
    } finally {
      setSavingEmail(null);
    }
  };

  const revokeAll = async (emp: HrEmpLite) => {
    const ok = await confirmAction({
      title: `Revoke /admin Access?`,
      text: `Remove all /admin tabs for ${emp.full_name} (${emp.email})? They can still use /hr.`,
      confirmButtonText: 'Revoke Access',
      cancelButtonText: 'Cancel',
      danger: true,
    });
    if (!ok) return;
    const key = emp.email.toLowerCase();
    setSavingEmail(key);
    try {
      const { error } = await supabase.from('admin_user_permissions').delete().eq('email', key);
      if (error) throw error;
      setPermMap((prev) => ({ ...prev, [key]: [] }));
    } catch (err: any) {
      await showAlert({ title: 'Revoke Failed', text: err?.message, icon: 'error' });
    } finally {
      setSavingEmail(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-violet-500/10 border border-violet-500/25 text-violet-600 dark:text-violet-300 text-[11px] font-mono font-bold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Role &amp; Section Access Control</span>
          </div>
          <h2 className="text-xl font-bold font-display text-slate-900 dark:text-white">
            /admin User Access Manager
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Choose exactly which /admin sections each team member can open when they sign in to <code>/admin</code>. Super Admin (<code>support@pyrow.in</code>) always has full access.
          </p>
        </div>
        <button
          type="button"
          onClick={loadData}
          disabled={loading}
          className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Users</span>
        </button>
      </div>

      {loading ? (
        <div className="p-8 text-center text-xs font-mono text-slate-500">Loading users &amp; access rules...</div>
      ) : (
        <div className="space-y-4">
          {employees.map((emp) => {
            const key = emp.email.toLowerCase();
            const isOwner = key === 'support@pyrow.in' || emp.role === 'founder' || emp.role === 'hr';
            const selectedTabs = permMap[key] || [];

            return (
              <div
                key={emp.id}
                className="p-5 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-violet-500/15 text-violet-600 dark:text-violet-300 flex items-center justify-center shrink-0">
                      <Users className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-bold text-slate-900 dark:text-white">{emp.full_name}</span>
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/10 text-[10px] font-mono font-bold uppercase text-slate-600 dark:text-zinc-300">
                          {emp.role}
                        </span>
                        {isOwner ? (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 text-[10px] font-mono font-bold">
                            FULL ADMIN ACCESS
                          </span>
                        ) : selectedTabs.length > 0 ? (
                          <span className="px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-600 dark:text-violet-300 text-[10px] font-mono font-bold">
                            {selectedTabs.length} SECTION(S) GRANTED
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/5 text-slate-400 text-[10px] font-mono">
                            NO /ADMIN ACCESS
                          </span>
                        )}
                      </div>
                      <div className="text-xs font-mono text-slate-500 dark:text-zinc-400">{emp.email}</div>
                    </div>
                  </div>

                  {!isOwner && (
                    <div className="flex items-center gap-2 shrink-0">
                      {selectedTabs.length > 0 && (
                        <button
                          type="button"
                          onClick={() => revokeAll(emp)}
                          disabled={savingEmail === key}
                          className="px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 text-xs font-mono font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Revoke</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => savePermissions(emp)}
                        disabled={savingEmail === key}
                        className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>{savingEmail === key ? 'Saving...' : 'Save Access'}</span>
                      </button>
                    </div>
                  )}
                </div>

                {!isOwner && (
                  <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-white/10">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] font-mono uppercase text-slate-400 mr-1">Quick Preset:</span>
                      {ADMIN_ROLE_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => applyPreset(emp.email, preset.tabs)}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-violet-500/15 dark:bg-white/5 dark:hover:bg-violet-500/20 text-[10px] font-mono font-bold text-slate-600 dark:text-zinc-300 hover:text-violet-600 dark:hover:text-violet-300 border border-slate-200 dark:border-white/10 cursor-pointer transition-colors"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                    {ALL_ADMIN_TABS.map((tab) => {
                      const checked = selectedTabs.includes(tab.id);
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => toggleTab(emp.email, tab.id)}
                          className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                            checked
                              ? 'bg-violet-600/15 border-violet-500/50 text-violet-700 dark:text-violet-200 font-semibold'
                              : 'bg-slate-50 dark:bg-white/[0.02] border-slate-200 dark:border-white/10 text-slate-600 dark:text-zinc-400 hover:border-violet-500/30'
                          }`}
                        >
                          <span
                            className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                              checked
                                ? 'bg-violet-600 border-violet-600 text-white'
                                : 'border-slate-300 dark:border-white/25'
                            }`}
                          >
                            {checked && <Check className="w-3 h-3" />}
                          </span>
                          <span className="truncate">{tab.label}</span>
                        </button>
                      );
                    })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AdminAccessManager;
