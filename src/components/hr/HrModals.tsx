import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Upload,
  Link as LinkIcon,
  Plus,
  Trash2,
  CheckCircle2,
  RotateCcw,
  FileText,
  ExternalLink,
  UserPlus,
  Calendar,
  Briefcase,
  Mail,
  Phone,
  Lock,
  Shield,
  Download,
  Clock,
  Check,
} from 'lucide-react';
import { PyrowLoader } from '../ui/PyrowLoader';
import {
  HrEmployee,
  HrTask,
  HrTaskSubmission,
  HrTaskDailyUpdate,
  HrChecklistItem,
  HrSubmissionFile,
  HrPriority,
  HrRole,
  HR_DEPARTMENTS,
  HR_PROOF_TYPES,
  getDeliverableSignedUrl,
  computeTaskDayCount,
  getCurrentTaskDayNumber,
} from '../../lib/hrService';
import { HrProjectOption } from '../../lib/clientService';
import {
  VALIDATION_REGEX,
  validateName,
  validateEmail,
  validatePhone,
  validateUrlList,
  validateDescriptiveText,
} from '../../lib/formValidation';
import { showAlert } from '../../lib/sweetAlert';

/**
 * Renders inline Cloudinary image previews (when direct URL is an image) plus clickable file pills.
 */
const AttachmentGallery: React.FC<{
  files: HrSubmissionFile[];
  openingFile: string | null;
  onOpenFile: (path: string) => void;
}> = ({ files, openingFile, onOpenFile }) => {
  const imageFiles = files.filter(
    (f) =>
      /^https?:\/\//i.test(f.path) &&
      (f.type?.startsWith('image/') || /\.(png|jpe?g|gif|webp|avif|svg)$/i.test(f.name || f.path))
  );

  return (
    <div className="space-y-2">
      {imageFiles.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {imageFiles.map((f, idx) => (
            <a
              key={`img-${idx}`}
              href={f.path}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative block rounded-xl overflow-hidden border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-black/30 aspect-video"
              title={`Open ${f.name}`}
            >
              <img
                src={f.path}
                alt={f.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                loading="lazy"
              />
            </a>
          ))}
        </div>
      )}
      <div className="flex flex-wrap gap-1.5">
        {files.map((f, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => onOpenFile(f.path)}
            disabled={openingFile === f.path}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-xs font-mono hover:border-violet-500 cursor-pointer"
          >
            {openingFile === f.path ? (
              <PyrowLoader size="xs" />
            ) : (
              <FileText className="w-3.5 h-3.5 text-violet-500" />
            )}
            <span className="max-w-[200px] truncate">{f.name}</span>
            <Download className="w-3 h-3 opacity-60" />
          </button>
        ))}
      </div>
    </div>
  );
};

interface AssignTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  employees: HrEmployee[];
  projectOptions?: HrProjectOption[];
  editingTask: HrTask | null;
  defaultAssignedTo?: string;
  onSave: (payload: {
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
    checklist: HrChecklistItem[];
    reference_links: string[];
    notifyEmail: boolean;
  }) => Promise<void>;
}

