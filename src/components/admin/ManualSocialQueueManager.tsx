import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Edit3,
  Instagram,
  Linkedin,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
  AlertCircle,
  X,
  Zap,
  Image as ImageIcon,
  ChevronLeft,
  ChevronRight,
  Layers,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { uploadDeliverableFiles } from '../../lib/hrService';
import { showAlert, confirmAction } from '../../lib/sweetAlert';

export interface ManualSocialPost {
  id: string;
  title: string | null;
  caption: string;
  hashtags: string | null;
  image_url: string;
  image_urls?: string[] | null;
  platforms: string[];
  scheduled_date: string;
  scheduled_time?: string | null;
  status: 'pending' | 'completed' | 'failed' | 'paused';
  buffer_linkedin_id: string | null;
  buffer_instagram_id: string | null;
  published_at: string | null;
  error_message: string | null;
  created_at: string;
  updated_at: string;
}

interface SlideItem {
  id: string;
  url?: string;
  file?: File;
  preview: string;
  isLocal?: boolean;
}

function getPostImages(post: ManualSocialPost): string[] {
  if (Array.isArray(post.image_urls) && post.image_urls.filter(Boolean).length > 0) {
    return post.image_urls.filter(Boolean);
  }
  return post.image_url ? [post.image_url] : [];
}

const MAX_CAROUSEL_SLIDES = 10;

function getTodayDateString() {
  const now = new Date();
  const ist = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
  return ist.toISOString().slice(0, 10);
}

function getCurrentTimeIST() {
  const now = new Date();
  const ist = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
  return ist.toISOString().slice(11, 16);
}

