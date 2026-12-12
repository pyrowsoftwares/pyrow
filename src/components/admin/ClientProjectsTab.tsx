import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Briefcase,
  Plus,
  Search,
  Building,
  Mail,
  Phone,
  Globe,
  ExternalLink,
  Calendar,
  CheckCircle2,
  Clock,
  Edit3,
  Trash2,
  X,
  MessageSquare,
  FileText,
  Receipt,
  FolderGit2,
  Activity,
  Check,
  AlertCircle,
  ArrowUpRight,
} from 'lucide-react';
import { PyrowLoader } from '../ui/PyrowLoader';
import { supabase, QuotationRecord, InvoiceRecord } from '../../lib/supabase';
import {
  HrEmployee,
  HrTask,
  HrTaskDailyUpdate,
  HrTaskSubmission,
} from '../../lib/hrService';
import {
  ClientProjectRecord,
  ClientActivityLogRecord,
  ClientProjectPhase,
  ClientProjectStatus,
  ClientActivityEntryType,
  ClientActivityStatusTag,
  CLIENT_PHASE_LABELS,
  CLIENT_ENTRY_TYPE_LABELS,
  CLIENT_SERVICE_CATEGORIES,
  generateNextClientCode,
} from '../../lib/clientService';
import { confirmAction, showAlert } from '../../lib/sweetAlert';
import {
  cleanNumericInput,
  validateName,
  validateEmail,
  validatePhone,
  validateGSTIN,
  validateSingleUrl,
  validateDescriptiveText,
} from '../../lib/formValidation';
import { soundFX } from '../ui/sound-effects';

interface ClientProjectsTabProps {
  clients: ClientProjectRecord[];
  clientLogs: ClientActivityLogRecord[];
  hrEmployees: HrEmployee[];
  hrTasks: HrTask[];
  hrDailyUpdates: HrTaskDailyUpdate[];
  hrSubmissions: HrTaskSubmission[];
  quotations: QuotationRecord[];
  invoices: InvoiceRecord[];
  adminEmail: string;
  externalCreateSeed?: Partial<ClientProjectRecord> | null;
  onClearExternalSeed?: () => void;
  onRefresh: () => Promise<void>;
  onNavigateHrTasks: () => void;
}

const cleanMoneyInput = (raw: string): string => cleanNumericInput(raw, true);

const phaseBadgeClass = (phase: ClientProjectPhase): string => {
  switch (phase) {
    case 'live':
    case 'completed':
      return 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30';
    case 'testing':
      return 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border-cyan-500/30';
    case 'design':
      return 'bg-pink-500/15 text-pink-600 dark:text-pink-300 border-pink-500/30';
    case 'on_hold':
      return 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30';
    case 'discovery':
      return 'bg-slate-500/15 text-slate-600 dark:text-zinc-300 border-slate-500/30';
    default:
      return 'bg-violet-500/15 text-violet-600 dark:text-violet-300 border-violet-500/30';
  }
};

const statusBadgeClass = (status: ClientProjectStatus): string => {
  switch (status) {
    case 'completed':
      return 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30';
    case 'on_hold':
      return 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30';
    case 'archived':
      return 'bg-slate-500/15 text-slate-500 dark:text-zinc-400 border-slate-500/30';
    default:
      return 'bg-blue-500/15 text-blue-600 dark:text-blue-300 border-blue-500/30';
  }
};

