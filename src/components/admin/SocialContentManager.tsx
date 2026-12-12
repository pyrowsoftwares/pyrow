import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Share2,
  Calendar,
  Sparkles,
  Clock,
  CheckCircle2,
  Eye,
  Copy,
  Check,
  Edit3,
  Search,
  RefreshCw,
  ExternalLink,
  LayoutGrid,
  Table as TableIcon,
  Download,
  X,
  Save,
  ArrowRight,
  TrendingUp,
  Instagram,
  Linkedin,
  Zap,
  RotateCcw,
  SlidersHorizontal,
  ChevronRight,
  Image as ImageIcon,
  Tag,
  AlertCircle,
  Play,
  Pause,
} from 'lucide-react';
import {
  fetchSocialCalendar,
  updateSocialPost,
  SocialContentRecord,
  supabase,
} from '../../lib/supabase';
import { PyrowLoader } from '../ui/PyrowLoader';
import { showAlert, confirmAction } from '../../lib/sweetAlert';

// Template metadata with explicit Light and Dark styling
const TEMPLATE_STYLES: Record<
  string,
  { label: string; badgeLight: string; badgeDark: string; accentColor: string }
> = {
  executive_strategy: {
    label: 'Executive Strategy',
    badgeLight: 'bg-amber-100 text-amber-800 border-amber-300',
    badgeDark: 'dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/30',
    accentColor: '#F59E0B',
  },
  split_comparison: {
    label: 'Split Comparison',
    badgeLight: 'bg-cyan-100 text-cyan-800 border-cyan-300',
    badgeDark: 'dark:bg-cyan-500/10 dark:text-cyan-300 dark:border-cyan-500/30',
    accentColor: '#06B6D4',
  },
  cyber_glassmorphic: {
    label: 'Cyber Glassmorphic',
    badgeLight: 'bg-violet-100 text-violet-800 border-violet-300',
    badgeDark: 'dark:bg-violet-500/10 dark:text-violet-300 dark:border-violet-500/30',
    accentColor: '#8B5CF6',
  },
  tech_blueprint: {
    label: 'Tech Blueprint',
    badgeLight: 'bg-blue-100 text-blue-800 border-blue-300',
    badgeDark: 'dark:bg-blue-500/10 dark:text-blue-300 dark:border-blue-500/30',
    accentColor: '#3B82F6',
  },
  metric_callout: {
    label: 'Metric Callout',
    badgeLight: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    badgeDark: 'dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/30',
    accentColor: '#10B981',
  },
  checklist_audit: {
    label: 'Checklist Audit',
    badgeLight: 'bg-rose-100 text-rose-800 border-rose-300',
    badgeDark: 'dark:bg-rose-500/10 dark:text-rose-300 dark:border-rose-500/30',
    accentColor: '#F43F5E',
  },
  bold_quote_insight: {
    label: 'Bold Quote Insight',
    badgeLight: 'bg-fuchsia-100 text-fuchsia-800 border-fuchsia-300',
    badgeDark: 'dark:bg-fuchsia-500/10 dark:text-fuchsia-300 dark:border-fuchsia-500/30',
    accentColor: '#D946EF',
  },
  feature_matrix: {
    label: 'Feature Matrix',
    badgeLight: 'bg-purple-100 text-purple-800 border-purple-300',
    badgeDark: 'dark:bg-purple-500/10 dark:text-purple-300 dark:border-purple-500/30',
    accentColor: '#A855F7',
  },
};