function formatTime12h(hhmm?: string | null) {
  const raw = (hhmm || '09:00').slice(0, 5);
  const [hStr, mStr] = raw.split(':');
  const h = Number(hStr);
  if (Number.isNaN(h)) return raw;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr || '00'} ${suffix}`;
}

export const ManualSocialQueueManager: React.FC<{ isMasterAdmin?: boolean }> = ({
  isMasterAdmin = false,
}) => {
  const [posts, setPosts] = useState<ManualSocialPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'completed' | 'failed' | 'paused'>('all');

  // Form state (create / edit)
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [hashtags, setHashtags] = useState('');
  const [scheduledDate, setScheduledDate] = useState(getTodayDateString());
  const [scheduledTime, setScheduledTime] = useState(getCurrentTimeIST());
  const [platforms, setPlatforms] = useState<string[]>(['linkedin', 'instagram']);
  const [imageUrl, setImageUrl] = useState('');
  const [slides, setSlides] = useState<SlideItem[]>([]);
  const [cardSlideIndex, setCardSlideIndex] = useState<Record<string, number>>({});
  const [saving, setSaving] = useState(false);
  const [postingNowId, setPostingNowId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const todayIst = getTodayDateString();

  const loadPosts = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const { data, error } = await supabase
        .from('manual_social_posts')
        .select('*')
        .order('scheduled_date', { ascending: true })
        .order('created_at', { ascending: true });
      if (error) throw error;
      setPosts((data || []) as ManualSocialPost[]);
    } catch (err: any) {
      console.error('Failed to load manual social posts:', err);
      await showAlert({
        title: 'Failed to Load Queue',
        text: err?.message || 'Unable to fetch manual social posts.',
        icon: 'error',
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const clearSlides = (items: SlideItem[]) => {
    items.forEach((s) => {
      if (s.isLocal) URL.revokeObjectURL(s.preview);
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setCaption('');
    setHashtags('');
    setScheduledDate(getTodayDateString());
    setScheduledTime(getCurrentTimeIST());
    setPlatforms(['linkedin', 'instagram']);
    setImageUrl('');
    setSlides((prev) => {
      clearSlides(prev);
      return [];
    });
    setShowForm(false);
  };

  const openEdit = (post: ManualSocialPost) => {
    setEditingId(post.id);
    setTitle(post.title || '');
    setCaption(post.caption || '');
    setHashtags(post.hashtags || '');
    setScheduledDate(post.scheduled_date || getTodayDateString());
    setScheduledTime((post.scheduled_time || '09:00').slice(0, 5));
    setPlatforms(post.platforms?.length ? post.platforms : ['linkedin', 'instagram']);
    setImageUrl('');
    const existingUrls = getPostImages(post);
    setSlides((prev) => {
      clearSlides(prev);
      return existingUrls.map((url, i) => ({
        id: `existing-${post.id}-${i}-${Date.now()}`,
        url,
        preview: url,
        isLocal: false,
      }));
    });
    setShowForm(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = Array.from(e.target.files || []);
    e.target.value = '';
    if (fileList.length === 0) return;

    const validFiles = fileList.filter((f) => f.type.startsWith('image/'));
    if (validFiles.length === 0) {
      showAlert({ title: 'Invalid File', text: 'Please select image files (PNG, JPG, WebP).', icon: 'warning' });
      return;
    }

    const remaining = MAX_CAROUSEL_SLIDES - slides.length;
    if (remaining <= 0) {
      showAlert({
        title: 'Slide Limit Reached',
        text: `Carousel posts support up to ${MAX_CAROUSEL_SLIDES} images.`,
        icon: 'warning',
      });
      return;
    }

    const toAdd = validFiles.slice(0, remaining);
    if (validFiles.length > remaining) {
      showAlert({
        title: 'Trimmed to 10 Slides',
        text: `Added ${remaining} image(s) to stay within the ${MAX_CAROUSEL_SLIDES}-slide carousel limit.`,
        icon: 'info',
      });
    }

    const newItems: SlideItem[] = toAdd.map((file, idx) => ({
      id: `local-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
      file,
      preview: URL.createObjectURL(file),
      isLocal: true,
    }));
    setSlides((prev) => [...prev, ...newItems]);
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrl.trim();
    if (!trimmed) return;
    if (!/^https?:\/\//i.test(trimmed)) {
      showAlert({ title: 'Invalid URL', text: 'Enter a valid HTTPS image URL.', icon: 'warning' });
      return;
    }
    if (slides.length >= MAX_CAROUSEL_SLIDES) {
      showAlert({
        title: 'Slide Limit Reached',
        text: `Carousel posts support up to ${MAX_CAROUSEL_SLIDES} images.`,
        icon: 'warning',
      });
      return;
    }
    setSlides((prev) => [
      ...prev,
      {
        id: `url-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        url: trimmed,
        preview: trimmed,
        isLocal: false,
      },
    ]);
    setImageUrl('');
  };

  const moveSlide = (index: number, dir: -1 | 1) => {
    setSlides((prev) => {
      const next = index + dir;
      if (next < 0 || next >= prev.length) return prev;
      const copy = [...prev];
      [copy[index], copy[next]] = [copy[next], copy[index]];
      return copy;
    });
  };

  const removeSlide = (id: string) => {
    setSlides((prev) => {
      const target = prev.find((s) => s.id === id);
      if (target?.isLocal) URL.revokeObjectURL(target.preview);
      return prev.filter((s) => s.id !== id);
    });
  };

  const togglePlatform = (p: 'linkedin' | 'instagram') => {
    setPlatforms((prev) =>
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!caption.trim()) {
      await showAlert({ title: 'Caption Required', text: 'Please write a caption for your post.', icon: 'warning' });
      return;
    }
    if (platforms.length === 0) {
      await showAlert({ title: 'Select Platform', text: 'Choose at least LinkedIn or Instagram.', icon: 'warning' });
      return;
    }
    const pendingUrl = imageUrl.trim() && /^https?:\/\//i.test(imageUrl.trim()) ? imageUrl.trim() : '';
    const effectiveSlides: SlideItem[] = pendingUrl
      ? [...slides, { id: `pending-url-${Date.now()}`, url: pendingUrl, preview: pendingUrl, isLocal: false }]
      : slides;

    if (effectiveSlides.length === 0) {
      await showAlert({ title: 'Image Required', text: 'Upload at least 1 poster image (or up to 10 for a carousel).', icon: 'warning' });
      return;
    }

    setSaving(true);
    try {
      const filesToUpload = effectiveSlides.filter((s) => s.file).map((s) => s.file as File);
      let uploadedIdx = 0;
      let uploadedResults: { path: string }[] = [];

      if (filesToUpload.length > 0) {
        uploadedResults = await uploadDeliverableFiles('manual-social-posts', filesToUpload);
        if (uploadedResults.length !== filesToUpload.length || uploadedResults.some((u) => !u?.path)) {
          throw new Error('One or more images failed to upload.');
        }
      }

      const finalUrls = effectiveSlides.map((s) => {
        if (s.file) {
          const url = uploadedResults[uploadedIdx]?.path;
          uploadedIdx += 1;
          return url;
        }
        return s.url || s.preview;
      }).filter(Boolean);

      const payload: Record<string, any> = {
        title: title.trim() || null,
        caption: caption.trim(),
        hashtags: hashtags.trim() || null,
        image_url: finalUrls[0],
        image_urls: finalUrls,
        platforms,
        scheduled_date: scheduledDate || getTodayDateString(),
        scheduled_time: (scheduledTime || '09:00').slice(0, 5),
        updated_at: new Date().toISOString(),
      };

      const isMissingColError = (err: any) =>
        /image_urls/i.test(err?.message || '') && /column|schema cache/i.test(err?.message || '');

      if (editingId) {
        const { error } = await supabase
          .from('manual_social_posts')
          .update(payload)
          .eq('id', editingId);
        if (error) {
          if (isMissingColError(error)) {
            if (finalUrls.length > 1) {
              throw new Error(
                'Database column "image_urls" is missing for multi-image carousels. Run supabase/migrations/20261228_manual_social_carousel.sql in Supabase SQL Editor.'
              );
            }
            const { image_urls: _drop, ...fallbackPayload } = payload;
            const retry = await supabase.from('manual_social_posts').update(fallbackPayload).eq('id', editingId);
            if (retry.error) throw retry.error;
          } else {
            throw error;
          }
        }
        await showAlert({
          title: 'Post Updated ✓',
          text: finalUrls.length > 1 ? `Carousel post (${finalUrls.length} slides) updated.` : 'Your scheduled post has been updated.',
          icon: 'success',
        });
      } else {
        const { error } = await supabase
          .from('manual_social_posts')
          .insert({ ...payload, status: 'pending' });
        if (error) {
          if (isMissingColError(error)) {
            if (finalUrls.length > 1) {
              throw new Error(
                'Database column "image_urls" is missing for multi-image carousels. Run supabase/migrations/20261228_manual_social_carousel.sql in Supabase SQL Editor.'
              );
            }
            const { image_urls: _drop, ...fallbackPayload } = payload;
            const retry = await supabase.from('manual_social_posts').insert({ ...fallbackPayload, status: 'pending' });
            if (retry.error) throw retry.error;
          } else {
            throw error;
          }
        }
        await showAlert({
          title: isMasterAdmin ? 'Added to Queue ✓' : 'Post Saved ✓',
          text: `${finalUrls.length > 1 ? `Carousel (${finalUrls.length} slides)` : 'Post'} queued for ${payload.scheduled_date} at ${formatTime12h(payload.scheduled_time)} IST. Click "Trigger Now" whenever you want to publish.`,
          icon: 'success',
        });
      }

      resetForm();
      await loadPosts(true);
    } catch (err: any) {
      await showAlert({
        title: 'Save Failed',
        text: err?.message || 'Unable to save manual post.',
        icon: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePause = async (post: ManualSocialPost) => {
    const nextStatus = post.status === 'paused' ? 'pending' : 'paused';
    try {
      const { error } = await supabase
        .from('manual_social_posts')
        .update({ status: nextStatus, updated_at: new Date().toISOString() })
        .eq('id', post.id);
      if (error) throw error;
      setPosts((prev) => prev.map((p) => (p.id === post.id ? { ...p, status: nextStatus } : p)));
    } catch (err: any) {
      await showAlert({ title: 'Update Failed', text: err?.message, icon: 'error' });
    }
  };

  const handleRetry = async (post: ManualSocialPost) => {
    try {
      const { error } = await supabase
        .from('manual_social_posts')
        .update({ status: 'pending', error_message: null, updated_at: new Date().toISOString() })
        .eq('id', post.id);
      if (error) throw error;
      setPosts((prev) =>
        prev.map((p) => (p.id === post.id ? { ...p, status: 'pending', error_message: null } : p))
      );
      await showAlert({ title: 'Re-Queued ✓', text: 'This post will be picked up by the next 9:00 AM IST run.', icon: 'success' });
    } catch (err: any) {
      await showAlert({ title: 'Retry Failed', text: err?.message, icon: 'error' });
    }
  };

  const handleDelete = async (post: ManualSocialPost) => {
    const ok = await confirmAction({
      title: 'Delete Manual Post?',
      text: `Remove "${post.title || post.caption.slice(0, 40)}" from the queue?`,
      confirmButtonText: 'Yes, Delete',
      cancelButtonText: 'Cancel',
      danger: true,
    });
    if (!ok) return;
    try {
      const { error } = await supabase.from('manual_social_posts').delete().eq('id', post.id);
      if (error) throw error;
      setPosts((prev) => prev.filter((p) => p.id !== post.id));
    } catch (err: any) {
      await showAlert({ title: 'Delete Failed', text: err?.message, icon: 'error' });
    }
  };

  const handlePostNow = async (post: ManualSocialPost) => {
    const ok = await confirmAction({
      title: 'Publish Post Now?',
      text: `Publish "${post.title || post.caption.slice(0, 40)}" immediately to ${post.platforms.join(' & ')}?`,
      confirmButtonText: 'Yes, Post Now',
      cancelButtonText: 'Cancel',
    });
    if (!ok) return;

    setPostingNowId(post.id);
    try {
      const { data, error } = await supabase.functions.invoke('social-post', {
        body: { action: 'trigger-manual', id: post.id },
      });
      if (error) throw new Error(error.message || 'Unable to trigger publish.');
      if (!data?.success) throw new Error(data?.error || 'Publish failed.');

      await showAlert({
        title: 'Published Live ✓',
        text: 'Your post has been published immediately!',
        icon: 'success',
      });
      await loadPosts(true);
    } catch (err: any) {
      await showAlert({
        title: 'Publish Failed',
        text: err?.message || 'Unable to publish right now.',
        icon: 'error',
      });
      await loadPosts(true);
    } finally {
      setPostingNowId(null);
    }
  };

  const handleTriggerNext = async () => {
    const nextPost = posts.find((p) => p.status === 'pending');
    if (!nextPost) {
      await showAlert({
        title: 'Queue Empty',
        text: 'No pending posts in the queue right now. Upload a post first.',
        icon: 'info',
      });
      return;
    }
    await handlePostNow(nextPost);
  };

  const handleCopyCaption = async (post: ManualSocialPost) => {
    const fullText = [post.caption, post.hashtags].filter(Boolean).join('\n\n');
    try {
      await navigator.clipboard.writeText(fullText);
      setCopiedId(post.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {}
  };

  const stats = useMemo(() => {
    const queued = posts.filter((p) => p.status === 'pending').length;
    const dueToday = posts.filter((p) => p.status === 'pending' && p.scheduled_date <= todayIst).length;
    const published = posts.filter((p) => p.status === 'completed').length;
    const failed = posts.filter((p) => p.status === 'failed').length;
    return { queued, dueToday, published, failed };
  }, [posts, todayIst]);

  const filteredPosts = useMemo(() => {
    if (statusFilter === 'all') return posts;
    return posts.filter((p) => p.status === statusFilter);
  }, [posts, statusFilter]);

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-violet-500/10 border border-violet-500/25 text-violet-600 dark:text-violet-300 text-[11px] font-mono font-bold">
            <Clock className="w-3 h-3" />
            <span>{isMasterAdmin ? 'MANUAL QUEUE • TRIGGER ON DEMAND' : 'POST QUEUE • MANUAL PUBLISH'}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-900 dark:text-white">
            {isMasterAdmin ? 'Manual Post Queue (Image + Caption)' : 'Social Post Queue'}
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            {isMasterAdmin
              ? 'Upload images to Cloudinary with exact captions and keep them queued with date & time. Posts only publish when you click Trigger Now (via Buffer).'
              : 'Upload your post image and caption here to keep it ready in your queue. Click Trigger Now whenever you want to publish it to LinkedIn & Instagram.'}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={() => loadPosts(true)}
            disabled={refreshing}
            className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono font-bold text-slate-700 dark:text-zinc-200 hover:border-violet-500/40 flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={handleTriggerNext}
            disabled={Boolean(postingNowId) || stats.queued === 0}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold shadow-lg shadow-emerald-600/20 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>{postingNowId ? 'Triggering...' : 'Trigger Now'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-xs font-mono font-bold shadow-lg shadow-violet-600/25 hover:brightness-110 flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Upload Manual Post</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[
          { label: 'Queued Pending', val: stats.queued, color: 'text-violet-500' },
          { label: 'Due Today / Ready', val: stats.dueToday, color: 'text-blue-500' },
          { label: 'Published Live', val: stats.published, color: 'text-emerald-500' },
          { label: 'Failed Runs', val: stats.failed, color: 'text-rose-500' },
        ].map((k) => (
          <div
            key={k.label}
            className="p-4 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10"
          >
            <div className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">{k.label}</div>
            <div className={`text-2xl sm:text-3xl font-black font-display mt-1 tabular-nums ${k.color}`}>{k.val}</div>
          </div>
        ))}
      </div>

      {/* Create / Edit Modal Form */}
      {showForm && (
        <form
          onSubmit={handleSave}
          className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-[#0c091a] border border-violet-500/40 shadow-xl space-y-5"
        >
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-white/10 pb-3">
            <h3 className="text-base sm:text-lg font-bold font-display text-slate-900 dark:text-white">
              {editingId
                ? 'Edit Scheduled Post'
                : isMasterAdmin
                  ? 'Add Manual Image & Caption to Morning Queue'
                  : 'Upload New Post'}
            </h3>
            <button
              type="button"
              onClick={resetForm}
              className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left: Multi-Image Carousel Upload + Reorder Preview */}
            <div className="lg:col-span-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-mono font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-300 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-violet-500" />
                  <span>{isMasterAdmin ? 'Post Posters / Carousel (Cloudinary)' : 'Post Images / Carousel'}</span>
                </label>
                <span className="px-2 py-0.5 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-300 text-[10px] font-mono font-bold">
                  {slides.length}/{MAX_CAROUSEL_SLIDES}
                </span>
              </div>

              <label className="block rounded-2xl border-2 border-dashed border-slate-300 dark:border-white/15 hover:border-violet-500/60 bg-slate-50 dark:bg-white/[0.02] p-4 text-center cursor-pointer transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="py-4 space-y-1.5 text-slate-500 dark:text-zinc-400">
                  <Upload className="w-6 h-6 mx-auto text-violet-500" />
                  <div className="text-xs font-semibold">
                    {slides.length === 0
                      ? 'Click to select 1 or multiple posters'
                      : 'Click to add more slides to carousel'}
                  </div>
                  <div className="text-[11px] font-mono">
                    Select up to {MAX_CAROUSEL_SLIDES} PNG / JPG / WebP images (4:5 recommended)
                  </div>
                </div>
              </label>

              {slides.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-72 overflow-y-auto pr-1">
                  {slides.map((slide, idx) => (
                    <div
                      key={slide.id}
                      className="relative group rounded-xl overflow-hidden border border-slate-200 dark:border-white/15 bg-slate-100 dark:bg-black/40"
                    >
                      <img
                        src={slide.preview}
                        alt={`Slide ${idx + 1}`}
                        className="w-full aspect-square object-cover"
                      />
                      <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/70 text-white text-[10px] font-mono font-bold">
                        {idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeSlide(slide.id)}
                        className="absolute top-1.5 right-1.5 p-1 rounded-full bg-rose-600/90 hover:bg-rose-500 text-white cursor-pointer"
                        title="Remove slide"
                      >
                        <X className="w-3 h-3" />
                      </button>
                      {slides.length > 1 && (
                        <div className="absolute inset-x-0 bottom-0 p-1 bg-black/60 flex items-center justify-between">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveSlide(idx, -1)}
                            className="p-0.5 rounded text-white hover:bg-white/20 disabled:opacity-30 cursor-pointer"
                            title="Move left"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-[9px] font-mono text-white/80">Slide {idx + 1}</span>
                          <button
                            type="button"
                            disabled={idx === slides.length - 1}
                            onClick={() => moveSlide(idx, 1)}
                            className="p-0.5 rounded text-white hover:bg-white/20 disabled:opacity-30 cursor-pointer"
                            title="Move right"
                          >
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <div>
                <label className="block text-[11px] font-mono text-slate-500 dark:text-zinc-400 mb-1">
                  {isMasterAdmin ? 'Or paste direct HTTPS image URL' : 'Or paste image link'}
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddImageUrl();
                      }
                    }}
                    placeholder={isMasterAdmin ? 'https://res.cloudinary.com/...' : 'https://...'}
                    className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono focus:outline-none focus:border-violet-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddImageUrl}
                    className="px-3 py-2 rounded-xl bg-violet-600/15 text-violet-600 dark:text-violet-300 text-xs font-mono font-bold hover:bg-violet-600/25 shrink-0 cursor-pointer"
                  >
                    + Add
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Caption, Hashtags, Date, Platforms */}
            <div className="lg:col-span-7 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-mono font-bold text-slate-600 dark:text-zinc-300 mb-1">
                    Internal Title (Optional)
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Mon - Restaurant POS"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm focus:outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono font-bold text-slate-600 dark:text-zinc-300 mb-1">
                    Schedule Date
                  </label>
                  <input
                    type="date"
                    required
                    value={scheduledDate}
                    onChange={(e) => setScheduledDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm font-mono focus:outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono font-bold text-slate-600 dark:text-zinc-300 mb-1">
                    Schedule Time (IST)
                  </label>
                  <input
                    type="time"
                    required
                    value={scheduledTime}
                    onChange={(e) => setScheduledTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm font-mono focus:outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-mono font-bold text-slate-600 dark:text-zinc-300">
                    Caption / Post Content *
                  </label>
                  <span className="text-[11px] font-mono text-slate-400">{caption.length} chars</span>
                </div>
                <textarea
                  rows={5}
                  required
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Write the exact caption to post on LinkedIn and Instagram..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm leading-relaxed focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-slate-600 dark:text-zinc-300 mb-1">
                  Hashtags (Optional)
                </label>
                <input
                  type="text"
                  value={hashtags}
                  onChange={(e) => setHashtags(e.target.value)}
                  placeholder="#Pyrow #POS #CRM #Puducherry #TamilNadu"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono focus:outline-none focus:border-violet-500"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-slate-600 dark:text-zinc-300 mb-1.5">
                  Target Platforms
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => togglePlatform('linkedin')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold border flex items-center gap-1.5 cursor-pointer transition-colors ${
                      platforms.includes('linkedin')
                        ? 'bg-[#0A66C2]/15 border-[#0A66C2]/50 text-[#0A66C2] dark:text-sky-300'
                        : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-500'
                    }`}
                  >
                    <Linkedin className="w-3.5 h-3.5" />
                    <span>LinkedIn</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => togglePlatform('instagram')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold border flex items-center gap-1.5 cursor-pointer transition-colors ${
                      platforms.includes('instagram')
                        ? 'bg-pink-500/15 border-pink-500/50 text-pink-600 dark:text-pink-300'
                        : 'bg-slate-50 dark:bg-white/5 border-slate-200 dark:border-white/10 text-slate-500'
                    }`}
                  >
                    <Instagram className="w-3.5 h-3.5" />
                    <span>Instagram</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/5 text-xs font-mono font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold cursor-pointer disabled:opacity-50"
                >
                  {saving
                    ? 'Uploading & Saving...'
                    : editingId
                      ? 'Save Changes'
                      : 'Add to Queue'}
                </button>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {(['all', 'pending', 'completed', 'failed', 'paused'] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 rounded-full text-xs font-mono font-bold capitalize border cursor-pointer transition-colors ${
              statusFilter === st
                ? 'bg-violet-600 text-white border-violet-500'
                : 'bg-white dark:bg-white/5 text-slate-600 dark:text-zinc-300 border-slate-200 dark:border-white/10 hover:border-violet-500/40'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {/* Queue Cards */}
      {loading ? (
        <div className="p-10 text-center text-xs font-mono text-slate-500">Loading manual post queue...</div>
      ) : filteredPosts.length === 0 ? (
        <div className="p-10 rounded-3xl bg-white dark:bg-[#0c091a] border border-dashed border-slate-300 dark:border-white/15 text-center space-y-2">
          <ImageIcon className="w-8 h-8 mx-auto text-slate-400" />
          <div className="text-sm font-bold text-slate-900 dark:text-white">No manual posts in this view</div>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Click &ldquo;Upload Manual Post&rdquo; to queue your designed image &amp; caption for daily 9:00 AM IST publishing.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredPosts.map((post) => {
            const imgs = getPostImages(post);
            const activeIdx = Math.min(cardSlideIndex[post.id] || 0, Math.max(0, imgs.length - 1));
            const activeImg = imgs[activeIdx] || post.image_url;
            return (
            <div
              key={post.id}
              className="rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[4/3] bg-slate-100 dark:bg-black/40 overflow-hidden">
                  <img
                    src={activeImg}
                    alt={post.title || 'Scheduled post'}
                    className="w-full h-full object-cover"
                  />
                  {imgs.length > 1 && (
                    <>
                      <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-black/70 text-white backdrop-blur-md border border-white/15 flex items-center gap-1">
                        <Layers className="w-3 h-3" />
                        <span>{activeIdx + 1}/{imgs.length}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setCardSlideIndex((prev) => ({
                            ...prev,
                            [post.id]: (activeIdx - 1 + imgs.length) % imgs.length,
                          }))
                        }
                        className="absolute left-2 top-1/2 -translate-y-1/2 p-1 rounded-full bg-black/60 hover:bg-black/80 text-white cursor-pointer"
                        title="Previous slide"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setCardSlideIndex((prev) => ({
                            ...prev,
                            [post.id]: (activeIdx + 1) % imgs.length,
                          }))
                        }
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-full bg-black/60 hover:bg-black/80 text-white cursor-pointer"
                        title="Next slide"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </>
                  )}
                  <span
                    className={`absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase backdrop-blur-md border ${
                      post.status === 'completed'
                        ? 'bg-emerald-500/85 text-white border-emerald-400/50'
                        : post.status === 'failed'
                          ? 'bg-rose-500/85 text-white border-rose-400/50'
                          : post.status === 'paused'
                            ? 'bg-amber-500/85 text-white border-amber-400/50'
                            : 'bg-violet-600/90 text-white border-violet-400/50'
                    }`}
                  >
                    {post.status}
                  </span>
                </div>

                <div className="p-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-slate-500 dark:text-zinc-400">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3 h-3 text-violet-500" />
                      {post.scheduled_date} · {formatTime12h(post.scheduled_time)} IST
                    </span>
                    <div className="flex items-center gap-1.5">
                      {post.platforms?.includes('linkedin') && <Linkedin className="w-3.5 h-3.5 text-[#0A66C2]" />}
                      {post.platforms?.includes('instagram') && <Instagram className="w-3.5 h-3.5 text-pink-500" />}
                    </div>
                  </div>

                  {post.title && (
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1">{post.title}</h4>
                  )}

                  <p className="text-xs text-slate-600 dark:text-zinc-300 whitespace-pre-wrap line-clamp-4 leading-relaxed">
                    {post.caption}
                  </p>

                  {post.hashtags && (
                    <p className="text-[11px] font-mono text-violet-600 dark:text-violet-400 line-clamp-2">
                      {post.hashtags}
                    </p>
                  )}

                  {post.error_message && (
                    <div className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/25 text-[11px] font-mono text-rose-600 dark:text-rose-300 flex items-start gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span className="line-clamp-2">{post.error_message}</span>
                    </div>
                  )}

                  {post.published_at && (
                    <div className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Published {new Date(post.published_at).toLocaleString()}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="px-4 py-3 border-t border-slate-100 dark:border-white/10 flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleCopyCaption(post)}
                    className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 cursor-pointer"
                    title="Copy caption & hashtags"
                  >
                    {copiedId === post.id ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                  {post.status !== 'completed' && (
                    <>
                      <button
                        type="button"
                        disabled={postingNowId === post.id}
                        onClick={() => handlePostNow(post)}
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-mono font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        title="Publish immediately"
                      >
                        <Zap className={`w-3 h-3 ${postingNowId === post.id ? 'animate-pulse' : ''}`} />
                        <span>{postingNowId === post.id ? 'Posting...' : 'Trigger Now'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(post)}
                        className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/5 hover:bg-violet-500/15 text-violet-600 dark:text-violet-400 cursor-pointer"
                        title="Edit post"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleTogglePause(post)}
                        className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/5 hover:bg-amber-500/15 text-amber-600 dark:text-amber-400 cursor-pointer"
                        title={post.status === 'paused' ? 'Resume' : 'Pause'}
                      >
                        {post.status === 'paused' ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                      </button>
                    </>
                  )}
                  {post.status === 'failed' && (
                    <button
                      type="button"
                      onClick={() => handleRetry(post)}
                      className="px-2 py-1 rounded-lg bg-blue-500/15 text-blue-600 dark:text-blue-300 text-[10px] font-mono font-bold cursor-pointer"
                    >
                      Retry
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleDelete(post)}
                  className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/5 hover:bg-rose-500/15 text-rose-500 cursor-pointer"
                  title="Delete post"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ManualSocialQueueManager;