export const ClientProjectsTab: React.FC<ClientProjectsTabProps> = ({
  clients,
  clientLogs,
  hrEmployees,
  hrTasks,
  hrDailyUpdates,
  hrSubmissions,
  quotations,
  invoices,
  adminEmail,
  externalCreateSeed,
  onClearExternalSeed,
  onRefresh,
  onNavigateHrTasks,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ClientProjectStatus>('all');
  const [phaseFilter, setPhaseFilter] = useState<'all' | ClientProjectPhase>('all');

  const [showModal, setShowModal] = useState(false);
  const [editingClient, setEditingClient] = useState<ClientProjectRecord | null>(null);
  const [activeClientId, setActiveClientId] = useState<string | null>(null);

  // Form State
  const [clientName, setClientName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [gstin, setGstin] = useState('');
  const [billingAddress, setBillingAddress] = useState('');
  const [projectName, setProjectName] = useState('');
  const [serviceCategory, setServiceCategory] = useState(CLIENT_SERVICE_CATEGORIES[0]);
  const [projectPhase, setProjectPhase] = useState<ClientProjectPhase>('development');
  const [status, setStatus] = useState<ClientProjectStatus>('active');
  const [contractValue, setContractValue] = useState('');
  const [advancePaid, setAdvancePaid] = useState('');
  const [accountManagerId, setAccountManagerId] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [targetLaunchDate, setTargetLaunchDate] = useState('');
  const [amcRenewalDate, setAmcRenewalDate] = useState('');
  const [stagingUrl, setStagingUrl] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [repoUrl, setRepoUrl] = useState('');
  const [scopeSummary, setScopeSummary] = useState('');
  const [notes, setNotes] = useState('');
  const [sourceEnquiryId, setSourceEnquiryId] = useState<string | null>(null);
  const [sourceQuotationId, setSourceQuotationId] = useState<string | null>(null);
  const [savingClient, setSavingClient] = useState(false);
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const markTouched = (field: string) =>
    setTouchedFields((prev) => (prev[field] ? prev : { ...prev, [field]: true }));

  const fieldErrors = useMemo(() => {
    const errs: Record<string, string> = {};
    const nameCheck = validateName(clientName);
    if (!nameCheck.isValid) errs.clientName = nameCheck.error || 'Enter a valid client name.';

    const compCheck = validateDescriptiveText(companyName, 'Company Name', { required: false, minLen: 2, maxLen: 100 });
    if (!compCheck.isValid) errs.companyName = compCheck.error || 'Invalid company name.';

    if (contactEmail.trim()) {
      const emailCheck = validateEmail(contactEmail, true);
      if (!emailCheck.isValid) errs.contactEmail = emailCheck.error || 'Enter a valid email address.';
    }

    if (contactPhone.trim()) {
      const phoneCheck = validatePhone(contactPhone);
      if (!phoneCheck.isValid) errs.contactPhone = phoneCheck.error || 'Enter a valid phone number.';
    }

    const gstinCheck = validateGSTIN(gstin);
    if (!gstinCheck.isValid) errs.gstin = gstinCheck.error || 'Invalid GSTIN format.';

    const projCheck = validateDescriptiveText(projectName, 'Project Title', { required: true, minLen: 2, maxLen: 120 });
    if (!projCheck.isValid) errs.projectName = projCheck.error || 'Enter a valid project title.';

    if (Number(contractValue) > 0 && Number(advancePaid) > Number(contractValue)) {
      errs.advancePaid = 'Advance Paid cannot exceed Contract Value.';
    }

    if (startDate && targetLaunchDate && targetLaunchDate < startDate) {
      errs.targetLaunchDate = 'Target Launch cannot be before Start Date.';
    }

    if (startDate && amcRenewalDate && amcRenewalDate < startDate) {
      errs.amcRenewalDate = 'AMC Renewal cannot be before Start Date.';
    }

    const stUrl = validateSingleUrl(stagingUrl, 'Staging URL');
    if (!stUrl.isValid) errs.stagingUrl = stUrl.error || 'Invalid URL.';

    const lvUrl = validateSingleUrl(liveUrl, 'Live URL');
    if (!lvUrl.isValid) errs.liveUrl = lvUrl.error || 'Invalid URL.';

    const rpUrl = validateSingleUrl(repoUrl, 'Repo / Drive URL');
    if (!rpUrl.isValid) errs.repoUrl = rpUrl.error || 'Invalid URL.';

    if (/[<>]/.test(scopeSummary)) errs.scopeSummary = 'HTML characters (< or >) are not allowed.';
    if (/[<>]/.test(billingAddress)) errs.billingAddress = 'HTML characters (< or >) are not allowed.';
    if (/[<>]/.test(notes)) errs.notes = 'HTML characters (< or >) are not allowed.';

    return errs;
  }, [
    clientName,
    companyName,
    contactEmail,
    contactPhone,
    gstin,
    projectName,
    contractValue,
    advancePaid,
    startDate,
    targetLaunchDate,
    amcRenewalDate,
    stagingUrl,
    liveUrl,
    repoUrl,
    scopeSummary,
    billingAddress,
    notes,
  ]);

  const getFieldError = (field: string, value?: string): string | undefined => {
    if (!fieldErrors[field]) return undefined;
    if (submitAttempted || touchedFields[field] || (value && value.trim().length > 0)) {
      return fieldErrors[field];
    }
    return undefined;
  };

  // Activity Log Composer State (inside Workspace Drawer)
  const [logEntryType, setLogEntryType] = useState<ClientActivityEntryType>('work_update');
  const [logTitle, setLogTitle] = useState('');
  const [logDetails, setLogDetails] = useState('');
  const [logStatusTag, setLogStatusTag] = useState<ClientActivityStatusTag>('logged');
  const [logFollowupDate, setLogFollowupDate] = useState('');
  const [savingLog, setSavingLog] = useState(false);

  const employeesMap = useMemo(() => {
    const m: Record<string, HrEmployee> = {};
    hrEmployees.forEach((e) => {
      m[e.id] = e;
    });
    return m;
  }, [hrEmployees]);

  const activeClient = useMemo(
    () => clients.find((c) => c.id === activeClientId) || null,
    [clients, activeClientId]
  );

  // Seed modal when triggered from Leads or Quotation Studio ("To Client Project")
  useEffect(() => {
    if (!externalCreateSeed) return;
    setEditingClient(null);
    setClientName(externalCreateSeed.client_name || '');
    setCompanyName(externalCreateSeed.company_name || '');
    setContactEmail(externalCreateSeed.contact_email || '');
    setContactPhone(externalCreateSeed.contact_phone || '');
    setGstin(externalCreateSeed.gstin || '');
    setBillingAddress(externalCreateSeed.billing_address || '');
    setProjectName(externalCreateSeed.project_name || '');
    setServiceCategory(externalCreateSeed.service_category || CLIENT_SERVICE_CATEGORIES[0]);
    setProjectPhase(externalCreateSeed.project_phase || 'discovery');
    setStatus('active');
    setContractValue(
      externalCreateSeed.contract_value && Number(externalCreateSeed.contract_value) > 0
        ? String(Math.round(Number(externalCreateSeed.contract_value)))
        : ''
    );
    setAdvancePaid('');
    setAccountManagerId('');
    setStartDate(new Date().toISOString().slice(0, 10));
    setTargetLaunchDate('');
    setAmcRenewalDate('');
    setStagingUrl('');
    setLiveUrl('');
    setRepoUrl('');
    setScopeSummary(externalCreateSeed.scope_summary || '');
    setNotes(externalCreateSeed.notes || '');
    setSourceEnquiryId(externalCreateSeed.source_enquiry_id || null);
    setSourceQuotationId(externalCreateSeed.source_quotation_id || null);
    setTouchedFields({});
    setSubmitAttempted(false);
    setShowModal(true);
    onClearExternalSeed?.();
  }, [externalCreateSeed]);

  const openCreateModal = () => {
    soundFX.playClick();
    setEditingClient(null);
    setClientName('');
    setCompanyName('');
    setContactEmail('');
    setContactPhone('');
    setGstin('');
    setBillingAddress('');
    setProjectName('');
    setServiceCategory(CLIENT_SERVICE_CATEGORIES[0]);
    setProjectPhase('development');
    setStatus('active');
    setContractValue('');
    setAdvancePaid('');
    setAccountManagerId('');
    setStartDate(new Date().toISOString().slice(0, 10));
    setTargetLaunchDate('');
    setAmcRenewalDate('');
    setStagingUrl('');
    setLiveUrl('');
    setRepoUrl('');
    setScopeSummary('');
    setNotes('');
    setSourceEnquiryId(null);
    setSourceQuotationId(null);
    setTouchedFields({});
    setSubmitAttempted(false);
    setShowModal(true);
  };

  const openEditModal = (c: ClientProjectRecord) => {
    soundFX.playClick();
    setEditingClient(c);
    setClientName(c.client_name || '');
    setCompanyName(c.company_name || '');
    setContactEmail(c.contact_email || '');
    setContactPhone(c.contact_phone || '');
    setGstin(c.gstin || '');
    setBillingAddress(c.billing_address || '');
    setProjectName(c.project_name || '');
    setServiceCategory(c.service_category || CLIENT_SERVICE_CATEGORIES[0]);
    setProjectPhase(c.project_phase || 'development');
    setStatus(c.status || 'active');
    setContractValue(Number(c.contract_value) > 0 ? String(Number(c.contract_value)) : '');
    setAdvancePaid(Number(c.advance_paid) > 0 ? String(Number(c.advance_paid)) : '');
    setAccountManagerId(c.account_manager_id || '');
    setStartDate(c.start_date || new Date().toISOString().slice(0, 10));
    setTargetLaunchDate(c.target_launch_date || '');
    setAmcRenewalDate(c.amc_renewal_date || '');
    setStagingUrl(c.staging_url || '');
    setLiveUrl(c.live_url || '');
    setRepoUrl(c.repo_or_drive_url || '');
    setScopeSummary(c.scope_summary || '');
    setNotes(c.notes || '');
    setSourceEnquiryId(c.source_enquiry_id || null);
    setSourceQuotationId(c.source_quotation_id || null);
    setTouchedFields({});
    setSubmitAttempted(false);
    setShowModal(true);
  };

  // Helper to match HR tasks linked to a client project (explicit ID or normalized project name)
  const getLinkedTasks = (client: ClientProjectRecord): HrTask[] => {
    const pName = client.project_name.trim().toLowerCase();
    const cName = (client.company_name || client.client_name).trim().toLowerCase();
    return hrTasks.filter(
      (t) =>
        t.client_project_id === client.id ||
        (!!t.project_name &&
          (t.project_name.trim().toLowerCase() === pName ||
            (cName.length >= 3 && t.project_name.trim().toLowerCase().includes(cName))))
    );
  };

  // Helper to match financial documents (quotations + invoices) for a client
  const getLinkedFinancials = (client: ClientProjectRecord) => {
    const email = (client.contact_email || '').trim().toLowerCase();
    const phoneDigits = (client.contact_phone || '').replace(/\D/g, '').slice(-10);
    const nameKey = client.client_name.trim().toLowerCase();
    const companyKey = (client.company_name || '').trim().toLowerCase();

    const matchesPerson = (recEmail?: string | null, recPhone?: string | null, recName?: string | null, recCompany?: string | null) => {
      if (email && recEmail && recEmail.trim().toLowerCase() === email) return true;
      if (phoneDigits.length >= 8 && recPhone && recPhone.replace(/\D/g, '').endsWith(phoneDigits)) return true;
      if (companyKey.length >= 3 && recCompany && recCompany.trim().toLowerCase() === companyKey) return true;
      if (nameKey.length >= 3 && recName && recName.trim().toLowerCase() === nameKey) return true;
      return false;
    };

    const linkedQuotes = quotations.filter(
      (q) => q.id === client.source_quotation_id || matchesPerson(q.client_email, q.client_phone, q.client_name, q.client_company)
    );
    const linkedInvoices = invoices.filter((inv) =>
      matchesPerson(inv.client_email, inv.client_phone, inv.client_name, inv.client_company)
    );
    const invoicedPaid = linkedInvoices
      .filter((i) => i.status === 'paid')
      .reduce((sum, i) => sum + Number(i.total_amount || 0), 0);

    return { linkedQuotes, linkedInvoices, invoicedPaid };
  };

  const filteredClients = useMemo(() => {
    const q = search.trim().toLowerCase();
    return clients.filter((c) => {
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (phaseFilter !== 'all' && c.project_phase !== phaseFilter) return false;
      if (q) {
        const hay = `${c.client_code} ${c.client_name} ${c.company_name || ''} ${c.project_name} ${c.contact_email || ''} ${c.contact_phone || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [clients, search, statusFilter, phaseFilter]);

  const kpis = useMemo(() => {
    const activeCount = clients.filter((c) => c.status === 'active').length;
    const totalContract = clients.reduce((s, c) => s + Number(c.contract_value || 0), 0);
    const totalCollected = clients.reduce((s, c) => {
      const fin = getLinkedFinancials(c);
      return s + Math.max(Number(c.advance_paid || 0), fin.invoicedPaid);
    }, 0);
    const linkedTaskCount = clients.reduce((sum, c) => sum + getLinkedTasks(c).filter((t) => t.status !== 'completed').length, 0);
    return { activeCount, totalContract, totalCollected, linkedTaskCount };
  }, [clients, invoices, hrTasks]);

  const handleSaveClient = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitAttempted(true);

    const firstError = Object.values(fieldErrors)[0];
    if (firstError) {
      await showAlert({ title: 'Please Check Form Fields', text: firstError, icon: 'warning' });
      return;
    }

    const nameCheck = validateName(clientName);
    const compCheck = validateDescriptiveText(companyName, 'Company Name', { required: false, minLen: 2, maxLen: 100 });
    const emailCheck = contactEmail.trim() ? validateEmail(contactEmail, true) : { isValid: true, cleanedValue: '' };
    const phoneCheck = contactPhone.trim() ? validatePhone(contactPhone) : { isValid: true, cleanedValue: '' };
    const gstinCheck = validateGSTIN(gstin);
    const projCheck = validateDescriptiveText(projectName, 'Project Title', { required: true, minLen: 2, maxLen: 120 });
    const stagingCheck = validateSingleUrl(stagingUrl, 'Staging URL');
    const liveCheck = validateSingleUrl(liveUrl, 'Live URL');
    const repoCheck = validateSingleUrl(repoUrl, 'Repo / Drive URL');

    setSavingClient(true);
    try {
      const payload = {
        client_name: nameCheck.cleanedValue || clientName.trim(),
        company_name: compCheck.cleanedValue || null,
        contact_email: emailCheck.cleanedValue || null,
        contact_phone: phoneCheck.cleanedValue || null,
        gstin: gstinCheck.cleanedValue || null,
        billing_address: billingAddress.trim() || null,
        project_name: projCheck.cleanedValue || projectName.trim(),
        service_category: serviceCategory,
        scope_summary: scopeSummary.trim() || null,
        project_phase: projectPhase,
        status,
        contract_value: Number(contractValue) || 0,
        advance_paid: Number(advancePaid) || 0,
        account_manager_id: accountManagerId || null,
        start_date: startDate || null,
        target_launch_date: targetLaunchDate || null,
        amc_renewal_date: amcRenewalDate || null,
        staging_url: stagingCheck.cleanedValue || null,
        live_url: liveCheck.cleanedValue || null,
        repo_or_drive_url: repoCheck.cleanedValue || null,
        notes: notes.trim() || null,
        source_enquiry_id: sourceEnquiryId,
        source_quotation_id: sourceQuotationId,
        updated_at: new Date().toISOString(),
      };

      if (editingClient) {
        const { error } = await supabase.from('client_projects').update(payload).eq('id', editingClient.id);
        if (error) throw error;
        await showAlert({ title: 'Client Updated', text: `${editingClient.client_code} (${payload.project_name}) saved.`, icon: 'success' });
      } else {
        const clientCode = generateNextClientCode(clients);
        const { data: inserted, error } = await supabase
          .from('client_projects')
          .insert([{ ...payload, client_code: clientCode }])
          .select()
          .single();
        if (error) throw error;

        if (inserted) {
          await supabase.from('client_activity_logs').insert([
            {
              client_project_id: inserted.id,
              entry_type: 'milestone',
              title: 'Client Project Created',
              details: `Onboarded ${payload.company_name || payload.client_name} for "${payload.project_name}" (${CLIENT_PHASE_LABELS[projectPhase]}).`,
              status_tag: 'logged',
              created_by_email: adminEmail,
            },
          ]);
        }
        soundFX.playChime();
        await showAlert({ title: 'Client Onboarded ✓', text: `${clientCode} created and ready for live work tracking.`, icon: 'success' });
      }
      setShowModal(false);
      setEditingClient(null);
      await onRefresh();
    } catch (err: any) {
      await showAlert({ title: 'Save Failed', text: err?.message || 'Unable to save client record', icon: 'error' });
    } finally {
      setSavingClient(false);
    }
  };

  const handleDeleteClient = async (client: ClientProjectRecord) => {
    const ok = await confirmAction({
      title: `Delete ${client.client_code}?`,
      text: `Permanently delete client project "${client.project_name}" (${client.company_name || client.client_name}) and its activity logs?`,
      confirmButtonText: 'Delete Client',
      danger: true,
    });
    if (!ok) return;

    const { error } = await supabase.from('client_projects').delete().eq('id', client.id);
    if (error) {
      await showAlert({ title: 'Delete Failed', text: error.message, icon: 'error' });
      return;
    }
    if (activeClientId === client.id) setActiveClientId(null);
    await onRefresh();
  };

  const handleAddActivityLog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeClient) return;
    const cleanLogTitle = logTitle.trim();
    const cleanLogDetails = logDetails.trim();
    if (cleanLogTitle.length < 3 || cleanLogTitle.length > 150 || /[<>]/.test(cleanLogTitle)) {
      await showAlert({ title: 'Invalid Title', text: 'Update title must be 3-150 characters without < or >.', icon: 'warning' });
      return;
    }
    if (cleanLogDetails.length < 5 || /[<>]/.test(cleanLogDetails)) {
      await showAlert({ title: 'Invalid Details', text: 'Please enter at least 5 characters for update details.', icon: 'warning' });
      return;
    }
    setSavingLog(true);
    try {
      const { error } = await supabase.from('client_activity_logs').insert([
        {
          client_project_id: activeClient.id,
          entry_type: logEntryType,
          title: cleanLogTitle,
          details: cleanLogDetails,
          status_tag: logStatusTag,
          next_followup_date: logFollowupDate || null,
          created_by_email: adminEmail,
        },
      ]);
      if (error) throw error;
      soundFX.playChime();
      setLogTitle('');
      setLogDetails('');
      setLogFollowupDate('');
      await onRefresh();
    } catch (err: any) {
      await showAlert({ title: 'Log Error', text: err?.message || 'Could not add activity update', icon: 'error' });
    } finally {
      setSavingLog(false);
    }
  };

  const handleToggleLogResolved = async (log: ClientActivityLogRecord) => {
    const nextTag: ClientActivityStatusTag = log.status_tag === 'resolved' ? 'in_progress' : 'resolved';
    const { error } = await supabase
      .from('client_activity_logs')
      .update({ status_tag: nextTag })
      .eq('id', log.id);
    if (!error) await onRefresh();
  };

  const handleDeleteLog = async (logId: string) => {
    const { error } = await supabase.from('client_activity_logs').delete().eq('id', logId);
    if (!error) await onRefresh();
  };

  return (
    <div className="space-y-4">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 shadow-sm">
          <div className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">Active Client Projects</div>
          <div className="text-2xl sm:text-3xl font-black font-display text-violet-500 mt-1 tabular-nums">{kpis.activeCount}</div>
          <div className="text-[10px] font-mono text-slate-400 mt-1">{clients.length} total clients tracked</div>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 shadow-sm">
          <div className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">Contract Pipeline Value</div>
          <div className="text-2xl sm:text-3xl font-black font-display text-blue-500 mt-1 tabular-nums">
            ₹{kpis.totalContract.toLocaleString('en-IN')}
          </div>
          <div className="text-[10px] font-mono text-slate-400 mt-1">Across all client deals</div>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 shadow-sm">
          <div className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">Collected / Advance Paid</div>
          <div className="text-2xl sm:text-3xl font-black font-display text-emerald-500 mt-1 tabular-nums">
            ₹{kpis.totalCollected.toLocaleString('en-IN')}
          </div>
          <div className="text-[10px] font-mono text-slate-400 mt-1">
            Balance: ₹{Math.max(0, kpis.totalContract - kpis.totalCollected).toLocaleString('en-IN')}
          </div>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 shadow-sm">
          <div className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">Live HR Tasks Running</div>
          <div className="text-2xl sm:text-3xl font-black font-display text-amber-500 mt-1 tabular-nums">{kpis.linkedTaskCount}</div>
          <div className="text-[10px] font-mono text-slate-400 mt-1">Synced live from /hr portal</div>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="p-3.5 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[210px]">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search client code, company, project, phone..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono focus:outline-none focus:border-violet-500"
            />
          </div>

          <select
            value={phaseFilter}
            onChange={(e) => setPhaseFilter(e.target.value as any)}
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-xs font-mono"
          >
            <option value="all">All Phases</option>
            {Object.entries(CLIENT_PHASE_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-xs font-mono"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="on_hold">On Hold</option>
            <option value="completed">Completed</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:brightness-110 text-white text-xs font-mono font-bold flex items-center gap-1.5 shadow-lg shadow-violet-600/25 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Client Project</span>
        </button>
      </div>

      {/* Client Project Grid */}
      {filteredClients.length === 0 ? (
        <div className="p-8 text-center rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 space-y-2.5">
          <div className="w-11 h-11 rounded-2xl bg-violet-500/10 text-violet-500 flex items-center justify-center mx-auto">
            <Briefcase className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold font-display">No Client Projects Yet</h3>
          <p className="text-xs font-mono text-slate-500 dark:text-zinc-400 max-w-md mx-auto">
            Store client contact details, active project scope, live `/hr` team progress, meeting notes, and linked invoices in one workspace.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-mono font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create First Client</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          {filteredClients.map((c) => {
            const linkedTasks = getLinkedTasks(c);
            const doneTasks = linkedTasks.filter((t) => t.status === 'completed').length;
            const reviewTasks = linkedTasks.filter((t) => t.status === 'pending_review').length;
            const pct = linkedTasks.length > 0 ? Math.round((doneTasks / linkedTasks.length) * 100) : 0;
            const logsCount = clientLogs.filter((l) => l.client_project_id === c.id).length;
            const fin = getLinkedFinancials(c);
            const collected = Math.max(Number(c.advance_paid || 0), fin.invoicedPaid);
            const balance = Math.max(0, Number(c.contract_value || 0) - collected);

            return (
              <div
                key={c.id}
                className="p-4 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 hover:border-violet-500/40 transition-colors flex flex-col justify-between space-y-3"
              >
                <div
                  onClick={() => setActiveClientId(c.id)}
                  className="space-y-3 cursor-pointer group"
                >
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded bg-violet-500/15 text-violet-600 dark:text-violet-300 text-[11px] font-mono font-bold">
                        {c.client_code}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border ${statusBadgeClass(c.status)}`}>
                        {c.status.replace('_', ' ')}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border ${phaseBadgeClass(c.project_phase)}`}>
                        {CLIENT_PHASE_LABELS[c.project_phase]}
                      </span>
                    </div>
                    {logsCount > 0 && (
                      <span className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">
                        {logsCount} update{logsCount > 1 ? 's' : ''}
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-base font-bold font-display group-hover:text-violet-500 transition-colors">
                      {c.project_name}
                    </h3>
                    <div className="text-xs font-mono text-slate-600 dark:text-zinc-300 mt-0.5">
                      <strong>{c.company_name || c.client_name}</strong>
                      {c.company_name ? ` (${c.client_name})` : ''} • {c.service_category}
                    </div>
                    {c.scope_summary && (
                      <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1.5 line-clamp-2">{c.scope_summary}</p>
                    )}
                  </div>

                  {/* Live HR Delivery Progress Bar */}
                  <div className="p-3 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/10 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="font-bold text-violet-600 dark:text-violet-300">
                        Live /hr Work: {doneTasks}/{linkedTasks.length} Tasks Done
                        {reviewTasks > 0 ? ` • ${reviewTasks} Waiting Review` : ''}
                      </span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">{pct}%</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-violet-500 to-emerald-500 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-[11px] font-mono pt-1 tabular-nums">
                    <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03]">
                      <div className="text-slate-400 text-[10px]">Contract</div>
                      <div className="font-bold">₹{Number(c.contract_value || 0).toLocaleString('en-IN')}</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-emerald-500/10">
                      <div className="text-emerald-600 dark:text-emerald-300 text-[10px]">Collected</div>
                      <div className="font-bold text-emerald-600 dark:text-emerald-400">₹{collected.toLocaleString('en-IN')}</div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-amber-500/10">
                      <div className="text-amber-600 dark:text-amber-300 text-[10px]">Balance</div>
                      <div className="font-bold text-amber-600 dark:text-amber-400">₹{balance.toLocaleString('en-IN')}</div>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-white/10 flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 text-[11px] font-mono text-slate-500 dark:text-zinc-400">
                    {c.account_manager_id && employeesMap[c.account_manager_id] && (
                      <span>Lead: {employeesMap[c.account_manager_id].full_name}</span>
                    )}
                    {c.target_launch_date && <span>• Target: {c.target_launch_date}</span>}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setActiveClientId(c.id)}
                      className="px-3 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-mono font-bold cursor-pointer"
                    >
                      Open Workspace
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(c)}
                      className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 cursor-pointer"
                      title="Edit Client"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-violet-500" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteClient(c)}
                      className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 cursor-pointer"
                      title="Delete Client"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CLIENT WORKSPACE & LIVE DELIVERY DRAWER */}
      <AnimatePresence>
        {activeClient && (
          <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/75 backdrop-blur-sm">
            <div className="fixed inset-0" onClick={() => setActiveClientId(null)} />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="relative w-full max-w-3xl h-full bg-white dark:bg-[#0b0818] border-l border-slate-200 dark:border-white/10 p-6 sm:p-8 overflow-y-auto z-10 text-slate-900 dark:text-white space-y-6"
            >
              {/* Drawer Header */}
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-white/10">
                <div>
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="px-2 py-0.5 rounded bg-violet-500/15 text-violet-600 dark:text-violet-300 text-[11px] font-mono font-bold">
                      {activeClient.client_code}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border ${statusBadgeClass(activeClient.status)}`}>
                      {activeClient.status}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border ${phaseBadgeClass(activeClient.project_phase)}`}>
                      {CLIENT_PHASE_LABELS[activeClient.project_phase]}
                    </span>
                  </div>
                  <h2 className="text-xl font-bold font-display">{activeClient.project_name}</h2>
                  <p className="text-xs font-mono text-slate-500 dark:text-zinc-400 mt-0.5">
                    {activeClient.company_name ? `${activeClient.company_name} • ` : ''}
                    {activeClient.client_name} • {activeClient.service_category}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditModal(activeClient)}
                    className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-slate-200 text-xs font-mono font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-violet-500" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveClientId(null)}
                    className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/5 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Client Details + Project Links */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 space-y-2 text-xs font-mono">
                  <div className="text-[10px] uppercase tracking-wider font-bold text-slate-400">Client Contact &amp; Billing</div>
                  {activeClient.contact_email && (
                    <div className="flex items-center gap-2 truncate">
                      <Mail className="w-3.5 h-3.5 text-violet-500 shrink-0" />
                      <a href={`mailto:${activeClient.contact_email}`} className="hover:underline truncate">
                        {activeClient.contact_email}
                      </a>
                    </div>
                  )}
                  {activeClient.contact_phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>{activeClient.contact_phone}</span>
                      <a
                        href={`https://wa.me/${activeClient.contact_phone.replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-auto px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 text-[10px] font-bold hover:underline"
                      >
                        WhatsApp ↗
                      </a>
                    </div>
                  )}
                  {activeClient.gstin && <div>GSTIN: <strong>{activeClient.gstin}</strong></div>}
                  {activeClient.billing_address && (
                    <div className="text-slate-500 dark:text-zinc-400 text-[11px]">{activeClient.billing_address}</div>
                  )}
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 space-y-2 text-xs font-mono">
                  <div className="text-[10px] uppercase tracking-wider font-bold text-slate-400">Dates &amp; Environment Links</div>
                  <div>Start: <strong>{activeClient.start_date || '—'}</strong> • Target Launch: <strong>{activeClient.target_launch_date || '—'}</strong></div>
                  {activeClient.amc_renewal_date && (
                    <div>AMC Renewal: <strong className="text-amber-500">{activeClient.amc_renewal_date}</strong></div>
                  )}
                  <div className="flex flex-wrap gap-2 pt-1">
                    {activeClient.staging_url && (
                      <a
                        href={activeClient.staging_url.startsWith('http') ? activeClient.staging_url : `https://${activeClient.staging_url}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-300 text-[11px] hover:underline"
                      >
                        <Globe className="w-3 h-3" />
                        <span>Staging</span>
                      </a>
                    )}
                    {activeClient.live_url && (
                      <a
                        href={activeClient.live_url.startsWith('http') ? activeClient.live_url : `https://${activeClient.live_url}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 text-[11px] hover:underline"
                      >
                        <ArrowUpRight className="w-3 h-3" />
                        <span>Live Site</span>
                      </a>
                    )}
                    {activeClient.repo_or_drive_url && (
                      <a
                        href={activeClient.repo_or_drive_url.startsWith('http') ? activeClient.repo_or_drive_url : `https://${activeClient.repo_or_drive_url}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-violet-500/10 text-violet-600 dark:text-violet-300 text-[11px] hover:underline"
                      >
                        <FolderGit2 className="w-3 h-3" />
                        <span>Repo / Drive</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>

              {(activeClient.scope_summary || activeClient.notes) && (
                <div className="p-4 rounded-2xl bg-violet-500/[0.05] border border-violet-500/20 space-y-1.5 text-xs">
                  <div className="font-mono font-bold text-violet-600 dark:text-violet-300 text-[11px] uppercase">Project Scope &amp; Internal Brief</div>
                  {activeClient.scope_summary && <p className="whitespace-pre-wrap">{activeClient.scope_summary}</p>}
                  {activeClient.notes && (
                    <p className="text-slate-500 dark:text-zinc-400 font-mono text-[11px] pt-1 border-t border-violet-500/15">
                      Notes: {activeClient.notes}
                    </p>
                  )}
                </div>
              )}

              {/* Linked Financial Documents (Quotes & Invoices) */}
              {(() => {
                const fin = getLinkedFinancials(activeClient);
                const collected = Math.max(Number(activeClient.advance_paid || 0), fin.invoicedPaid);
                const balance = Math.max(0, Number(activeClient.contract_value || 0) - collected);
                return (
                  <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-white/10">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                        Billing &amp; Financial Snapshot
                      </h4>
                      <div className="text-xs font-mono">
                        Contract: <strong>₹{Number(activeClient.contract_value || 0).toLocaleString('en-IN')}</strong> •{' '}
                        <span className="text-emerald-500 font-bold">Paid: ₹{collected.toLocaleString('en-IN')}</span> •{' '}
                        <span className="text-amber-500 font-bold">Due: ₹{balance.toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                    {(fin.linkedQuotes.length > 0 || fin.linkedInvoices.length > 0) ? (
                      <div className="flex flex-wrap gap-2">
                        {fin.linkedQuotes.map((q) => (
                          <div
                            key={q.id || q.quote_number}
                            className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 text-[11px] font-mono flex items-center gap-2"
                          >
                            <FileText className="w-3.5 h-3.5 text-violet-500" />
                            <span>{q.quote_number}</span>
                            <span className="font-bold">₹{Number(q.total_amount).toLocaleString('en-IN')}</span>
                            <span className="uppercase text-[10px] px-1.5 py-0.5 rounded bg-violet-500/15 text-violet-500">{q.status}</span>
                          </div>
                        ))}
                        {fin.linkedInvoices.map((inv) => (
                          <div
                            key={inv.id || inv.invoice_number}
                            className="px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/10 text-[11px] font-mono flex items-center gap-2"
                          >
                            <Receipt className="w-3.5 h-3.5 text-emerald-500" />
                            <span>{inv.invoice_number}</span>
                            <span className="font-bold">₹{Number(inv.total_amount).toLocaleString('en-IN')}</span>
                            <span
                              className={`uppercase text-[10px] px-1.5 py-0.5 rounded font-bold ${
                                inv.status === 'paid'
                                  ? 'bg-emerald-500/15 text-emerald-500'
                                  : 'bg-amber-500/15 text-amber-500'
                              }`}
                            >
                              {inv.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs font-mono text-slate-400">
                        No linked quotations or GST invoices matched yet (auto-matches by client email, phone, company, or quotation link).
                      </p>
                    )}
                  </div>
                );
              })()}

              {/* Live /hr Work Progress & Team Updates */}
              {(() => {
                const tasks = getLinkedTasks(activeClient);
                return (
                  <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-white/10">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                        Live /hr Work &amp; Team Progress ({tasks.length} Tasks)
                      </h4>
                      <button
                        type="button"
                        onClick={onNavigateHrTasks}
                        className="text-xs font-mono font-bold text-violet-500 hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <span>Manage in /hr Tasks</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    </div>

                    {tasks.length === 0 ? (
                      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-dashed border-slate-300 dark:border-white/15 text-xs font-mono text-slate-500 dark:text-zinc-400">
                        No `/hr` tasks linked yet. In `/hr`, assign a task and select <strong>{activeClient.project_name}</strong> from the Client Project dropdown to see live progress &amp; proof images here.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {tasks.map((t) => {
                          const assignee = employeesMap[t.assigned_to];
                          const updates = hrDailyUpdates.filter((u) => u.task_id === t.id);
                          const latestUpdate = updates.length > 0 ? updates[updates.length - 1] : null;
                          const subs = hrSubmissions.filter((s) => s.task_id === t.id);
                          const proofImgs = subs
                            .flatMap((s) => s.files || [])
                            .filter((f) => /^https?:\/\//i.test(f.path) && (f.type?.startsWith('image/') || /\.(png|jpe?g|gif|webp|avif)$/i.test(f.name || f.path)));

                          return (
                            <div
                              key={t.id}
                              className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 space-y-2"
                            >
                              <div className="flex items-center justify-between gap-2 flex-wrap">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-[11px] font-mono font-bold text-violet-500">{t.task_code}</span>
                                  <span className="text-sm font-bold">{t.title}</span>
                                </div>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                                    t.status === 'completed'
                                      ? 'bg-emerald-500/15 text-emerald-500'
                                      : t.status === 'pending_review'
                                        ? 'bg-violet-500/15 text-violet-500'
                                        : 'bg-blue-500/15 text-blue-500'
                                  }`}
                                >
                                  {t.status.replace('_', ' ')} ({t.status === 'completed' ? 100 : t.progress_percent ?? 0}%)
                                </span>
                              </div>
                              <div className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">
                                Assigned to <strong>{assignee?.full_name || 'Staff'}</strong> • {updates.length} daily log(s) • {subs.length} submission(s)
                              </div>
                              {latestUpdate && (
                                <div className="p-2.5 rounded-xl bg-white dark:bg-[#0c091a] border border-slate-200/80 dark:border-white/10 text-xs">
                                  <span className="font-mono font-bold text-blue-500">Latest Day {latestUpdate.day_number}: </span>
                                  <span>{latestUpdate.update_note}</span>
                                </div>
                              )}
                              {proofImgs.length > 0 && (
                                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 pt-1">
                                  {proofImgs.slice(0, 4).map((img, i) => (
                                    <a
                                      key={i}
                                      href={img.path}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="block aspect-video rounded-lg overflow-hidden border border-slate-200 dark:border-white/10"
                                      title={img.name}
                                    >
                                      <img src={img.path} alt={img.name} className="w-full h-full object-cover" loading="lazy" />
                                    </a>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Client Activity Timeline & Meeting Notes */}
              <div className="space-y-4 pt-3 border-t border-slate-200 dark:border-white/10">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-violet-500" />
                  <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    Client Updates, Meetings &amp; Change Requests Log
                  </h4>
                </div>

                {/* Add New Log Form */}
                <form
                  onSubmit={handleAddActivityLog}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <select
                      value={logEntryType}
                      onChange={(e) => setLogEntryType(e.target.value as ClientActivityEntryType)}
                      className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-xs font-mono"
                    >
                      {Object.entries(CLIENT_ENTRY_TYPE_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                    <select
                      value={logStatusTag}
                      onChange={(e) => setLogStatusTag(e.target.value as ClientActivityStatusTag)}
                      className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-xs font-mono"
                    >
                      <option value="logged">Logged</option>
                      <option value="in_progress">In Progress</option>
                      <option value="action_needed">Action Needed</option>
                      <option value="resolved">Resolved ✓</option>
                    </select>
                    <input
                      type="date"
                      value={logFollowupDate}
                      onChange={(e) => setLogFollowupDate(e.target.value)}
                      title="Optional next follow-up date"
                      className="px-3 py-2 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono"
                    />
                  </div>
                  <input
                    required
                    type="text"
                    value={logTitle}
                    onChange={(e) => setLogTitle(e.target.value)}
                    placeholder="Title (e.g., Client demo completed / Requested dashboard changes)..."
                    className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm focus:outline-none focus:border-violet-500"
                  />
                  <textarea
                    required
                    rows={2}
                    value={logDetails}
                    onChange={(e) => setLogDetails(e.target.value)}
                    placeholder="What happened, client feedback, next action items..."
                    className="w-full px-3.5 py-2 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs focus:outline-none focus:border-violet-500"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={savingLog}
                      className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {savingLog ? <PyrowLoader size="xs" /> : <Plus className="w-3.5 h-3.5" />}
                      <span>Log Client Update</span>
                    </button>
                  </div>
                </form>

                {/* Log Timeline */}
                {(() => {
                  const logs = clientLogs.filter((l) => l.client_project_id === activeClient.id);
                  if (logs.length === 0) {
                    return (
                      <div className="text-center py-6 text-xs font-mono text-slate-400">
                        No client log entries recorded yet.
                      </div>
                    );
                  }
                  return (
                    <div className="space-y-2.5">
                      {logs.map((lg) => (
                        <div
                          key={lg.id}
                          className="p-4 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 space-y-1.5"
                        >
                          <div className="flex items-start justify-between gap-2 flex-wrap">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="px-2 py-0.5 rounded bg-violet-500/15 text-violet-600 dark:text-violet-300 text-[10px] font-mono font-bold uppercase">
                                {CLIENT_ENTRY_TYPE_LABELS[lg.entry_type]}
                              </span>
                              <span className="font-bold text-sm">{lg.title}</span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                                  lg.status_tag === 'resolved'
                                    ? 'bg-emerald-500/15 text-emerald-500'
                                    : lg.status_tag === 'action_needed'
                                      ? 'bg-rose-500/15 text-rose-500'
                                      : 'bg-blue-500/15 text-blue-500'
                                }`}
                              >
                                {lg.status_tag.replace('_', ' ')}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleToggleLogResolved(lg)}
                                className="px-2 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 text-[10px] font-mono font-bold cursor-pointer"
                              >
                                {lg.status_tag === 'resolved' ? 'Reopen' : 'Resolve ✓'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteLog(lg.id)}
                                className="p-1 rounded-lg bg-rose-500/10 text-rose-500 cursor-pointer"
                                title="Delete log"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-zinc-300 whitespace-pre-wrap">{lg.details}</p>
                          <div className="text-[10px] font-mono text-slate-400 flex items-center gap-3 flex-wrap">
                            <span>{new Date(lg.created_at).toLocaleString()}</span>
                            {lg.next_followup_date && (
                              <span className="text-amber-500 font-bold">Follow-up: {lg.next_followup_date}</span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ADD / EDIT CLIENT PROJECT MODAL */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <div className="fixed inset-0" onClick={() => !savingClient && setShowModal(false)} />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="relative w-full max-w-2xl rounded-2xl bg-white dark:bg-[#0d0d14] border border-slate-200 dark:border-white/10 shadow-2xl p-5 sm:p-6 z-10 max-h-[92vh] overflow-y-auto text-slate-900 dark:text-white"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-violet-500/15 text-violet-500">
                    <Building className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold font-display">
                      {editingClient ? `Edit ${editingClient.client_code}` : 'Add Client & Project Record'}
                    </h3>
                    <p className="text-xs font-mono text-slate-500 dark:text-zinc-400">
                      Central client CRM, deliverables &amp; billing tracker
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/5 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form noValidate onSubmit={handleSaveClient} className="space-y-3 mt-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-start">
                  <div>
                    <label className="block text-xs font-mono font-bold mb-1">Client Contact Name *</label>
                    <input
                      required
                      type="text"
                      value={clientName}
                      onChange={(e) => {
                        setClientName(e.target.value);
                        markTouched('clientName');
                      }}
                      onBlur={() => markTouched('clientName')}
                      placeholder="e.g., Karthik Nair"
                      className={`w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border text-sm focus:outline-none ${
                        getFieldError('clientName', clientName)
                          ? 'border-rose-500 focus:border-rose-500'
                          : 'border-slate-200 dark:border-white/10 focus:border-violet-500'
                      }`}
                    />
                    {getFieldError('clientName', clientName) && (
                      <p className="text-[11px] font-mono text-rose-500 mt-1">{getFieldError('clientName', clientName)}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-mono font-bold mb-1">Company / Brand Name</label>
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => {
                        setCompanyName(e.target.value);
                        markTouched('companyName');
                      }}
                      onBlur={() => markTouched('companyName')}
                      placeholder="e.g., Nova Retail Pvt Ltd"
                      className={`w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border text-sm focus:outline-none ${
                        getFieldError('companyName', companyName)
                          ? 'border-rose-500 focus:border-rose-500'
                          : 'border-slate-200 dark:border-white/10 focus:border-violet-500'
                      }`}
                    />
                    {getFieldError('companyName', companyName) && (
                      <p className="text-[11px] font-mono text-rose-500 mt-1">{getFieldError('companyName', companyName)}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 items-start">
                  <div>
                    <label className="block text-xs font-mono font-bold mb-1">Email</label>
                    <input
                      type="text"
                      inputMode="email"
                      value={contactEmail}
                      onChange={(e) => {
                        setContactEmail(e.target.value);
                        markTouched('contactEmail');
                      }}
                      onBlur={() => markTouched('contactEmail')}
                      placeholder="client@company.com"
                      className={`w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border text-xs font-mono focus:outline-none ${
                        getFieldError('contactEmail', contactEmail)
                          ? 'border-rose-500 focus:border-rose-500'
                          : 'border-slate-200 dark:border-white/10 focus:border-violet-500'
                      }`}
                    />
                    {getFieldError('contactEmail', contactEmail) && (
                      <p className="text-[11px] font-mono text-rose-500 mt-1">{getFieldError('contactEmail', contactEmail)}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-mono font-bold mb-1">Phone / WhatsApp</label>
                    <input
                      type="text"
                      inputMode="tel"
                      value={contactPhone}
                      onChange={(e) => {
                        setContactPhone(e.target.value);
                        markTouched('contactPhone');
                      }}
                      onBlur={() => markTouched('contactPhone')}
                      placeholder="+91 98765 43210"
                      className={`w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border text-xs font-mono focus:outline-none ${
                        getFieldError('contactPhone', contactPhone)
                          ? 'border-rose-500 focus:border-rose-500'
                          : 'border-slate-200 dark:border-white/10 focus:border-violet-500'
                      }`}
                    />
                    {getFieldError('contactPhone', contactPhone) && (
                      <p className="text-[11px] font-mono text-rose-500 mt-1">{getFieldError('contactPhone', contactPhone)}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-mono font-bold mb-1">GSTIN (Optional)</label>
                    <input
                      type="text"
                      maxLength={15}
                      value={gstin}
                      onChange={(e) => {
                        setGstin(e.target.value.toUpperCase());
                        markTouched('gstin');
                      }}
                      onBlur={() => markTouched('gstin')}
                      placeholder="33AABCP1234K1Z5"
                      className={`w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border text-xs font-mono uppercase focus:outline-none ${
                        getFieldError('gstin', gstin)
                          ? 'border-rose-500 focus:border-rose-500'
                          : 'border-slate-200 dark:border-white/10 focus:border-violet-500'
                      }`}
                    />
                    {getFieldError('gstin', gstin) && (
                      <p className="text-[11px] font-mono text-rose-500 mt-1">{getFieldError('gstin', gstin)}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-start">
                  <div>
                    <label className="block text-xs font-mono font-bold mb-1">Project Title *</label>
                    <input
                      required
                      type="text"
                      value={projectName}
                      onChange={(e) => {
                        setProjectName(e.target.value);
                        markTouched('projectName');
                      }}
                      onBlur={() => markTouched('projectName')}
                      placeholder="e.g., Custom ERP + POS Rollout"
                      className={`w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border text-sm focus:outline-none ${
                        getFieldError('projectName', projectName)
                          ? 'border-rose-500 focus:border-rose-500'
                          : 'border-slate-200 dark:border-white/10 focus:border-violet-500'
                      }`}
                    />
                    {getFieldError('projectName', projectName) && (
                      <p className="text-[11px] font-mono text-rose-500 mt-1">{getFieldError('projectName', projectName)}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-mono font-bold mb-1">Service Category</label>
                    <select
                      value={serviceCategory}
                      onChange={(e) => setServiceCategory(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-xs font-mono"
                    >
                      {CLIENT_SERVICE_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 items-start">
                  <div>
                    <label className="block text-xs font-mono font-bold mb-1">Current Phase</label>
                    <select
                      value={projectPhase}
                      onChange={(e) => setProjectPhase(e.target.value as ClientProjectPhase)}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-xs font-mono"
                    >
                      {Object.entries(CLIENT_PHASE_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-mono font-bold mb-1">Status</label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as ClientProjectStatus)}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-xs font-mono"
                    >
                      <option value="active">Active</option>
                      <option value="on_hold">On Hold</option>
                      <option value="completed">Completed</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-mono font-bold mb-1">Account / Project Lead</label>
                    <select
                      value={accountManagerId}
                      onChange={(e) => setAccountManagerId(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-xs font-mono"
                    >
                      <option value="">Founder / Unassigned</option>
                      {hrEmployees
                        .filter((e) => e.status === 'active')
                        .map((emp) => (
                          <option key={emp.id} value={emp.id}>
                            {emp.full_name} ({emp.role.toUpperCase()})
                          </option>
                        ))}
                    </select>
                  </div>
                </div>

                {/* Financials Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-start">
                  <div>
                    <label className="block text-xs font-mono font-bold mb-1">Contract Value (₹)</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={contractValue}
                      onChange={(e) => setContractValue(cleanMoneyInput(e.target.value))}
                      placeholder="e.g., 150000"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono font-bold mb-1">Advance Paid (₹)</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={advancePaid}
                      onChange={(e) => {
                        setAdvancePaid(cleanMoneyInput(e.target.value));
                        markTouched('advancePaid');
                      }}
                      placeholder="0"
                      className={`w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border text-xs font-mono focus:outline-none ${
                        getFieldError('advancePaid', advancePaid)
                          ? 'border-rose-500 focus:border-rose-500'
                          : 'border-slate-200 dark:border-white/10 focus:border-violet-500'
                      }`}
                    />
                    {getFieldError('advancePaid', advancePaid) && (
                      <p className="text-[11px] font-mono text-rose-500 mt-1">{getFieldError('advancePaid', advancePaid)}</p>
                    )}
                  </div>
                </div>

                {/* Dates Row */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 items-start">
                  <div>
                    <label className="block text-xs font-mono font-bold mb-1">Start Date</label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono font-bold mb-1">Target Launch</label>
                    <input
                      type="date"
                      value={targetLaunchDate}
                      onChange={(e) => {
                        setTargetLaunchDate(e.target.value);
                        markTouched('targetLaunchDate');
                      }}
                      className={`w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border text-xs font-mono focus:outline-none ${
                        getFieldError('targetLaunchDate', targetLaunchDate)
                          ? 'border-rose-500 focus:border-rose-500'
                          : 'border-slate-200 dark:border-white/10 focus:border-violet-500'
                      }`}
                    />
                    {getFieldError('targetLaunchDate', targetLaunchDate) && (
                      <p className="text-[11px] font-mono text-rose-500 mt-1">{getFieldError('targetLaunchDate', targetLaunchDate)}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-mono font-bold mb-1">AMC Renewal</label>
                    <input
                      type="date"
                      value={amcRenewalDate}
                      onChange={(e) => {
                        setAmcRenewalDate(e.target.value);
                        markTouched('amcRenewalDate');
                      }}
                      className={`w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border text-xs font-mono focus:outline-none ${
                        getFieldError('amcRenewalDate', amcRenewalDate)
                          ? 'border-rose-500 focus:border-rose-500'
                          : 'border-slate-200 dark:border-white/10 focus:border-violet-500'
                      }`}
                    />
                    {getFieldError('amcRenewalDate', amcRenewalDate) && (
                      <p className="text-[11px] font-mono text-rose-500 mt-1">{getFieldError('amcRenewalDate', amcRenewalDate)}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 items-start">
                  <div>
                    <label className="block text-[11px] font-mono font-bold mb-1">Staging / Preview URL</label>
                    <input
                      type="text"
                      value={stagingUrl}
                      onChange={(e) => {
                        setStagingUrl(e.target.value);
                        markTouched('stagingUrl');
                      }}
                      onBlur={() => markTouched('stagingUrl')}
                      placeholder="https://staging..."
                      className={`w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border text-xs font-mono focus:outline-none ${
                        getFieldError('stagingUrl', stagingUrl)
                          ? 'border-rose-500 focus:border-rose-500'
                          : 'border-slate-200 dark:border-white/10 focus:border-violet-500'
                      }`}
                    />
                    {getFieldError('stagingUrl', stagingUrl) && (
                      <p className="text-[11px] font-mono text-rose-500 mt-1">{getFieldError('stagingUrl', stagingUrl)}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono font-bold mb-1">Live Production URL</label>
                    <input
                      type="text"
                      value={liveUrl}
                      onChange={(e) => {
                        setLiveUrl(e.target.value);
                        markTouched('liveUrl');
                      }}
                      onBlur={() => markTouched('liveUrl')}
                      placeholder="https://client.com"
                      className={`w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border text-xs font-mono focus:outline-none ${
                        getFieldError('liveUrl', liveUrl)
                          ? 'border-rose-500 focus:border-rose-500'
                          : 'border-slate-200 dark:border-white/10 focus:border-violet-500'
                      }`}
                    />
                    {getFieldError('liveUrl', liveUrl) && (
                      <p className="text-[11px] font-mono text-rose-500 mt-1">{getFieldError('liveUrl', liveUrl)}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono font-bold mb-1">Repo / Figma / Drive</label>
                    <input
                      type="text"
                      value={repoUrl}
                      onChange={(e) => {
                        setRepoUrl(e.target.value);
                        markTouched('repoUrl');
                      }}
                      onBlur={() => markTouched('repoUrl')}
                      placeholder="https://github.com/..."
                      className={`w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border text-xs font-mono focus:outline-none ${
                        getFieldError('repoUrl', repoUrl)
                          ? 'border-rose-500 focus:border-rose-500'
                          : 'border-slate-200 dark:border-white/10 focus:border-violet-500'
                      }`}
                    />
                    {getFieldError('repoUrl', repoUrl) && (
                      <p className="text-[11px] font-mono text-rose-500 mt-1">{getFieldError('repoUrl', repoUrl)}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold mb-1">Project Scope / Deliverables Summary</label>
                  <textarea
                    rows={2}
                    value={scopeSummary}
                    onChange={(e) => setScopeSummary(e.target.value)}
                    placeholder="Modules, integrations, key deliverables..."
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-mono font-bold mb-1">Billing Address</label>
                    <textarea
                      rows={2}
                      value={billingAddress}
                      onChange={(e) => setBillingAddress(e.target.value)}
                      placeholder="Client billing address..."
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono font-bold mb-1">Internal Notes / Private Remarks</label>
                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Credentials vault reminder, special SLA notes..."
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/5 text-xs font-mono font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingClient}
                    className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-mono font-bold flex items-center gap-2 cursor-pointer shadow-lg disabled:opacity-50"
                  >
                    {savingClient && <PyrowLoader size="xs" />}
                    <span>{editingClient ? 'Save Changes' : 'Create Client Project'}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {(savingClient || savingLog) && (
        <PyrowLoader
          overlay
          size="xl"
          label={savingClient ? 'Saving Client Project...' : 'Posting Project Update...'}
        />
      )}
    </div>
  );
};