export const SocialContentManager: React.FC = () => {
  const [records, setRecords] = useState<SocialContentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [templateFilter, setTemplateFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 12;

  // Modals state
  const [detailModalPost, setDetailModalPost] = useState<SocialContentRecord | null>(null);
  const [editingPost, setEditingPost] = useState<SocialContentRecord | null>(null);
  const [editForm, setEditForm] = useState<Partial<SocialContentRecord>>({});
  const [savingEdit, setSavingEdit] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [triggeringPostId, setTriggeringPostId] = useState<string | null>(null);
  const [triggeringGeneral, setTriggeringGeneral] = useState(false);
  const [automationPaused, setAutomationPaused] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const saved = localStorage.getItem('pyrow_social_automation_paused');
    return saved === null ? true : saved === 'true';
  });

  const handleToggleAutomation = async () => {
    const nextPaused = !automationPaused;
    const confirmed = await confirmAction({
      title: nextPaused ? 'Pause Daily Automation?' : 'Resume Daily Automation?',
      text: nextPaused
        ? 'Daily 9:00 AM IST automatic posting will be paused. You can still trigger posts manually.'
        : 'Daily 9:00 AM IST automatic posting will be marked active.',
      confirmButtonText: nextPaused ? 'Yes, Pause' : 'Yes, Resume',
      cancelButtonText: 'Cancel',
      danger: nextPaused,
    });
    if (!confirmed) return;
    setAutomationPaused(nextPaused);
    try {
      localStorage.setItem('pyrow_social_automation_paused', String(nextPaused));
    } catch {}
    await showAlert({
      title: nextPaused ? 'Automation Paused' : 'Automation Resumed',
      text: nextPaused
        ? 'Daily auto-posting is now paused.'
        : 'Daily auto-posting is now active.',
      icon: 'success',
    });
  };

  // 1. Load Data
  const loadData = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const data = await fetchSocialCalendar();
      setRecords(data);
    } catch (err) {
      console.error('Failed to load social calendar:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Close top-most open modal when pressing Escape
  useEffect(() => {
    if (!editingPost && !detailModalPost) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (document.querySelector('.swal2-container')) return;
      if (editingPost) {
        setEditingPost(null);
      } else if (detailModalPost) {
        setDetailModalPost(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [editingPost, detailModalPost]);

  // 2. Computed Metrics
  const stats = useMemo(() => {
    const total = records.length;
    const completed = records.filter((r) => r.status === 'completed').length;
    const pending = records.filter((r) => r.status === 'pending').length;
    const nextPending = records.find((r) => r.status === 'pending');
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, pending, nextPending, percent };
  }, [records]);

  // Unique categories & templates
  const categories = useMemo(() => {
    const set = new Set<string>();
    records.forEach((r) => {
      if (r.category) set.add(r.category);
    });
    return Array.from(set).sort();
  }, [records]);

  const templates = useMemo(() => {
    const set = new Set<string>();
    records.forEach((r) => {
      if (r.ad_style) set.add(r.ad_style);
    });
    return Array.from(set).sort();
  }, [records]);

  // 3. Filtered Records
  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && r.category !== categoryFilter) return false;
      if (templateFilter !== 'all' && r.ad_style !== templateFilter) return false;

      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase().trim();
        return (
          r.day_number.toString().includes(q) ||
          r.headline_main?.toLowerCase().includes(q) ||
          r.headline_highlight?.toLowerCase().includes(q) ||
          r.slogan?.toLowerCase().includes(q) ||
          r.category?.toLowerCase().includes(q) ||
          r.caption?.toLowerCase().includes(q) ||
          r.hashtags?.toLowerCase().includes(q) ||
          r.ad_style?.toLowerCase().includes(q)
        );
      }

      return true;
    });
  }, [records, statusFilter, categoryFilter, templateFilter, searchTerm]);

  // Pagination
  const totalPages = Math.ceil(filteredRecords.length / pageSize) || 1;
  const paginatedRecords = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredRecords.slice(start, start + pageSize);
  }, [filteredRecords, currentPage, pageSize]);

  // Copy full caption
  const handleCopyCaption = (record: SocialContentRecord) => {
    const fullText = [
      `${record.headline_main} ${record.headline_highlight || ''}`.trim(),
      record.slogan ? `\n${record.slogan}` : '',
      '\n',
      record.caption || '',
      '\n',
      record.cta_badge ? `👉 ${record.cta_badge}` : '',
      '🌐 pyrow.in  |  📧 support@pyrow.in\n',
      record.hashtags || '',
    ]
      .filter(Boolean)
      .join('\n');

    navigator.clipboard.writeText(fullText);
    setCopiedId(record.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  // Repost / Redo post: Resets a completed post back to pending so it can be re-queued or reposted
  const handleRedoPost = async (record: SocialContentRecord) => {
    const confirmRedo = await confirmAction({
      title: `Repost Day #${record.day_number}?`,
      text: 'This will reset its status so it can be re-generated or immediately reposted live to LinkedIn & Instagram.',
      confirmButtonText: 'Yes, Repost',
      cancelButtonText: 'Cancel',
      danger: false,
    });
    if (!confirmRedo) return;

    setTriggeringPostId(record.id);
    try {
      const res = await fetch(
        `https://dgpkfrkhmkvywsgezhxh.supabase.co/functions/v1/social-post?action=reset-day&id=${record.id}`,
        { method: 'POST' }
      );
      const json = await res.json();
      if (json.success) {
        const updated: SocialContentRecord = {
          ...record,
          status: 'pending',
          published_at: null,
          buffer_linkedin_id: null,
          buffer_instagram_id: null,
        };
        setRecords((prev) => prev.map((r) => (r.id === record.id ? updated : r)));
        if (detailModalPost && detailModalPost.id === record.id) {
          setDetailModalPost(updated);
        }
        await showAlert({
          title: 'Status Reset',
          text: `Day #${record.day_number} has been reset to Pending. You can now repost or re-generate it!`,
          icon: 'success',
        });
      } else {
        await showAlert({
          title: 'Reset Failed',
          text: json.error || 'Failed to reset post status.',
          icon: 'error',
        });
      }
    } catch (err: any) {
      await showAlert({
        title: 'Error',
        text: err.message || 'An unexpected error occurred.',
        icon: 'error',
      });
    } finally {
      setTriggeringPostId(null);
    }
  };

  // Generate or Regenerate Image ONLY (does not post to Buffer)
  const handleGenerateImage = async (record: SocialContentRecord) => {
    setTriggeringPostId(record.id);
    try {
      const res = await fetch(
        `https://dgpkfrkhmkvywsgezhxh.supabase.co/functions/v1/social-post?action=generate-image&day_number=${record.day_number}`,
        { method: 'POST' }
      );
      const json = await res.json();
      if (json.success && json.image_url) {
        const updated: SocialContentRecord = {
          ...record,
          image_url: json.image_url,
        };
        setRecords((prev) => prev.map((r) => (r.id === record.id ? updated : r)));
        if (detailModalPost && detailModalPost.id === record.id) {
          setDetailModalPost(updated);
        }
        await showAlert({
          title: record.image_url ? 'Image Regenerated!' : 'Image Generated!',
          text: `Day #${record.day_number} image is ready to preview. Click Post when you are satisfied.`,
          icon: 'success',
        });
      } else {
        await showAlert({
          title: 'Image Generation Failed',
          text: json.error || 'Failed to generate image.',
          icon: 'error',
        });
      }
    } catch (err: any) {
      await showAlert({
        title: 'Error',
        text: err.message || 'An unexpected error occurred.',
        icon: 'error',
      });
    } finally {
      setTriggeringPostId(null);
    }
  };

  // Trigger post immediately via Supabase Edge Function
  const handleTriggerSpecificDay = async (record: SocialContentRecord) => {
    setTriggeringPostId(record.id);
    try {
      const isRepost = record.status === 'completed' || !!record.published_at;
      const res = await fetch(
        `https://dgpkfrkhmkvywsgezhxh.supabase.co/functions/v1/social-post?action=trigger-day&day_number=${record.day_number}&mode=shareNow${isRepost ? '&repost=true' : ''}`,
        { method: 'POST' }
      );
      const json = await res.json();
      if (json.success) {
        const updated: SocialContentRecord = {
          ...record,
          status: 'completed',
          image_url: json.image_url || record.image_url,
          published_at: new Date().toISOString(),
          buffer_linkedin_id: json.linkedin_post_id,
          buffer_instagram_id: json.instagram_post_id,
        };
        setRecords((prev) => prev.map((r) => (r.id === record.id ? updated : r)));
        if (detailModalPost && detailModalPost.id === record.id) {
          setDetailModalPost(updated);
        }
        await showAlert({
          title: 'Posted Live Now!',
          text: `Day #${record.day_number} successfully published immediately to PyRow LinkedIn & Instagram!`,
          icon: 'success',
        });
      } else {
        await showAlert({
          title: 'Posting Failed',
          text: json.error || 'Failed to publish post immediately.',
          icon: 'error',
        });
      }
    } catch (err: any) {
      await showAlert({
        title: 'Error',
        text: err.message || 'An unexpected error occurred.',
        icon: 'error',
      });
    } finally {
      setTriggeringPostId(null);
    }
  };

  // Trigger Today's Next Pending Post
  const handleTriggerToday = async () => {
    if (!stats.nextPending) {
      await showAlert({
        title: 'All Caught Up!',
        text: 'All 365 days of social content are already completed.',
        icon: 'info',
      });
      return;
    }
    setTriggeringGeneral(true);
    try {
      const res = await fetch(
        `https://dgpkfrkhmkvywsgezhxh.supabase.co/functions/v1/social-post?action=run-daily-post&mode=shareNow`,
        { method: 'POST' }
      );
      const json = await res.json();
      if (json.success) {
        await loadData(true);
        await showAlert({
          title: 'Posted Live Now!',
          text: `Day #${json.day_number} ("${json.headline}") has been published immediately to PyRow LinkedIn & Instagram!`,
          icon: 'success',
        });
      } else {
        await showAlert({
          title: 'Trigger Failed',
          text: json.error || 'Failed to run daily social post.',
          icon: 'error',
        });
      }
    } catch (err: any) {
      await showAlert({
        title: 'Error',
        text: err.message || 'An unexpected error occurred.',
        icon: 'error',
      });
    } finally {
      setTriggeringGeneral(false);
    }
  };

  // Open Edit Modal
  const openEditModal = (record: SocialContentRecord) => {
    setEditingPost(record);
    setEditForm({
      headline_main: record.headline_main,
      headline_highlight: record.headline_highlight || '',
      slogan: record.slogan || '',
      key_point_1: record.key_point_1 || '',
      key_point_2: record.key_point_2 || '',
      key_point_3: record.key_point_3 || '',
      key_point_4: record.key_point_4 || '',
      cta_badge: record.cta_badge || '',
      caption: record.caption || '',
      hashtags: record.hashtags || '',
      status: record.status,
    });
  };

  const handleSaveEdit = async () => {
    if (!editingPost) return;
    setSavingEdit(true);
    const res = await updateSocialPost(editingPost.id, editForm);
    setSavingEdit(false);
    if (res.success) {
      const updated: SocialContentRecord = { ...editingPost, ...editForm } as SocialContentRecord;
      setRecords((prev) => prev.map((r) => (r.id === editingPost.id ? updated : r)));
      if (detailModalPost && detailModalPost.id === editingPost.id) {
        setDetailModalPost(updated);
      }
      setEditingPost(null);
      await showAlert({
        title: 'Changes Saved',
        text: `Day #${editingPost.day_number} has been updated successfully.`,
        icon: 'success',
      });
    } else {
      await showAlert({
        title: 'Save Failed',
        text: res.error || 'Failed to save changes.',
        icon: 'error',
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* ── 0. AUTOMATION STATUS CARD ─────────────────────────────────── */}
      <div
        className={`p-4 sm:p-5 rounded-2xl bg-gradient-to-r ${
          automationPaused
            ? 'from-amber-500/10 via-slate-500/10 to-amber-500/5 border-amber-500/30'
            : 'from-emerald-500/10 via-violet-500/10 to-indigo-500/10 border-emerald-500/30'
        } border shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4`}
      >
        <div className="flex items-start sm:items-center gap-3">
          <div className="relative mt-1 sm:mt-0 flex-shrink-0">
            {!automationPaused && (
              <div className="w-3 h-3 rounded-full bg-emerald-500 animate-ping absolute inset-0" />
            )}
            <div
              className={`w-3 h-3 rounded-full relative ${
                automationPaused ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
            />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`text-xs font-mono font-bold uppercase tracking-wider ${
                  automationPaused
                    ? 'text-amber-800 dark:text-amber-400'
                    : 'text-emerald-800 dark:text-emerald-400'
                }`}
              >
                {automationPaused ? 'Daily Automation Paused' : 'Daily Automation Active'}
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                  automationPaused
                    ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-500/30'
                    : 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-500/30'
                }`}
              >
                {automationPaused ? 'Paused • Manual Only' : '9:00 AM IST • 30 3 * * *'}
              </span>
            </div>
            <p className="text-xs text-slate-700 dark:text-zinc-300 font-mono mt-0.5">
              {automationPaused
                ? 'Automatic daily posting is paused. Click Resume Automation to re-enable or trigger individual posts manually.'
                : 'Automated 9:00 AM IST daily release via AI Art Director + Creative Studio → Buffer (LinkedIn & Instagram).'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap flex-shrink-0">
          <button
            type="button"
            onClick={handleToggleAutomation}
            className={`px-4 py-2 rounded-xl font-mono text-xs font-bold flex items-center gap-2 shadow-sm cursor-pointer transition-all border ${
              automationPaused
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500 shadow-emerald-500/20'
                : 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 border-amber-500/40'
            }`}
          >
            {automationPaused ? (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>Resume Automation</span>
              </>
            ) : (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>Pause Automation</span>
              </>
            )}
          </button>

          <button
            onClick={handleTriggerToday}
            disabled={triggeringGeneral}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-mono text-xs font-bold flex items-center gap-2 shadow-md shadow-violet-500/20 cursor-pointer disabled:opacity-50 transition-all"
          >
            <Zap className={`w-3.5 h-3.5 ${triggeringGeneral ? 'animate-bounce text-amber-300' : ''}`} />
            <span>{triggeringGeneral ? 'Processing Post...' : "Trigger Today's Post Now"}</span>
          </button>
        </div>
      </div>

      {/* ── 1. KPI Metric Intelligence Bar ─────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Days */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#0c0a1a] border border-slate-200 dark:border-white/[0.08] shadow-xs hover:border-violet-400 dark:hover:border-violet-500/40 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-zinc-400 font-bold">
              365-Day Engine
            </span>
            <div className="p-2 rounded-xl bg-violet-100 dark:bg-violet-500/10 text-violet-700 dark:text-violet-300">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono text-slate-900 dark:text-white">
              {stats.total}
            </span>
            <span className="text-xs text-slate-500 dark:text-zinc-400 font-mono">Days Mingled</span>
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-zinc-400 font-mono">
            <Sparkles className="w-3.5 h-3.5 text-violet-500" />
            <span>8 Distinct Design Styles</span>
          </div>
        </div>

        {/* Completed Posts */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#0c0a1a] border border-slate-200 dark:border-white/[0.08] shadow-xs hover:border-emerald-400 dark:hover:border-emerald-500/40 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-zinc-400 font-bold">
              Published Posts
            </span>
            <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono text-emerald-600 dark:text-emerald-400">
              {stats.completed}
            </span>
            <span className="text-xs text-slate-500 dark:text-zinc-400 font-mono">
              / {stats.total} ({stats.percent}%)
            </span>
          </div>
          <div className="mt-3 w-full bg-slate-100 dark:bg-white/[0.08] h-2 rounded-full overflow-hidden">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.max(stats.percent, 1)}%` }}
            />
          </div>
        </div>

        {/* Pending In Queue */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#0c0a1a] border border-slate-200 dark:border-white/[0.08] shadow-xs hover:border-amber-400 dark:hover:border-amber-500/40 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-zinc-400 font-bold">
              Pending Posts
            </span>
            <div className="p-2 rounded-xl bg-amber-100 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono text-amber-600 dark:text-amber-400">
              {stats.pending}
            </span>
            <span className="text-xs text-slate-500 dark:text-zinc-400 font-mono">Pending Posts</span>
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-zinc-400 font-mono">
            <Zap className="w-3.5 h-3.5 text-amber-500" />
            <span>Daily 9:00 AM Cron Release</span>
          </div>
        </div>

        {/* Next Up */}
        <div className="p-5 rounded-2xl bg-white dark:bg-[#0c0a1a] border border-slate-200 dark:border-white/[0.08] shadow-xs hover:border-cyan-400 dark:hover:border-cyan-500/40 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-zinc-400 font-bold">
              Next Up
            </span>
            <div className="p-2 rounded-xl bg-cyan-100 dark:bg-cyan-500/10 text-cyan-700 dark:text-cyan-300">
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono text-cyan-700 dark:text-cyan-400">
              {stats.nextPending ? `Day #${stats.nextPending.day_number}` : 'All Complete!'}
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-600 dark:text-zinc-400 truncate font-mono">
            {stats.nextPending
              ? `${stats.nextPending.headline_main} ${stats.nextPending.headline_highlight || ''}`
              : 'Complete campaign has been published!'}
          </p>
        </div>
      </div>

      {/* ── 2. Filters & Search Toolbar ─────────────────────────────────── */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#0c0a1a] border border-slate-200 dark:border-white/[0.08] shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500" />
            <input
              type="text"
              placeholder="Search by Day #, headline, category, slogan, caption, hashtags..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-10 pr-8 py-2.5 rounded-xl bg-slate-50 dark:bg-black/40 border border-slate-200 dark:border-white/[0.08] text-xs font-mono text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-hidden focus:border-violet-500 transition-colors"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white text-xs cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>

          {/* Refresh & View Mode */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => loadData(true)}
              disabled={refreshing}
              className="px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-white/[0.05] hover:bg-slate-200 dark:hover:bg-white/[0.1] text-xs font-mono text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-white/[0.08] flex items-center gap-2 transition-all cursor-pointer"
            >
              {refreshing ? <PyrowLoader size="xs" /> : <RefreshCw className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-black/40 border border-slate-200 dark:border-white/[0.08]">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-lg text-xs transition-all cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-violet-600 text-white shadow-xs'
                    : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                }`}
                title="Grid Card View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-lg text-xs transition-all cursor-pointer ${
                  viewMode === 'table'
                    ? 'bg-violet-600 text-white shadow-xs'
                    : 'text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                }`}
                title="Spreadsheet Table View"
              >
                <TableIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-white/[0.05]">
          {/* Status Tabs */}
          <div className="flex items-center gap-1">
            {[
              { id: 'all', label: `All (${records.length})` },
              { id: 'pending', label: `Pending (${stats.pending})` },
              { id: 'completed', label: `Completed (${stats.completed})` },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setStatusFilter(tab.id as any);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-mono transition-all cursor-pointer ${
                  statusFilter === tab.id
                    ? 'bg-violet-600 text-white font-bold shadow-xs'
                    : 'bg-slate-100 dark:bg-white/[0.04] text-slate-600 dark:text-zinc-400 hover:bg-slate-200 dark:hover:bg-white/[0.08]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Category Dropdown */}
          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-black/50 border border-slate-200 dark:border-white/[0.08] text-[11px] font-mono text-slate-700 dark:text-zinc-300 focus:outline-hidden focus:border-violet-500"
          >
            <option value="all">All Categories ({categories.length})</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          {/* Template Dropdown */}
          <select
            value={templateFilter}
            onChange={(e) => {
              setTemplateFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-black/50 border border-slate-200 dark:border-white/[0.08] text-[11px] font-mono text-slate-700 dark:text-zinc-300 focus:outline-hidden focus:border-violet-500"
          >
            <option value="all">All Templates ({templates.length})</option>
            {templates.map((t) => (
              <option key={t} value={t}>
                {TEMPLATE_STYLES[t]?.label || t}
              </option>
            ))}
          </select>

          {(statusFilter !== 'all' || categoryFilter !== 'all' || templateFilter !== 'all' || searchTerm) && (
            <button
              onClick={() => {
                setStatusFilter('all');
                setCategoryFilter('all');
                setTemplateFilter('all');
                setSearchTerm('');
                setCurrentPage(1);
              }}
              className="text-[11px] font-mono text-rose-500 hover:text-rose-600 dark:hover:text-rose-400 underline ml-auto cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* ── 3. Cards View or Table View ─────────────────────────────────── */}
      {loading ? (
        <div className="py-20 text-center">
          <PyrowLoader size="lg" className="mx-auto mb-3" />
          <p className="text-xs font-mono text-slate-500 dark:text-zinc-400">
            Connecting to Supabase Database...
          </p>
        </div>
      ) : filteredRecords.length === 0 ? (
        <div className="py-20 text-center rounded-2xl bg-white dark:bg-[#0c0a1a] border border-slate-200 dark:border-white/[0.08]">
          <AlertCircle className="w-10 h-10 text-slate-400 dark:text-zinc-600 mx-auto mb-3" />
          <h3 className="text-sm font-bold font-mono text-slate-700 dark:text-zinc-300">
            No posts found matching your criteria
          </h3>
          <p className="text-xs text-slate-500 dark:text-zinc-500 mt-1 font-mono">
            Adjust your filters or reset search terms.
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        /* ── Modern Professional Cards Grid ──────────────────────── */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {paginatedRecords.map((post) => {
            const tStyle = TEMPLATE_STYLES[post.ad_style] || {
              label: post.ad_style,
              badgeLight: 'bg-violet-100 text-violet-800 border-violet-200',
              badgeDark: 'dark:bg-violet-500/10 dark:text-violet-300 dark:border-violet-500/30',
              accentColor: '#8B5CF6',
            };
            const isProcessingThis = triggeringPostId === post.id;

            return (
              <div
                key={post.id}
                onClick={() => setDetailModalPost(post)}
                className={`rounded-2xl bg-white dark:bg-[#0c0a1a] border transition-all flex flex-col justify-between overflow-hidden shadow-xs hover:shadow-lg hover:-translate-y-0.5 cursor-pointer group ${
                  post.status === 'completed'
                    ? 'border-emerald-300 dark:border-emerald-500/30'
                    : 'border-slate-200 dark:border-white/[0.08] hover:border-violet-400 dark:hover:border-violet-500/50'
                }`}
              >
                <div>
                  {/* Card Visual Header */}
                  <div className="relative aspect-[16/9] w-full bg-slate-100 dark:bg-[#070512] overflow-hidden border-b border-slate-200 dark:border-white/[0.08]">
                    {post.image_url ? (
                      <>
                        <img
                          src={post.image_url}
                          alt={`Day ${post.day_number}`}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <span className="px-3 py-1.5 rounded-xl bg-white/90 text-slate-900 text-xs font-mono font-bold flex items-center gap-1.5 shadow-lg">
                            <Eye className="w-3.5 h-3.5" />
                            <span>View Full Post</span>
                          </span>
                        </div>
                      </>
                    ) : (
                      /* Clean Minimalist Template Banner — No Overlapping Badges */
                      <div className="w-full h-full p-4 pt-12 pb-3 flex flex-col justify-between relative bg-gradient-to-br from-slate-50 via-violet-50/40 to-slate-100 dark:from-[#0a071a] dark:via-[#130b2c] dark:to-[#070512]">
                        <div className="my-auto flex flex-col items-center justify-center text-center">
                          <div className="w-9 h-9 rounded-2xl bg-violet-100 dark:bg-violet-500/20 text-violet-600 dark:text-violet-400 flex items-center justify-center mb-1.5 shadow-xs">
                            <Sparkles className="w-4 h-4" />
                          </div>
                          <span className="text-xs font-bold font-mono text-slate-700 dark:text-zinc-200">
                            1080 × 1080 HD Ad Creative
                          </span>
                          <p className="text-[11px] text-slate-500 dark:text-zinc-400 font-mono mt-0.5">
                            Auto-generates on pipeline run
                          </p>
                        </div>

                        <div className="text-[10px] font-mono text-slate-400 dark:text-zinc-500 text-center">
                          Click to inspect post content →
                        </div>
                      </div>
                    )}

                    {/* Day Badge */}
                    <div className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-xl bg-white/95 dark:bg-black/90 backdrop-blur-md border border-slate-200 dark:border-white/20 text-slate-900 dark:text-white text-[11px] font-bold font-mono shadow-xs">
                      DAY #{String(post.day_number).padStart(3, '0')}
                    </div>

                    {/* Status Pill */}
                    <div className="absolute top-3 right-3 z-10">
                      {post.status === 'completed' ? (
                        <span className="px-2.5 py-1 rounded-xl bg-emerald-500 text-white text-[10px] font-bold font-mono flex items-center gap-1 shadow-md">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>PUBLISHED</span>
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-xl bg-amber-500 text-white text-[10px] font-bold font-mono flex items-center gap-1 shadow-md">
                          <Clock className="w-3 h-3" />
                          <span>READY</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-4 space-y-3">
                    {/* Category & Template row */}
                    <div className="flex items-center justify-between gap-1.5 flex-wrap">
                      <span className="text-[10px] px-2.5 py-0.5 rounded-md font-mono font-bold bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-white/[0.08]">
                        {post.category}
                      </span>
                      <span
                        className={`text-[10px] px-2.5 py-0.5 rounded-md font-mono font-bold border ${tStyle.badgeLight} ${tStyle.badgeDark}`}
                      >
                        {tStyle.label}
                      </span>
                    </div>

                    {/* Headline */}
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                        {post.headline_main}{' '}
                        {post.headline_highlight && (
                          <span className="text-violet-600 dark:text-violet-400">
                            {post.headline_highlight}
                          </span>
                        )}
                      </h4>
                      {post.slogan && (
                        <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1 italic line-clamp-2">
                          "{post.slogan}"
                        </p>
                      )}
                    </div>

                    {/* 4 Bullet Points */}
                    <div className="space-y-1 pt-2 border-t border-slate-100 dark:border-white/[0.06]">
                      {[post.key_point_1, post.key_point_2, post.key_point_3, post.key_point_4]
                        .filter(Boolean)
                        .map((pt, i) => (
                          <div
                            key={i}
                            className="flex items-start gap-1.5 text-[11px] font-mono text-slate-600 dark:text-zinc-300"
                          >
                            <span className="text-violet-500 font-bold">•</span>
                            <span className="line-clamp-1">{pt}</span>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>

                {/* Footer Action Bar with Post Now & Redo/Repost Buttons */}
                <div
                  className="p-3 bg-slate-50 dark:bg-white/[0.02] border-t border-slate-200 dark:border-white/[0.08] flex items-center justify-between gap-1.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center gap-1.5">
                    {/* Copy Caption */}
                    <button
                      onClick={() => handleCopyCaption(post)}
                      className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-white/[0.08] text-slate-600 dark:text-zinc-400 transition-colors cursor-pointer text-xs"
                      title="Copy Caption + Tags"
                    >
                      {copiedId === post.id ? (
                        <Check className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>

                    {/* Edit post */}
                    <button
                      onClick={() => openEditModal(post)}
                      className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-white/[0.08] text-slate-600 dark:text-zinc-400 transition-colors cursor-pointer text-xs"
                      title="Edit Post Content"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {/* Repost / Redo Button (for completed posts) */}
                    {post.status === 'completed' ? (
                      <button
                        onClick={() => handleRedoPost(post)}
                        disabled={isProcessingThis}
                        className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-500/20 border border-amber-300 dark:border-amber-500/30 flex items-center gap-1 cursor-pointer transition-all disabled:opacity-50"
                        title="Reset & Repost to Buffer"
                      >
                        <RotateCcw className={`w-3 h-3 ${isProcessingThis ? 'animate-spin' : ''}`} />
                        <span>{isProcessingThis ? 'Processing...' : 'Redo / Repost'}</span>
                      </button>
                    ) : (
                      <>
                        {/* Generate / Regenerate Image Button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleGenerateImage(post);
                          }}
                          disabled={isProcessingThis}
                          className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold bg-emerald-600/15 hover:bg-emerald-600/25 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 flex items-center gap-1 cursor-pointer transition-all disabled:opacity-50"
                          title={post.image_url ? 'Regenerate Image' : 'Generate Image'}
                        >
                          <ImageIcon className="w-3 h-3" />
                          <span>{post.image_url ? 'Regen Img' : 'Gen Img'}</span>
                        </button>
                        {/* Post Now Button (for pending posts) */}
                        <button
                          onClick={() => handleTriggerSpecificDay(post)}
                          disabled={isProcessingThis}
                          className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold bg-violet-600 hover:bg-violet-500 text-white flex items-center gap-1 cursor-pointer transition-all disabled:opacity-50 shadow-xs"
                          title="Generate & Post Immediately"
                        >
                          <Play className={`w-3 h-3 ${isProcessingThis ? 'animate-spin' : ''}`} />
                          <span>{isProcessingThis ? 'Posting...' : 'Post Now'}</span>
                        </button>
                      </>
                    )}

                    {/* View Details Button */}
                    <button
                      onClick={() => setDetailModalPost(post)}
                      className="px-2 py-1 rounded-lg text-[10px] font-mono text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-white/10 cursor-pointer"
                    >
                      Details
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* ── Spreadsheet Table View ──────────────────────────────── */
        <div className="rounded-2xl bg-white dark:bg-[#0c0a1a] border border-slate-200 dark:border-white/[0.08] overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-slate-50 dark:bg-black/50 border-b border-slate-200 dark:border-white/[0.08] text-[10px] uppercase text-slate-500 dark:text-zinc-400 tracking-wider">
                <tr>
                  <th className="p-3.5">Day</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Headline & Topic</th>
                  <th className="p-3.5">Category</th>
                  <th className="p-3.5">Design Template</th>
                  <th className="p-3.5">Image</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                {paginatedRecords.map((post) => {
                  const tStyle = TEMPLATE_STYLES[post.ad_style] || {
                    label: post.ad_style,
                    badgeLight: 'bg-violet-100 text-violet-800 border-violet-200',
                    badgeDark: 'dark:bg-violet-500/10 dark:text-violet-300 dark:border-violet-500/30',
                    accentColor: '#8B5CF6',
                  };
                  const isProcessingThis = triggeringPostId === post.id;

                  return (
                    <tr
                      key={post.id}
                      onClick={() => setDetailModalPost(post)}
                      className="hover:bg-slate-50 dark:hover:bg-white/[0.02] transition-colors cursor-pointer"
                    >
                      <td className="p-3.5 font-bold text-slate-900 dark:text-white">
                        #{String(post.day_number).padStart(3, '0')}
                      </td>
                      <td className="p-3.5">
                        {post.status === 'completed' ? (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-500/30 text-[10px] font-bold inline-flex items-center gap-1">
                            <CheckCircle2 className="w-2.5 h-2.5" />
                            Completed
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-400 border border-amber-300 dark:border-amber-500/30 text-[10px] font-bold inline-flex items-center gap-1">
                            <Clock className="w-2.5 h-2.5" />
                            Pending
                          </span>
                        )}
                      </td>
                      <td className="p-3.5 max-w-xs">
                        <p className="font-bold text-slate-900 dark:text-zinc-200 truncate">
                          {post.headline_main}{' '}
                          <span className="text-violet-600 dark:text-violet-400">
                            {post.headline_highlight}
                          </span>
                        </p>
                        {post.slogan && (
                          <p className="text-[10px] text-slate-500 dark:text-zinc-500 truncate mt-0.5">
                            {post.slogan}
                          </p>
                        )}
                      </td>
                      <td className="p-3.5">
                        <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-zinc-300 border border-slate-200 dark:border-white/[0.08]">
                          {post.category}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-md font-bold border ${tStyle.badgeLight} ${tStyle.badgeDark}`}
                        >
                          {tStyle.label}
                        </span>
                      </td>
                      <td className="p-3.5">
                        {post.image_url ? (
                          <div className="w-10 h-10 rounded-lg overflow-hidden border border-slate-300 dark:border-white/20">
                            <img
                              src={post.image_url}
                              alt="Thumbnail"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ) : (
                          <span className="text-[10px] text-slate-400 dark:text-zinc-600 font-mono">
                            Pending
                          </span>
                        )}
                      </td>
                      <td className="p-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleCopyCaption(post)}
                            className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-white/[0.08] text-slate-600 dark:text-zinc-400 cursor-pointer"
                            title="Copy Caption"
                          >
                            {copiedId === post.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-500" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                          {post.status === 'completed' ? (
                            <button
                              onClick={() => handleRedoPost(post)}
                              disabled={isProcessingThis}
                              className="px-2 py-1 rounded-md text-[10px] bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-500/30 cursor-pointer"
                            >
                              Redo
                            </button>
                          ) : (
                            <button
                              onClick={() => handleTriggerSpecificDay(post)}
                              disabled={isProcessingThis}
                              className="px-2 py-1 rounded-md text-[10px] bg-violet-600 text-white cursor-pointer"
                            >
                              Post
                            </button>
                          )}
                          <button
                            onClick={() => openEditModal(post)}
                            className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-white/[0.08] text-slate-600 dark:text-zinc-400 cursor-pointer"
                            title="Edit"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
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

      {/* ── 4. Pagination ──────────────────────────────────────────────── */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs font-mono text-slate-500 dark:text-zinc-400 pt-3 border-t border-slate-200 dark:border-white/[0.08]">
          <span>
            Showing {(currentPage - 1) * pageSize + 1} to{' '}
            {Math.min(currentPage * pageSize, filteredRecords.length)} of{' '}
            {filteredRecords.length} posts
          </span>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.05] border border-slate-200 dark:border-white/[0.08] disabled:opacity-40 cursor-pointer text-slate-700 dark:text-zinc-300"
            >
              Previous
            </button>
            <span className="px-3 py-1.5 text-slate-800 dark:text-zinc-200 font-bold">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.05] border border-slate-200 dark:border-white/[0.08] disabled:opacity-40 cursor-pointer text-slate-700 dark:text-zinc-300"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* ── 5. FULL DETAIL MODAL (With Post Now & Redo Buttons) ─────────── */}
      <AnimatePresence>
        {detailModalPost && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="max-w-3xl w-full my-8 bg-white dark:bg-[#0e0c1f] border border-slate-200 dark:border-white/10 rounded-3xl overflow-hidden shadow-2xl flex flex-col"
            >
              {/* Modal Top Bar */}
              <div className="p-5 border-b border-slate-200 dark:border-white/10 flex items-center justify-between bg-slate-50 dark:bg-white/[0.02]">
                <div className="flex items-center gap-3">
                  <div className="px-3 py-1 rounded-xl bg-violet-600 text-white font-mono font-bold text-xs shadow-xs">
                    DAY #{String(detailModalPost.day_number).padStart(3, '0')}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white font-mono">
                      {detailModalPost.category}
                    </h3>
                    <p className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">
                      Template: {TEMPLATE_STYLES[detailModalPost.ad_style]?.label || detailModalPost.ad_style}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {detailModalPost.status === 'completed' ? (
                    <button
                      onClick={() => handleRedoPost(detailModalPost)}
                      disabled={triggeringPostId === detailModalPost.id}
                      className="px-3 py-1.5 rounded-xl text-xs font-mono font-bold bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-500/30 flex items-center gap-1.5 cursor-pointer hover:bg-amber-100 transition-colors"
                      title="Reset post status to pending so it can be reposted"
                    >
                      <RotateCcw className={`w-3.5 h-3.5 ${triggeringPostId === detailModalPost.id ? 'animate-spin' : ''}`} />
                      <span>Redo / Repost</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => handleTriggerSpecificDay(detailModalPost)}
                      disabled={triggeringPostId === detailModalPost.id}
                      className="px-3 py-1.5 rounded-xl text-xs font-mono font-bold bg-violet-600 hover:bg-violet-500 text-white flex items-center gap-1.5 cursor-pointer shadow-xs"
                      title="Post immediately to Buffer"
                    >
                      <Play className={`w-3.5 h-3.5 ${triggeringPostId === detailModalPost.id ? 'animate-spin' : ''}`} />
                      <span>Post Now</span>
                    </button>
                  )}

                  <button
                    onClick={() => setDetailModalPost(null)}
                    className="p-2 rounded-xl hover:bg-slate-200 dark:hover:bg-white/10 text-slate-600 dark:text-zinc-400 cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Modal Body */}
              <div className="p-6 space-y-6 overflow-y-auto max-h-[75vh]">
                {/* Visual Image Section */}
                {detailModalPost.image_url ? (
                  <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 bg-black aspect-square max-h-96 mx-auto relative group">
                    <img
                      src={detailModalPost.image_url}
                      alt="Generated Ad"
                      className="w-full h-full object-contain"
                    />
                    <a
                      href={detailModalPost.image_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="absolute bottom-3 right-3 px-3 py-1.5 rounded-xl bg-white/90 dark:bg-black/80 backdrop-blur-md text-slate-900 dark:text-white text-xs font-mono font-bold flex items-center gap-1.5 shadow-lg"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download HD Image</span>
                    </a>
                  </div>
                ) : (
                  <div className="p-6 rounded-2xl bg-gradient-to-br from-violet-50 to-indigo-50 dark:from-violet-950/20 dark:to-indigo-950/20 border border-violet-200 dark:border-violet-500/20 text-center space-y-2">
                    <Sparkles className="w-8 h-8 text-violet-600 dark:text-violet-400 mx-auto" />
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white font-mono">
                      Image Auto-Generates on Pipeline Run
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-zinc-400 font-mono max-w-md mx-auto">
                      Scheduled for automatic 9:00 AM release via Supabase pg_cron. You can also click <strong>"Post Now"</strong> above to release it immediately.
                    </p>
                  </div>
                )}

                {/* Headline & Slogan */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] space-y-2">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-violet-600 dark:text-violet-400 font-bold block">
                    Ad Creative Headline
                  </span>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    {detailModalPost.headline_main}{' '}
                    <span className="text-violet-600 dark:text-violet-400">
                      {detailModalPost.headline_highlight}
                    </span>
                  </h2>
                  {detailModalPost.slogan && (
                    <p className="text-xs text-slate-600 dark:text-zinc-400 italic">
                      "{detailModalPost.slogan}"
                    </p>
                  )}
                  {detailModalPost.cta_badge && (
                    <div className="pt-2">
                      <span className="inline-block px-3 py-1 rounded-full text-xs font-mono font-bold bg-violet-600 text-white shadow-xs">
                        {detailModalPost.cta_badge}
                      </span>
                    </div>
                  )}
                </div>

                {/* 4 Bullet Points */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] space-y-2">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-violet-600 dark:text-violet-400 font-bold block">
                    Key Value Takeaways
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      detailModalPost.key_point_1,
                      detailModalPost.key_point_2,
                      detailModalPost.key_point_3,
                      detailModalPost.key_point_4,
                    ]
                      .filter(Boolean)
                      .map((pt, i) => (
                        <div
                          key={i}
                          className="p-2.5 rounded-xl bg-white dark:bg-black/30 border border-slate-200 dark:border-white/5 text-xs font-mono text-slate-800 dark:text-zinc-200 flex items-start gap-2"
                        >
                          <span className="text-violet-500 font-bold">{i + 1}.</span>
                          <span>{pt}</span>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Caption & Hashtags */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.08] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-violet-600 dark:text-violet-400 font-bold">
                      LinkedIn & Instagram Caption
                    </span>
                    <button
                      onClick={() => handleCopyCaption(detailModalPost)}
                      className="px-2.5 py-1 rounded-lg bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300 text-xs font-mono flex items-center gap-1.5 cursor-pointer hover:bg-violet-200 transition-colors"
                    >
                      {copiedId === detailModalPost.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Caption</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-xs font-mono text-slate-800 dark:text-zinc-200 whitespace-pre-wrap leading-relaxed p-3 rounded-xl bg-white dark:bg-black/40 border border-slate-200 dark:border-white/5">
                    {detailModalPost.caption}
                  </p>
                  {detailModalPost.hashtags && (
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-slate-500 dark:text-zinc-500 font-bold block mb-1">
                        Hashtags
                      </span>
                      <p className="text-xs font-mono text-violet-600 dark:text-violet-400">
                        {detailModalPost.hashtags}
                      </p>
                    </div>
                  )}
                </div>

                {/* Buffer Publication IDs */}
                {detailModalPost.status === 'completed' && (
                  <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 text-xs font-mono space-y-1.5 text-emerald-900 dark:text-emerald-300">
                    <div className="font-bold flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Published via Buffer API</span>
                    </div>
                    {detailModalPost.published_at && (
                      <p className="text-slate-600 dark:text-zinc-400 text-[11px]">
                        Published At: {new Date(detailModalPost.published_at).toLocaleString()}
                      </p>
                    )}
                    {detailModalPost.buffer_linkedin_id && (
                      <p className="text-slate-600 dark:text-zinc-400 text-[11px]">
                        LinkedIn ID: {detailModalPost.buffer_linkedin_id}
                      </p>
                    )}
                    {detailModalPost.buffer_instagram_id && (
                      <p className="text-slate-600 dark:text-zinc-400 text-[11px]">
                        Instagram ID: {detailModalPost.buffer_instagram_id}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="p-4 border-t border-slate-200 dark:border-white/10 flex items-center justify-between bg-slate-50 dark:bg-white/[0.02]">
                <button
                  onClick={() => openEditModal(detailModalPost)}
                  className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-white/10 hover:bg-slate-300 dark:hover:bg-white/20 text-slate-800 dark:text-white font-mono text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Edit3 className="w-4 h-4" />
                  <span>Edit Content</span>
                </button>

                <div className="flex items-center gap-2">
                  {detailModalPost.status === 'completed' ? (
                    <button
                      onClick={() => handleRedoPost(detailModalPost)}
                      disabled={triggeringPostId === detailModalPost.id}
                      className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-mono text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs"
                    >
                      <RotateCcw className={`w-3.5 h-3.5 ${triggeringPostId === detailModalPost.id ? 'animate-spin' : ''}`} />
                      <span>Redo / Repost</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => handleTriggerSpecificDay(detailModalPost)}
                      disabled={triggeringPostId === detailModalPost.id}
                      className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-mono text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs"
                    >
                      <Play className={`w-3.5 h-3.5 ${triggeringPostId === detailModalPost.id ? 'animate-spin' : ''}`} />
                      <span>Post Now</span>
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── 6. EDIT POST MODAL ─────────────────────────────────────────── */}
      <AnimatePresence>
        {editingPost && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="max-w-2xl w-full my-8 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden shadow-2xl"
            >
              <div className="p-5 border-b border-slate-200 dark:border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-violet-500 font-bold">
                    Edit Social Content Record
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Day #{editingPost.day_number} — {editingPost.category}
                  </h3>
                </div>
                <button
                  onClick={() => setEditingPost(null)}
                  className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 dark:text-zinc-400 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto font-mono text-xs">
                {/* Headline Main & Highlight */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-zinc-400 mb-1">
                      Headline Main
                    </label>
                    <input
                      type="text"
                      value={editForm.headline_main || ''}
                      onChange={(e) =>
                        setEditForm((prev) => ({ ...prev, headline_main: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-black/50 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-zinc-400 mb-1">
                      Headline Highlight
                    </label>
                    <input
                      type="text"
                      value={editForm.headline_highlight || ''}
                      onChange={(e) =>
                        setEditForm((prev) => ({ ...prev, headline_highlight: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-black/50 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                {/* Slogan & CTA */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-zinc-400 mb-1">
                      Slogan / Subtitle
                    </label>
                    <input
                      type="text"
                      value={editForm.slogan || ''}
                      onChange={(e) =>
                        setEditForm((prev) => ({ ...prev, slogan: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-black/50 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-zinc-400 mb-1">
                      CTA Badge
                    </label>
                    <input
                      type="text"
                      value={editForm.cta_badge || ''}
                      onChange={(e) =>
                        setEditForm((prev) => ({ ...prev, cta_badge: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-black/50 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                {/* Key Points 1 - 4 */}
                <div className="space-y-2">
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-zinc-400">
                    Key Bullet Points (1 to 4)
                  </label>
                  {[1, 2, 3, 4].map((num) => {
                    const key = `key_point_${num}` as keyof SocialContentRecord;
                    return (
                      <input
                        key={num}
                        type="text"
                        placeholder={`Bullet ${num}`}
                        value={(editForm[key] as string) || ''}
                        onChange={(e) =>
                          setEditForm((prev) => ({ ...prev, [key]: e.target.value }))
                        }
                        className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-black/50 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-xs mb-1.5"
                      />
                    );
                  })}
                </div>

                {/* Caption */}
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-zinc-400 mb-1">
                    Post Caption
                  </label>
                  <textarea
                    rows={4}
                    value={editForm.caption || ''}
                    onChange={(e) =>
                      setEditForm((prev) => ({ ...prev, caption: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-black/50 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-xs"
                  />
                </div>

                {/* Hashtags */}
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-zinc-400 mb-1">
                    Hashtags
                  </label>
                  <input
                    type="text"
                    value={editForm.hashtags || ''}
                    onChange={(e) =>
                      setEditForm((prev) => ({ ...prev, hashtags: e.target.value }))
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-black/50 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white"
                  />
                </div>

                {/* Status */}
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-zinc-400 mb-1">
                    Release Status
                  </label>
                  <select
                    value={editForm.status || 'pending'}
                    onChange={(e) =>
                      setEditForm((prev) => ({
                        ...prev,
                        status: e.target.value as any,
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-black/50 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white"
                  >
                    <option value="pending">Pending</option>
                    <option value="completed">Completed (Published)</option>
                    <option value="paused">Paused</option>
                  </select>
                </div>
              </div>

              {/* Modal footer */}
              <div className="p-4 border-t border-slate-200 dark:border-white/10 flex items-center justify-end gap-2">
                <button
                  onClick={() => setEditingPost(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-zinc-300 font-mono text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveEdit}
                  disabled={savingEdit}
                  className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-mono text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {savingEdit ? <PyrowLoader size="xs" /> : <Save className="w-3.5 h-3.5" />}
                  <span>{savingEdit ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {(savingEdit || triggeringPostId) && (
        <PyrowLoader
          overlay
          size="xl"
          label={savingEdit ? 'Saving Social Post...' : 'Processing Social Automation...'}
        />
      )}
    </div>
  );
};