export const AssignTaskModal: React.FC<AssignTaskModalProps> = ({
  isOpen,
  onClose,
  employees,
  projectOptions = [],
  editingTask,
  defaultAssignedTo,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectName, setProjectName] = useState('');
  const [clientProjectId, setClientProjectId] = useState('');
  const [department, setDepartment] = useState('Engineering');
  const [priority, setPriority] = useState<HrPriority>('medium');
  const [proofType, setProofType] = useState(HR_PROOF_TYPES[0]);
  const [assignedTo, setAssignedTo] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [dueAt, setDueAt] = useState('');
  const [requireDailyUpdate, setRequireDailyUpdate] = useState(true);
  const [checklistText, setChecklistText] = useState('');
  const [refLinkText, setRefLinkText] = useState('');
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [saving, setSaving] = useState(false);

  const activeEmployees = employees.filter((e) => e.status === 'active');
  const computedTotalDays = computeTaskDayCount(startDate, dueAt);

  const applyDurationPreset = (days: number) => {
    const base = startDate ? new Date(`${startDate}T18:00:00`) : new Date();
    const target = new Date(base.getTime() + days * 86400000);
    const pad = (n: number) => String(n).padStart(2, '0');
    const localIso = `${target.getFullYear()}-${pad(target.getMonth() + 1)}-${pad(target.getDate())}T18:00`;
    setDueAt(localIso);
    if (days >= 2) {
      setRequireDailyUpdate(true);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    if (editingTask) {
      setTitle(editingTask.title || '');
      setDescription(editingTask.description || '');
      setProjectName(editingTask.project_name || '');
      setClientProjectId(editingTask.client_project_id || '');
      setDepartment(editingTask.department || 'Engineering');
      setPriority(editingTask.priority || 'medium');
      setProofType(editingTask.required_proof_type || HR_PROOF_TYPES[0]);
      setAssignedTo(editingTask.assigned_to || '');
      setStartDate(editingTask.start_date ? editingTask.start_date.slice(0, 10) : new Date().toISOString().slice(0, 10));
      setDueAt(editingTask.due_at ? editingTask.due_at.slice(0, 16) : '');
      setRequireDailyUpdate(editingTask.require_daily_update !== false);
      setChecklistText((editingTask.checklist || []).map((c) => c.text).join('\n'));
      setRefLinkText((editingTask.reference_links || []).join('\n'));
      setNotifyEmail(false);
    } else {
      const todayIso = new Date().toISOString().slice(0, 10);
      setTitle('');
      setDescription('');
      setProjectName('');
      setClientProjectId('');
      setDepartment('Engineering');
      setPriority('medium');
      setProofType(HR_PROOF_TYPES[0]);
      setAssignedTo(defaultAssignedTo || activeEmployees[0]?.id || '');
      setStartDate(todayIso);
      const sevenDaysLater = new Date(Date.now() + 7 * 86400000);
      const pad = (n: number) => String(n).padStart(2, '0');
      setDueAt(`${sevenDaysLater.getFullYear()}-${pad(sevenDaysLater.getMonth() + 1)}-${pad(sevenDaysLater.getDate())}T18:00`);
      setRequireDailyUpdate(true);
      setChecklistText('');
      setRefLinkText('');
      setNotifyEmail(true);
    }
  }, [isOpen, editingTask, defaultAssignedTo]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (cleanTitle.length < 3 || cleanTitle.length > 140 || /[<>]/.test(cleanTitle)) {
      await showAlert({
        title: 'Invalid Task Title',
        text: 'Task Title must be 3-140 characters without HTML characters (< or >).',
        icon: 'warning',
      });
      return;
    }
    if (!assignedTo) {
      await showAlert({ title: 'Missing Assignee', text: 'Please select a team member.', icon: 'warning' });
      return;
    }
    if (startDate && dueAt && dueAt.slice(0, 10) < startDate) {
      await showAlert({
        title: 'Invalid Timeline',
        text: 'Due Date cannot be earlier than Start Date.',
        icon: 'warning',
      });
      return;
    }

    const checklist: HrChecklistItem[] = checklistText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((text, idx) => ({
        id: editingTask?.checklist?.[idx]?.id || `chk-${Date.now()}-${idx}`,
        text,
        done: editingTask?.checklist?.[idx]?.done || false,
      }));

    const rawReferenceLinks = refLinkText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const linkCheck = validateUrlList(rawReferenceLinks, 'Reference URL');
    if (!linkCheck.isValid) {
      await showAlert({ title: 'Invalid Reference URL', text: linkCheck.error || 'Check URL format.', icon: 'warning' });
      return;
    }
    const referenceLinks = linkCheck.cleanedUrls;

    setSaving(true);
    try {
      await onSave({
        title: cleanTitle,
        description: description.trim(),
        project_name: projectName.trim(),
        client_project_id: clientProjectId || null,
        department,
        priority,
        required_proof_type: proofType,
        assigned_to: assignedTo,
        start_date: startDate,
        due_at: dueAt ? new Date(dueAt).toISOString() : '',
        total_days: computedTotalDays,
        require_daily_update: requireDailyUpdate,
        checklist,
        reference_links: referenceLinks,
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
            className="relative w-full max-w-2xl bg-white dark:bg-[#0b0818] border border-slate-200 dark:border-white/15 rounded-2xl p-5 sm:p-6 shadow-2xl z-10 max-h-[92vh] overflow-y-auto text-slate-900 dark:text-white"
          >
            {saving && <PyrowLoader overlay size="xl" label="Saving Task..." />}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
              <div>
                <h3 className="text-lg font-bold font-display">
                  {editingTask ? `Edit Task ${editingTask.task_code}` : 'Assign New Work Task'}
                </h3>
                <p className="text-xs font-mono text-slate-500 dark:text-zinc-400">
                  Set clear deliverables, deadline, and required upload proof
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 mt-5">
              <div>
                <label className="block text-xs font-mono font-bold mb-1.5">Task Title *</label>
                <input
                  required
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Design 7 Daily Ad Creatives for Pyrow POS"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm focus:outline-none focus:border-violet-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-start">
                <div>
                  <label className="block text-xs font-mono font-bold mb-1.5">Assign To *</label>
                  <select
                    required
                    value={assignedTo}
                    onChange={(e) => setAssignedTo(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-sm focus:outline-none focus:border-violet-500"
                  >
                    <option value="">Select employee...</option>
                    {activeEmployees.map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.full_name} ({emp.designation} • {emp.department})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold mb-1.5">
                    {projectOptions.length > 0 ? 'Client Project (Live Sync with /admin)' : 'Project / Client Name'}
                  </label>
                  {projectOptions.length > 0 ? (
                    <div className="space-y-1.5">
                      <select
                        value={clientProjectId}
                        onChange={(e) => {
                          const id = e.target.value;
                          setClientProjectId(id);
                          const matched = projectOptions.find((p) => p.id === id);
                          if (matched) {
                            setProjectName(`${matched.project_name} (${matched.display_client})`);
                          } else {
                            setProjectName('');
                          }
                        }}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-xs font-mono focus:outline-none focus:border-violet-500"
                      >
                        <option value="">Custom / Internal Project</option>
                        {projectOptions.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.client_code} • {p.project_name} ({p.display_client})
                          </option>
                        ))}
                      </select>
                      {!clientProjectId && (
                        <input
                          type="text"
                          value={projectName}
                          onChange={(e) => setProjectName(e.target.value)}
                          placeholder="Or enter internal project name..."
                          className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs focus:outline-none focus:border-violet-500"
                        />
                      )}
                    </div>
                  ) : (
                    <input
                      type="text"
                      value={projectName}
                      onChange={(e) => setProjectName(e.target.value)}
                      placeholder="e.g., Pyrow POS / Client Website"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm focus:outline-none focus:border-violet-500"
                    />
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-mono font-bold mb-1.5">Department</label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-xs font-mono focus:outline-none focus:border-violet-500"
                  >
                    {HR_DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold mb-1.5">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as HrPriority)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-xs font-mono focus:outline-none focus:border-violet-500"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent 🔥</option>
                  </select>
                </div>
              </div>

              {/* Start Date, Quick Due Duration Presets (e.g. 7 Days -> 7 Daily Updates), & Due Date */}
              <div className="p-4 rounded-2xl bg-violet-500/[0.05] border border-violet-500/20 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <label className="text-xs font-mono font-bold text-violet-700 dark:text-violet-300">
                    Timeline &amp; Daily Update Schedule ({computedTotalDays} {computedTotalDays === 1 ? 'Day' : 'Days'})
                  </label>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {[1, 3, 5, 7, 14, 30].map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => applyDurationPreset(d)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold cursor-pointer border transition-colors ${
                          computedTotalDays === d
                            ? 'bg-violet-600 text-white border-violet-600'
                            : 'bg-white dark:bg-white/5 text-slate-600 dark:text-zinc-300 border-slate-200 dark:border-white/10 hover:border-violet-500/40'
                        }`}
                      >
                        {d} {d === 1 ? 'Day' : 'Days'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-mono font-bold mb-1">Start Date</label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono focus:outline-none focus:border-violet-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono font-bold mb-1">Due Date &amp; Time</label>
                    <input
                      type="datetime-local"
                      value={dueAt}
                      onChange={(e) => setDueAt(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono focus:outline-none focus:border-violet-500"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2.5 pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={requireDailyUpdate}
                    onChange={(e) => setRequireDailyUpdate(e.target.checked)}
                    className="rounded accent-violet-600 w-4 h-4"
                  />
                  <span className="text-xs font-mono">
                    <strong>Require Daily Updates:</strong> Collect Day 1 to Day {computedTotalDays} updates + final upload to complete task
                  </span>
                </label>
              </div>

              <div>
                <label className="block text-xs font-mono font-bold mb-1.5">
                  Required Proof When Finishing Work
                </label>
                <select
                  value={proofType}
                  onChange={(e) => setProofType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-sm focus:outline-none focus:border-violet-500"
                >
                  {HR_PROOF_TYPES.map((pt) => (
                    <option key={pt} value={pt}>
                      {pt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono font-bold mb-1.5">Task Instructions / Brief</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe exact deliverables, quality expectations, and acceptance criteria..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm focus:outline-none focus:border-violet-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-mono font-bold mb-1.5">
                    Checklist Steps (1 per line)
                  </label>
                  <textarea
                    rows={3}
                    value={checklistText}
                    onChange={(e) => setChecklistText(e.target.value)}
                    placeholder={"Follow 1080x1350 brand template\nExport high-res PNG\nShare editable Figma link"}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono focus:outline-none focus:border-violet-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold mb-1.5">
                    Reference URLs (1 per line)
                  </label>
                  <textarea
                    rows={3}
                    value={refLinkText}
                    onChange={(e) => setRefLinkText(e.target.value)}
                    placeholder={"https://pyrow.in\nhttps://figma.com/file/..."}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono focus:outline-none focus:border-violet-500"
                  />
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
                  Send automatic task notification email to the employee from <code className="font-bold">support@pyrow.in</code>
                </span>
              </label>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-white/10">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-xs font-mono font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:brightness-110 text-white text-xs font-mono font-bold flex items-center gap-2 cursor-pointer shadow-lg disabled:opacity-50"
                >
                  {saving && <PyrowLoader size="xs" />}
                  <span>{editingTask ? 'Save Changes' : 'Assign Task'}</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

interface SubmitWorkModalProps {
  task: HrTask | null;
  onClose: () => void;
  onSubmitWork: (payload: {
    task: HrTask;
    notes: string;
    links: string[];
    files: File[];
    hoursSpent?: number;
  }) => Promise<void>;
}

export const SubmitWorkModal: React.FC<SubmitWorkModalProps> = ({
  task,
  onClose,
  onSubmitWork,
}) => {
  const [notes, setNotes] = useState('');
  const [linksText, setLinksText] = useState('');
  const [hoursSpent, setHoursSpent] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (task) {
      setNotes('');
      setLinksText('');
      setHoursSpent('');
      setFiles([]);
    }
  }, [task]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const selected = Array.from(e.target.files);
    const oversized = selected.find((f) => f.size > 25 * 1024 * 1024);
    if (oversized) {
      showAlert({ title: 'File Too Large', text: `${oversized.name} exceeds 25 MB limit.`, icon: 'warning' });
      return;
    }
    setFiles((prev) => [...prev, ...selected]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!task) return;
    const rawLinks = linksText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const linkCheck = validateUrlList(rawLinks, 'Work Link');
    if (!linkCheck.isValid) {
      await showAlert({ title: 'Invalid Link Format', text: linkCheck.error || 'Enter valid URLs.', icon: 'warning' });
      return;
    }
    const links = linkCheck.cleanedUrls;

    if (files.length === 0 && links.length === 0) {
      await showAlert({
        title: 'Proof Upload Required',
        text: 'Please upload at least one completed file/screenshot OR paste a work link before submitting.',
        icon: 'warning',
      });
      return;
    }

    if (hoursSpent.trim()) {
      const h = Number(hoursSpent);
      if (Number.isNaN(h) || h <= 0 || h > 1000) {
        await showAlert({ title: 'Invalid Hours', text: 'Hours spent must be between 0.1 and 1000.', icon: 'warning' });
        return;
      }
    }

    if (/[<>]/.test(notes)) {
      await showAlert({ title: 'Invalid Characters', text: 'Notes cannot contain HTML angle brackets.', icon: 'warning' });
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitWork({
        task,
        notes: notes.trim(),
        links,
        files,
        hoursSpent: hoursSpent ? Number(hoursSpent) : undefined,
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {task && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="fixed inset-0" onClick={() => !submitting && onClose()} />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="relative w-full max-w-xl bg-white dark:bg-[#0b0818] border border-slate-200 dark:border-white/15 rounded-2xl p-5 sm:p-6 shadow-2xl z-10 max-h-[92vh] overflow-y-auto text-slate-900 dark:text-white"
          >
            {submitting && <PyrowLoader overlay size="xl" label="Uploading Work Proof..." />}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
              <div>
                <div className="text-[11px] font-mono font-bold text-violet-600 dark:text-violet-400">
                  {task.task_code} • UPLOAD FINISHED WORK
                </div>
                <h3 className="text-lg font-bold font-display mt-0.5">{task.title}</h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 mt-5">
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs font-mono text-emerald-700 dark:text-emerald-300">
                Required Proof: <strong>{task.required_proof_type}</strong>
              </div>

              <div>
                <label className="block text-xs font-mono font-bold mb-1.5">
                  Upload Files / Screenshots / Exports (Max 25 MB per file)
                </label>
                <label className="flex flex-col items-center justify-center gap-2 p-6 rounded-2xl border-2 border-dashed border-violet-500/35 bg-violet-500/[0.04] hover:bg-violet-500/[0.08] cursor-pointer transition-colors">
                  <Upload className="w-6 h-6 text-violet-500" />
                  <span className="text-xs font-mono font-semibold">Click to select PNG, JPG, PDF, ZIP, DOCX, MP4...</span>
                  <input type="file" multiple className="hidden" onChange={handleFileChange} />
                </label>

                {files.length > 0 && (
                  <div className="mt-2.5 space-y-1.5">
                    {files.map((f, idx) => (
                      <div
                        key={`${f.name}-${idx}`}
                        className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/5 text-xs font-mono"
                      >
                        <span className="truncate pr-2">
                          {f.name} ({(f.size / 1024).toFixed(1)} KB)
                        </span>
                        <button
                          type="button"
                          onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                          className="text-rose-500 hover:text-rose-400 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-mono font-bold mb-1.5">
                  Work URLs (Figma / GitHub PR / Google Drive / Live Staging — 1 per line)
                </label>
                <textarea
                  rows={2}
                  value={linksText}
                  onChange={(e) => setLinksText(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono focus:outline-none focus:border-violet-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-mono font-bold mb-1.5">Completion Summary *</label>
                  <textarea
                    required
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Summarize what you completed and any notes for manager review..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm focus:outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono font-bold mb-1.5">Hours Spent</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={hoursSpent}
                    onChange={(e) => setHoursSpent(e.target.value)}
                    placeholder="e.g., 3.5"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm font-mono focus:outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-white/10">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-xs font-mono font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold flex items-center gap-2 cursor-pointer shadow-lg disabled:opacity-50"
                >
                  {submitting ? <PyrowLoader size="xs" /> : <Upload className="w-3.5 h-3.5" />}
                  <span>Submit Completed Work</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

interface DailyUpdateModalProps {
  task: HrTask | null;
  existingUpdates: HrTaskDailyUpdate[];
  initialDayNumber?: number;
  onClose: () => void;
  onSaveDailyUpdate: (payload: {
    task: HrTask;
    dayNumber: number;
    updateNote: string;
    blockers: string;
    progressPercent: number;
    hoursSpent?: number;
    links: string[];
    files: File[];
  }) => Promise<void>;
}

export const DailyUpdateModal: React.FC<DailyUpdateModalProps> = ({
  task,
  existingUpdates,
  initialDayNumber,
  onClose,
  onSaveDailyUpdate,
}) => {
  const totalDays = Math.max(1, task?.total_days || computeTaskDayCount(task?.start_date, task?.due_at));
  const [selectedDay, setSelectedDay] = useState(1);
  const [updateNote, setUpdateNote] = useState('');
  const [blockers, setBlockers] = useState('');
  const [progressPercent, setProgressPercent] = useState(0);
  const [hoursSpent, setHoursSpent] = useState('');
  const [linksText, setLinksText] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [saving, setSaving] = useState(false);

  const updatesByDay = new Map<number, HrTaskDailyUpdate>();
  existingUpdates.forEach((u) => updatesByDay.set(u.day_number, u));

  const loadDayFields = (dayNum: number) => {
    const existing = updatesByDay.get(dayNum);
    if (existing) {
      setUpdateNote(existing.update_note || '');
      setBlockers(existing.blockers || '');
      setProgressPercent(existing.progress_percent ?? 0);
      setHoursSpent(existing.hours_spent ? String(existing.hours_spent) : '');
      setLinksText((existing.external_links || []).join('\n'));
    } else {
      setUpdateNote('');
      setBlockers('');
      setProgressPercent(Math.min(95, Math.round((dayNum / totalDays) * 100)));
      setHoursSpent('');
      setLinksText('');
    }
    setFiles([]);
  };

  useEffect(() => {
    if (!task) return;
    const defaultDay = initialDayNumber || getCurrentTaskDayNumber(task.start_date, totalDays);
    setSelectedDay(defaultDay);
    loadDayFields(defaultDay);
  }, [task?.id, initialDayNumber]);

  const handleSelectDay = (day: number) => {
    setSelectedDay(day);
    loadDayFields(day);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const selected = Array.from(e.target.files);
    const oversized = selected.find((f) => f.size > 25 * 1024 * 1024);
    if (oversized) {
      showAlert({ title: 'File Too Large', text: `${oversized.name} exceeds 25 MB.`, icon: 'warning' });
      return;
    }
    setFiles((prev) => [...prev, ...selected]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!task || !updateNote.trim()) return;
    if (updateNote.trim().length < 3 || /[<>]/.test(updateNote) || /[<>]/.test(blockers)) {
      await showAlert({
        title: 'Invalid Update Text',
        text: 'Work summary must be at least 3 characters without < or > characters.',
        icon: 'warning',
      });
      return;
    }
    if (hoursSpent.trim()) {
      const h = Number(hoursSpent);
      if (Number.isNaN(h) || h <= 0 || h > 24) {
        await showAlert({ title: 'Invalid Hours', text: 'Daily hours must be between 0.1 and 24.', icon: 'warning' });
        return;
      }
    }

    const rawLinks = linksText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const linkCheck = validateUrlList(rawLinks, 'Preview Link');
    if (!linkCheck.isValid) {
      await showAlert({ title: 'Invalid Link', text: linkCheck.error || 'Enter a valid URL.', icon: 'warning' });
      return;
    }
    const links = linkCheck.cleanedUrls;

    setSaving(true);
    try {
      await onSaveDailyUpdate({
        task,
        dayNumber: selectedDay,
        updateNote: updateNote.trim(),
        blockers: blockers.trim(),
        progressPercent,
        hoursSpent: hoursSpent ? Number(hoursSpent) : undefined,
        links,
        files,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {task && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="fixed inset-0" onClick={() => !saving && onClose()} />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="relative w-full max-w-xl bg-white dark:bg-[#0b0818] border border-slate-200 dark:border-white/15 rounded-2xl p-5 sm:p-6 shadow-2xl z-10 max-h-[92vh] overflow-y-auto text-slate-900 dark:text-white"
          >
            {saving && <PyrowLoader overlay size="xl" label="Saving Daily Progress..." />}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
              <div>
                <div className="text-[11px] font-mono font-bold text-violet-600 dark:text-violet-400">
                  {task.task_code} • DAILY PROGRESS UPDATE ({existingUpdates.length}/{totalDays} DAYS)
                </div>
                <h3 className="text-lg font-bold font-display mt-0.5">{task.title}</h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 mt-5">
              <div>
                <label className="block text-xs font-mono font-bold mb-2">Select Day Slot</label>
                <div className="flex flex-wrap gap-1.5">
                  {Array.from({ length: totalDays }, (_, idx) => idx + 1).map((d) => {
                    const isLogged = updatesByDay.has(d);
                    const isSelected = selectedDay === d;
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => handleSelectDay(d)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold border cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-violet-600 text-white border-violet-600 shadow-md'
                            : isLogged
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                              : 'bg-slate-50 dark:bg-white/5 text-slate-600 dark:text-zinc-300 border-slate-200 dark:border-white/10'
                        }`}
                      >
                        Day {d} {isLogged ? '✓' : ''} {d === totalDays ? '(Final)' : ''}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-mono font-bold mb-1.5">
                  <span>Task Completion Progress</span>
                  <span className="text-violet-600 dark:text-violet-400">{progressPercent}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={progressPercent}
                  onChange={(e) => setProgressPercent(Number(e.target.value))}
                  className="w-full accent-violet-600 cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold mb-1.5">
                  Day {selectedDay} Work Summary *
                </label>
                <textarea
                  required
                  rows={3}
                  value={updateNote}
                  onChange={(e) => setUpdateNote(e.target.value)}
                  placeholder={`What did you complete on Day ${selectedDay}?`}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm focus:outline-none focus:border-violet-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-mono font-bold mb-1.5">Blockers / Dependencies (Optional)</label>
                  <input
                    type="text"
                    value={blockers}
                    onChange={(e) => setBlockers(e.target.value)}
                    placeholder="Waiting for API key / design approval..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs focus:outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono font-bold mb-1.5">Hours Today</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={hoursSpent}
                    onChange={(e) => setHoursSpent(e.target.value)}
                    placeholder="e.g., 4"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono focus:outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-bold mb-1.5">
                  Optional WIP Screenshot / File Upload
                </label>
                <label className="flex items-center justify-center gap-2 p-3.5 rounded-xl border border-dashed border-violet-500/35 bg-violet-500/[0.04] hover:bg-violet-500/[0.08] cursor-pointer text-xs font-mono">
                  <Upload className="w-4 h-4 text-violet-500" />
                  <span>Attach screenshot / WIP file</span>
                  <input type="file" multiple className="hidden" onChange={handleFileChange} />
                </label>
                {files.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {files.map((f, idx) => (
                      <div key={idx} className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-white/5 text-xs font-mono">
                        <span className="truncate">{f.name}</span>
                        <button type="button" onClick={() => setFiles((p) => p.filter((_, i) => i !== idx))} className="text-rose-500 cursor-pointer">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-mono font-bold mb-1.5">Preview / Commit Links (Optional, 1 per line)</label>
                <textarea
                  rows={2}
                  value={linksText}
                  onChange={(e) => setLinksText(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono focus:outline-none focus:border-violet-500"
                />
              </div>

              <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-[11px] font-mono text-blue-700 dark:text-blue-300">
                Daily updates track day-by-day progress. When the entire task is done (Day {totalDays}), use <strong>Upload &amp; Finish</strong> to submit final completion proof.
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-white/10">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-xs font-mono font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-mono font-bold flex items-center gap-2 cursor-pointer shadow-lg disabled:opacity-50"
                >
                  {saving && <PyrowLoader size="xs" />}
                  <span>Save Day {selectedDay} Update</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

interface TaskDetailDrawerProps {
  task: HrTask | null;
  submissions: HrTaskSubmission[];
  dailyUpdates: HrTaskDailyUpdate[];
  employeesMap: Record<string, HrEmployee>;
  canManage: boolean;
  isSuperAdmin?: boolean;
  currentEmployeeId?: string;
  onClose: () => void;
  onReviewSubmission: (payload: {
    task: HrTask;
    submission: HrTaskSubmission;
    decision: 'approved' | 'revision_requested';
    comment: string;
  }) => Promise<void>;
  onReopenTask?: (task: HrTask, reason?: string) => Promise<void>;
  onOpenSubmitWork: (task: HrTask) => void;
  onOpenDailyUpdate: (task: HrTask, dayNumber?: number) => void;
  onToggleChecklist: (task: HrTask, itemId: string) => Promise<void>;
}

export const TaskDetailDrawer: React.FC<TaskDetailDrawerProps> = ({
  task,
  submissions,
  dailyUpdates,
  employeesMap,
  canManage,
  isSuperAdmin,
  currentEmployeeId,
  onClose,
  onReviewSubmission,
  onReopenTask,
  onOpenSubmitWork,
  onOpenDailyUpdate,
  onToggleChecklist,
}) => {
  const [reviewComment, setReviewComment] = useState('');
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [reopening, setReopening] = useState(false);
  const [openingFile, setOpeningFile] = useState<string | null>(null);

  useEffect(() => {
    setReviewComment('');
  }, [task?.id]);

  const handleOpenFile = async (path: string) => {
    setOpeningFile(path);
    try {
      const signedUrl = await getDeliverableSignedUrl(path);
      window.open(signedUrl, '_blank', 'noopener,noreferrer');
    } catch (err: any) {
      await showAlert({ title: 'Unable to Open File', text: err?.message || 'Storage error', icon: 'error' });
    } finally {
      setOpeningFile(null);
    }
  };

  const handleReview = async (sub: HrTaskSubmission, decision: 'approved' | 'revision_requested') => {
    if (!task) return;
    if (decision === 'revision_requested' && !reviewComment.trim()) {
      await showAlert({
        title: 'Feedback Required',
        text: 'Please enter what changes the employee needs to make before requesting a revision.',
        icon: 'warning',
      });
      return;
    }
    setReviewingId(sub.id);
    try {
      await onReviewSubmission({
        task,
        submission: sub,
        decision,
        comment: reviewComment.trim(),
      });
      setReviewComment('');
    } finally {
      setReviewingId(null);
    }
  };

  return (
    <AnimatePresence>
      {task && (
        <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/75 backdrop-blur-sm">
          <div className="fixed inset-0" onClick={onClose} />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="relative w-full max-w-5xl h-full bg-white dark:bg-[#0b0818] border-l border-slate-200 dark:border-white/10 p-5 sm:p-6 flex flex-col overflow-hidden z-10 text-slate-900 dark:text-white gap-4"
          >
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-slate-200 dark:border-white/10 shrink-0">
              <div>
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="px-2 py-0.5 rounded bg-violet-500/15 text-violet-600 dark:text-violet-300 text-[11px] font-mono font-bold">
                    {task.task_code}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-white/10 text-[11px] font-mono">
                    {task.department}
                  </span>
                  {task.project_name && (
                    <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 text-[11px] font-mono">
                      {task.project_name}
                    </span>
                  )}
                </div>
                <h2 className="text-xl font-bold font-display">{task.title}</h2>
                <p className="text-xs font-mono text-slate-500 dark:text-zinc-400 mt-1">
                  Assigned to <strong>{employeesMap[task.assigned_to]?.full_name || 'Staff'}</strong> • By{' '}
                  {task.assigned_by ? employeesMap[task.assigned_by]?.full_name || 'Manager' : 'System'}
                  {employeesMap[task.assigned_to]?.manager_id && employeesMap[employeesMap[task.assigned_to].manager_id!]
                    ? ` • Reports to ${employeesMap[employeesMap[task.assigned_to].manager_id!]?.full_name}`
                    : ' • Reports to Super Admin'}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {task.status === 'completed' && onReopenTask && (isSuperAdmin || canManage) && (
                  <button
                    type="button"
                    disabled={reopening}
                    onClick={async () => {
                      setReopening(true);
                      try {
                        await onReopenTask(task, reviewComment.trim() || undefined);
                      } finally {
                        setReopening(false);
                      }
                    }}
                    className="px-3 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{reopening ? 'Reopening...' : 'Reopen Task'}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* 2-Column Viewport-Fit Layout: Left = Task Instructions / Brief, Right = Proof & Review */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 flex-1 min-h-0 overflow-y-auto lg:overflow-hidden">
              {/* LEFT COLUMN: Task Instructions / Brief, Metadata, Checklist & Links */}
              <div className="lg:col-span-5 lg:h-full lg:overflow-y-auto pr-1 space-y-4 order-2 lg:order-1">

            {task.description && (
              <div className="space-y-1.5">
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  Task Instructions / Brief
                </h4>
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 text-sm whitespace-pre-wrap max-h-[38vh] overflow-y-auto leading-relaxed">
                  {task.description}
                </div>
              </div>
            )}

            {/* Complete Task Metadata Summary */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 text-xs font-mono">
              <div>
                <span className="text-[10px] uppercase text-slate-400 dark:text-zinc-500 block">Status</span>
                <span className="font-bold uppercase text-violet-600 dark:text-violet-300">
                  {task.status.replace('_', ' ')}
                </span>
              </div>
              <div>
                <span className="text-[10px] uppercase text-slate-400 dark:text-zinc-500 block">Priority</span>
                <span className="font-bold uppercase">{task.priority}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase text-slate-400 dark:text-zinc-500 block">Duration</span>
                <span className="font-bold">
                  {Math.max(1, task.total_days || computeTaskDayCount(task.start_date, task.due_at))} Days
                </span>
              </div>
              <div>
                <span className="text-[10px] uppercase text-slate-400 dark:text-zinc-500 block">Start Date</span>
                <span className="font-bold">{task.start_date ? task.start_date.slice(0, 10) : '—'}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase text-slate-400 dark:text-zinc-500 block">Due Date &amp; Time</span>
                <span
                  className={`font-bold ${
                    task.due_at && task.status !== 'completed' && new Date(task.due_at).getTime() < Date.now()
                      ? 'text-rose-500'
                      : ''
                  }`}
                >
                  {task.due_at ? new Date(task.due_at).toLocaleString() : 'Flexible'}
                </span>
              </div>
              <div>
                <span className="text-[10px] uppercase text-slate-400 dark:text-zinc-500 block">Required Proof</span>
                <span className="font-bold">{task.required_proof_type}</span>
              </div>
            </div>

            {task.checklist && task.checklist.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  Deliverable Checklist
                </h4>
                <div className="space-y-1.5">
                  {task.checklist.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onToggleChecklist(task, item.id)}
                      className="w-full flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 text-left text-xs hover:border-violet-500/40 cursor-pointer"
                    >
                      <span
                        className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                          item.done
                            ? 'bg-emerald-500 border-emerald-500 text-white'
                            : 'border-slate-300 dark:border-white/25'
                        }`}
                      >
                        {item.done && <Check className="w-3 h-3" />}
                      </span>
                      <span className={item.done ? 'line-through text-slate-400' : ''}>{item.text}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {task.reference_links && task.reference_links.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  Manager Reference Links
                </h4>
                <div className="flex flex-wrap gap-2">
                  {task.reference_links.map((url, idx) => (
                    <a
                      key={idx}
                      href={url.startsWith('http') ? url : `https://${url}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-300 border border-violet-500/20 text-xs font-mono hover:underline"
                    >
                      <LinkIcon className="w-3 h-3" />
                      <span className="max-w-[240px] truncate">{url}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ))}
                </div>
              </div>
            )}

              </div>

              {/* RIGHT COLUMN: Submitted Proofs & Review FIRST (no scroll needed), followed by Daily Updates */}
              <div className="lg:col-span-7 lg:h-full lg:overflow-y-auto pr-1 space-y-4 order-1 lg:order-2">
                <div className="space-y-3 p-4 rounded-2xl bg-violet-500/[0.04] dark:bg-white/[0.02] border border-violet-500/20 dark:border-white/10">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-violet-600 dark:text-violet-300">
                      Submitted Proof &amp; Review ({submissions.length})
                    </h4>
                    {task.status !== 'completed' && (
                      <button
                        type="button"
                        onClick={() => onOpenSubmitWork(task)}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload &amp; Complete Task</span>
                      </button>
                    )}
                  </div>

                  {submissions.length === 0 ? (
                    <div className="p-5 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-dashed border-slate-300 dark:border-white/15 text-center text-xs font-mono text-slate-500 dark:text-zinc-400">
                      No work uploaded yet. When finished, the assignee uploads files or links here for manager review.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {submissions.map((sub) => (
                        <div
                          key={sub.id}
                          className="p-4 rounded-2xl bg-white dark:bg-[#0f0b21] border border-slate-200 dark:border-white/10 space-y-3 shadow-xs"
                        >
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="text-xs font-mono">
                              Uploaded by <strong>{employeesMap[sub.submitted_by]?.full_name || 'Employee'}</strong> •{' '}
                              {new Date(sub.created_at).toLocaleString()}
                              {sub.hours_spent ? ` • ${sub.hours_spent}h logged` : ''}
                            </div>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border ${
                                sub.review_status === 'approved'
                                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30'
                                  : sub.review_status === 'revision_requested'
                                    ? 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/30'
                                    : 'bg-blue-500/15 text-blue-600 dark:text-blue-300 border-blue-500/30'
                              }`}
                            >
                              {sub.review_status === 'approved'
                                ? 'Approved ✓'
                                : sub.review_status === 'revision_requested'
                                  ? 'Revision Requested'
                                  : 'Pending Manager Review'}
                            </span>
                          </div>

                          {sub.submission_notes && (
                            <p className="text-sm text-slate-700 dark:text-zinc-200 whitespace-pre-wrap">
                              {sub.submission_notes}
                            </p>
                          )}

                          {sub.files && sub.files.length > 0 && (
                            <AttachmentGallery
                              files={sub.files}
                              openingFile={openingFile}
                              onOpenFile={handleOpenFile}
                            />
                          )}

                          {sub.external_links && sub.external_links.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                              {sub.external_links.map((url, idx) => (
                                <a
                                  key={idx}
                                  href={url.startsWith('http') ? url : `https://${url}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-300 border border-blue-500/20 text-xs font-mono hover:underline"
                                >
                                  <ExternalLink className="w-3 h-3" />
                                  <span className="max-w-[220px] truncate">{url}</span>
                                </a>
                              ))}
                            </div>
                          )}

                          {sub.reviewer_comment && (
                            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs font-mono text-amber-700 dark:text-amber-300">
                              <strong>Manager Feedback:</strong> {sub.reviewer_comment}
                            </div>
                          )}

                          {(isSuperAdmin || (canManage && task.assigned_to !== currentEmployeeId)) && sub.review_status === 'pending' && (
                            <div className="pt-3 border-t border-slate-200 dark:border-white/10 space-y-2.5">
                              <input
                                type="text"
                                value={reviewComment}
                                onChange={(e) => setReviewComment(e.target.value)}
                                placeholder="Optional approval note or required revision feedback..."
                                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-xs font-mono focus:outline-none focus:border-violet-500"
                              />
                              <div className="flex items-center gap-2 flex-wrap">
                                <button
                                  type="button"
                                  disabled={reviewingId === sub.id}
                                  onClick={() => handleReview(sub, 'approved')}
                                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>Approve &amp; Complete</span>
                                </button>
                                <button
                                  type="button"
                                  disabled={reviewingId === sub.id}
                                  onClick={() => handleReview(sub, 'revision_requested')}
                                  className="px-4 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                  <span>Request Revision</span>
                                </button>
                              </div>
                            </div>
                          )}
                          {!isSuperAdmin && task.assigned_to === currentEmployeeId && sub.review_status === 'pending' && (
                            <div className="p-2.5 rounded-xl bg-violet-500/10 border border-violet-500/20 text-[11px] font-mono text-violet-600 dark:text-violet-300">
                              Submitted — awaiting {employeesMap[task.assigned_to]?.manager_id ? 'Manager / Super Admin' : 'Super Admin'} review.
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

            {/* Daily Progress Schedule & Updates Timeline */}
            {(() => {
              const totalDays = Math.max(1, task.total_days || computeTaskDayCount(task.start_date, task.due_at));
              const updatesByDay = new Map<number, HrTaskDailyUpdate>();
              dailyUpdates.forEach((u) => updatesByDay.set(u.day_number, u));
              const currentDay = getCurrentTaskDayNumber(task.start_date, totalDays);

              return (
                <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-white/10">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div>
                      <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                        Daily Updates ({dailyUpdates.length} / {totalDays} Days) • {task.progress_percent ?? 0}% Progress
                      </h4>
                    </div>
                    {task.status !== 'completed' && (
                      <button
                        type="button"
                        onClick={() => onOpenDailyUpdate(task)}
                        className="px-3 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>Log Day {currentDay} Update</span>
                      </button>
                    )}
                  </div>

                  {/* Visual Day 1..N Slots */}
                  <div className="flex flex-wrap gap-1.5">
                    {Array.from({ length: totalDays }, (_, idx) => idx + 1).map((dayNum) => {
                      const logged = updatesByDay.has(dayNum);
                      const isToday = dayNum === currentDay;
                      return (
                        <button
                          key={dayNum}
                          type="button"
                          onClick={() => task.status !== 'completed' && onOpenDailyUpdate(task, dayNum)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold border transition-colors ${
                            task.status !== 'completed' ? 'cursor-pointer' : 'cursor-default'
                          } ${
                            logged
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                              : isToday
                                ? 'bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/40'
                                : 'bg-slate-50 dark:bg-white/[0.03] text-slate-500 dark:text-zinc-400 border-slate-200 dark:border-white/10'
                          }`}
                        >
                          Day {dayNum} {logged ? '✓' : isToday ? '• Today' : ''}
                          {dayNum === totalDays ? ' (Final)' : ''}
                        </button>
                      );
                    })}
                  </div>

                  {dailyUpdates.length > 0 && (
                    <div className="space-y-2.5">
                      {[...dailyUpdates]
                        .sort((a, b) => b.day_number - a.day_number)
                        .map((upd) => (
                          <div
                            key={upd.id}
                            className="p-3.5 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/10 space-y-2"
                          >
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <div className="flex items-center gap-2">
                                <span className="px-2 py-0.5 rounded bg-violet-500/15 text-violet-600 dark:text-violet-300 text-[11px] font-mono font-bold">
                                  Day {upd.day_number}
                                </span>
                                <span className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">
                                  {upd.update_date} • {employeesMap[upd.employee_id]?.full_name || 'Employee'}
                                  {upd.hours_spent ? ` • ${upd.hours_spent}h` : ''}
                                </span>
                              </div>
                              <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 text-[10px] font-mono font-bold">
                                {upd.progress_percent}% Done
                              </span>
                            </div>

                            <p className="text-xs text-slate-800 dark:text-zinc-200 whitespace-pre-wrap">{upd.update_note}</p>

                            {upd.blockers && (
                              <div className="text-[11px] font-mono text-amber-700 dark:text-amber-300 bg-amber-500/10 px-2.5 py-1 rounded-lg">
                                Blocker: {upd.blockers}
                              </div>
                            )}

                            {upd.files && upd.files.length > 0 && (
                              <AttachmentGallery
                                files={upd.files}
                                openingFile={openingFile}
                                onOpenFile={handleOpenFile}
                              />
                            )}

                            {upd.external_links && upd.external_links.length > 0 && (
                              <div className="flex flex-wrap gap-1.5">
                                {upd.external_links.map((url, lIdx) => (
                                  <a
                                    key={lIdx}
                                    href={url.startsWith('http') ? url : `https://${url}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-300 text-[11px] font-mono hover:underline"
                                  >
                                    <ExternalLink className="w-2.5 h-2.5" />
                                    <span className="max-w-[180px] truncate">{url}</span>
                                  </a>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              );
            })()}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

interface AddEmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  managers: HrEmployee[];
  editingEmployee: HrEmployee | null;
  onSave: (payload: {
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
  }) => Promise<boolean | void>;
}

export const AddEmployeeModal: React.FC<AddEmployeeModalProps> = ({
  isOpen,
  onClose,
  managers,
  editingEmployee,
  onSave,
}) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<HrRole>('employee');
  const [department, setDepartment] = useState('Engineering');
  const [designation, setDesignation] = useState('');
  const [managerId, setManagerId] = useState('');
  const [password, setPassword] = useState('');
  const [joiningDate, setJoiningDate] = useState(new Date().toISOString().slice(0, 10));
  const [saving, setSaving] = useState(false);
  const [empSubmitAttempted, setEmpSubmitAttempted] = useState(false);

  const empErrors = {
    fullName:
      fullName.trim() || empSubmitAttempted
        ? (!validateName(fullName).isValid ? validateName(fullName).error : undefined)
        : undefined,
    phone: phone.trim() && !validatePhone(phone).isValid ? validatePhone(phone).error : undefined,
    email:
      !editingEmployee && (email.trim() || empSubmitAttempted)
        ? (!validateEmail(email, true).isValid ? validateEmail(email, true).error : undefined)
        : undefined,
    password:
      !editingEmployee && (password.length > 0 || empSubmitAttempted) && !VALIDATION_REGEX.STRONG_PORTAL_PASSWORD.test(password)
        ? 'Must be 8+ chars with letters & digits/symbols.'
        : undefined,
    designation:
      designation.trim() && !validateDescriptiveText(designation, 'Designation', { required: false, minLen: 2, maxLen: 60 }).isValid
        ? validateDescriptiveText(designation, 'Designation', { required: false, minLen: 2, maxLen: 60 }).error
        : undefined,
  };

  useEffect(() => {
    if (!isOpen) return;
    setEmpSubmitAttempted(false);
    if (editingEmployee) {
      setFullName(editingEmployee.full_name || '');
      setEmail(editingEmployee.email || '');
      setPhone(editingEmployee.phone || '');
      setRole(editingEmployee.role || 'employee');
      setDepartment(editingEmployee.department || 'Engineering');
      setDesignation(editingEmployee.designation || '');
      setManagerId(editingEmployee.manager_id || '');
      setJoiningDate(editingEmployee.joining_date || new Date().toISOString().slice(0, 10));
      setPassword('');
    } else {
      setFullName('');
      setEmail('');
      setPhone('');
      setRole('employee');
      setDepartment('Engineering');
      setDesignation('');
      setManagerId(managers[0]?.id || '');
      setJoiningDate(new Date().toISOString().slice(0, 10));
      setPassword('');
    }
  }, [isOpen, editingEmployee]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmpSubmitAttempted(true);
    const nameCheck = validateName(fullName);
    if (!nameCheck.isValid) {
      await showAlert({ title: 'Invalid Full Name', text: nameCheck.error || 'Enter a valid full name.', icon: 'warning' });
      return;
    }

    let cleanEmail = email.trim().toLowerCase();
    if (!editingEmployee) {
      const emailCheck = validateEmail(email, true);
      if (!emailCheck.isValid) {
        await showAlert({ title: 'Invalid Work Email', text: emailCheck.error || 'Enter a valid work email.', icon: 'warning' });
        return;
      }
      cleanEmail = emailCheck.cleanedValue || cleanEmail;
    }

    let cleanPhone = '';
    if (phone.trim()) {
      const phoneCheck = validatePhone(phone);
      if (!phoneCheck.isValid) {
        await showAlert({ title: 'Invalid Phone Number', text: phoneCheck.error || 'Enter a valid phone number.', icon: 'warning' });
        return;
      }
      cleanPhone = phoneCheck.cleanedValue || phone.trim();
    }

    const cleanDesignation = designation.trim() || 'Team Member';
    const desigCheck = validateDescriptiveText(cleanDesignation, 'Designation', { required: true, minLen: 2, maxLen: 60 });
    if (!desigCheck.isValid) {
      await showAlert({ title: 'Invalid Designation', text: desigCheck.error || 'Enter a valid designation.', icon: 'warning' });
      return;
    }

    if (!editingEmployee && !VALIDATION_REGEX.STRONG_PORTAL_PASSWORD.test(password)) {
      await showAlert({
        title: 'Weak Password',
        text: 'Password must be 8-64 characters and include at least 1 letter and 1 number or symbol.',
        icon: 'warning',
      });
      return;
    }

    setSaving(true);
    try {
      const saved = await onSave({
        id: editingEmployee?.id,
        full_name: nameCheck.cleanedValue || fullName.trim(),
        email: cleanEmail,
        phone: cleanPhone,
        role,
        department,
        designation: cleanDesignation,
        manager_id: managerId,
        password: password || undefined,
        joining_date: joiningDate,
      });
      if (saved !== false) {
        onClose();
      }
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
            className="relative w-full max-w-xl bg-white dark:bg-[#0b0818] border border-slate-200 dark:border-white/15 rounded-2xl p-5 sm:p-6 shadow-2xl z-10 max-h-[92vh] overflow-y-auto text-slate-900 dark:text-white"
          >
            {saving && <PyrowLoader overlay size="xl" label={editingEmployee ? 'Updating Team Member...' : 'Creating Staff Login...'} />}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
              <div className="flex items-center gap-2.5">
                <UserPlus className="w-5 h-5 text-violet-500" />
                <div>
                  <h3 className="text-lg font-bold font-display">
                    {editingEmployee ? `Edit ${editingEmployee.full_name}` : 'Onboard Team Member'}
                  </h3>
                  <p className="text-xs font-mono text-slate-500 dark:text-zinc-400">
                    Creates `/hr` portal login & assigns role permissions
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form noValidate onSubmit={handleSubmit} className="space-y-4 mt-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-start">
                <div>
                  <label className="block text-xs font-mono font-bold mb-1.5">Full Name *</label>
                  <input
                    required
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Rahul Sharma"
                    className={`w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border text-sm focus:outline-none ${
                      empErrors.fullName ? 'border-rose-500' : 'border-slate-200 dark:border-white/10 focus:border-violet-500'
                    }`}
                  />
                  {empErrors.fullName && <p className="text-[11px] font-mono text-rose-500 mt-1">{empErrors.fullName}</p>}
                </div>
                <div>
                  <label className="block text-xs font-mono font-bold mb-1.5">Phone / WhatsApp</label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      inputMode="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className={`w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border text-sm focus:outline-none ${
                        empErrors.phone ? 'border-rose-500' : 'border-slate-200 dark:border-white/10 focus:border-violet-500'
                      }`}
                    />
                  </div>
                  {empErrors.phone && <p className="text-[11px] font-mono text-rose-500 mt-1">{empErrors.phone}</p>}
                </div>
              </div>

              <div className={`grid grid-cols-1 ${editingEmployee ? '' : 'sm:grid-cols-2'} gap-3.5 items-start`}>
                <div>
                  <label className="block text-xs font-mono font-bold mb-1.5">Work Email (Login ID) *</label>
                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      required
                      disabled={!!editingEmployee}
                      type="text"
                      inputMode="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@pyrow.in"
                      className={`w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border text-sm disabled:opacity-60 focus:outline-none ${
                        empErrors.email ? 'border-rose-500' : 'border-slate-200 dark:border-white/10 focus:border-violet-500'
                      }`}
                    />
                  </div>
                  {empErrors.email && <p className="text-[11px] font-mono text-rose-500 mt-1">{empErrors.email}</p>}
                </div>

                {!editingEmployee && (
                  <div>
                    <label className="block text-xs font-mono font-bold mb-1.5">Temporary Password *</label>
                    <div className="relative">
                      <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        required
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Min 8 chars (letter + digit)"
                        className={`w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border text-sm focus:outline-none ${
                          empErrors.password ? 'border-rose-500' : 'border-slate-200 dark:border-white/10 focus:border-violet-500'
                        }`}
                      />
                    </div>
                    {empErrors.password && <p className="text-[11px] font-mono text-rose-500 mt-1">{empErrors.password}</p>}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-mono font-bold mb-1.5">Portal Role *</label>
                  <select
                    disabled={editingEmployee?.is_founder}
                    value={role}
                    onChange={(e) => setRole(e.target.value as HrRole)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-xs font-mono disabled:opacity-60 focus:outline-none focus:border-violet-500"
                  >
                    {editingEmployee?.is_founder && <option value="founder">Founder & CEO</option>}
                    <option value="hr">HR Admin</option>
                    <option value="manager">Manager</option>
                    <option value="employee">Employee</option>
                    <option value="intern">Intern</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold mb-1.5">Department</label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-xs font-mono focus:outline-none focus:border-violet-500"
                  >
                    {HR_DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold mb-1.5">Designation</label>
                  <input
                    type="text"
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    placeholder="e.g., UI Designer"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs focus:outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-mono font-bold mb-1.5">Reporting Manager</label>
                  <select
                    value={managerId}
                    onChange={(e) => setManagerId(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-xs font-mono focus:outline-none focus:border-violet-500"
                  >
                    <option value="">None / Reports to Founder</option>
                    {managers
                      .filter((m) => m.id !== editingEmployee?.id)
                      .map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.full_name} ({m.role.toUpperCase()})
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold mb-1.5">Joining Date</label>
                  <input
                    type="date"
                    value={joiningDate}
                    onChange={(e) => setJoiningDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono focus:outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-white/10">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-white/5 dark:hover:bg-white/10 text-xs font-mono font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:brightness-110 text-white text-xs font-mono font-bold flex items-center gap-2 cursor-pointer shadow-lg disabled:opacity-50"
                >
                  {saving && <PyrowLoader size="xs" />}
                  <span>{editingEmployee ? 'Save Profile' : 'Create Login & Add'}</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

interface ApplyLeaveModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    leave_type: 'casual' | 'sick' | 'earned' | 'unpaid';
    start_date: string;
    end_date: string;
    reason: string;
  }) => Promise<void>;
}

export const ApplyLeaveModal: React.FC<ApplyLeaveModalProps> = ({ isOpen, onClose, onSubmit }) => {
  const [leaveType, setLeaveType] = useState<'casual' | 'sick' | 'earned' | 'unpaid'>('casual');
  const [startDate, setStartDate] = useState(new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState(new Date().toISOString().slice(0, 10));
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (startDate && endDate && endDate < startDate) {
      await showAlert({
        title: 'Invalid Leave Dates',
        text: 'End Date cannot be earlier than Start Date.',
        icon: 'warning',
      });
      return;
    }
    const cleanReason = reason.trim();
    if (cleanReason.length < 5 || /[<>]/.test(cleanReason)) {
      await showAlert({
        title: 'Invalid Reason',
        text: 'Please enter at least 5 characters explaining your leave reason.',
        icon: 'warning',
      });
      return;
    }
    setSaving(true);
    try {
      await onSubmit({ leave_type: leaveType, start_date: startDate, end_date: endDate, reason: cleanReason });
      setReason('');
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
            className="relative w-full max-w-md bg-white dark:bg-[#0b0818] border border-slate-200 dark:border-white/15 rounded-3xl p-6 sm:p-7 shadow-2xl z-10 text-slate-900 dark:text-white"
          >
            {saving && <PyrowLoader overlay size="xl" label="Submitting Leave Request..." />}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-violet-500" />
                <h3 className="text-base font-bold font-display">Apply for Time Off</h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/5 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div>
                <label className="block text-xs font-mono font-bold mb-1">Leave Type</label>
                <select
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value as any)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-sm"
                >
                  <option value="casual">Casual Leave</option>
                  <option value="sick">Sick Leave</option>
                  <option value="earned">Earned / Planned Leave</option>
                  <option value="unpaid">Unpaid Leave</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono font-bold mb-1">Start Date</label>
                  <input
                    required
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono font-bold mb-1">End Date</label>
                  <input
                    required
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-mono font-bold mb-1">Reason *</label>
                <textarea
                  required
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Brief reason for time off..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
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
                  className="px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {saving && <PyrowLoader size="xs" />}
                  <span>Submit Request</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
