import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  CheckCircle2,
  Copy,
  Edit3,
  Eye,
  FileSpreadsheet,
  LayoutTemplate,
  Mail,
  Monitor,
  Plus,
  RefreshCw,
  Save,
  Send,
  Smartphone,
  Trash2,
  Upload,
  UserCheck,
  UserX,
  Users,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { sendHostingerEmail } from '../../lib/hostingerMail';
import { uploadDeliverableFiles } from '../../lib/hrService';
import { showAlert, confirmAction } from '../../lib/sweetAlert';
import {
  EmailBlock,
  EmailBlockType,
  EmailPromoCampaign,
  EmailPromoRecipient,
  EmailPromoTemplate,
  STARTER_EMAIL_TEMPLATES,
  createEmptyBlock,
  renderPromoEmailHtml,
  renderPromoEmailText,
} from '../../lib/emailPromoTemplates';

type SubTab = 'campaigns' | 'editor' | 'recipients' | 'templates';

const BLOCK_TYPE_OPTIONS: { type: EmailBlockType; label: string }[] = [
  { type: 'header', label: 'Logo Header' },
  { type: 'banner', label: 'Hero Banner Image' },
  { type: 'heading', label: 'Heading' },
  { type: 'text', label: 'Description Text' },
  { type: 'product', label: 'Product Card' },
  { type: 'offer', label: 'Discount / Offer Box' },
  { type: 'button', label: 'CTA Button' },
  { type: 'divider', label: 'Divider' },
  { type: 'footer', label: 'Footer & Unsubscribe' },
];

export const EmailPromotionsManager: React.FC = () => {
  const [subTab, setSubTab] = useState<SubTab>('campaigns');
  const [loading, setLoading] = useState(true);
  const [campaigns, setCampaigns] = useState<EmailPromoCampaign[]>([]);
  const [recipients, setRecipients] = useState<EmailPromoRecipient[]>([]);
  const [customTemplates, setCustomTemplates] = useState<EmailPromoTemplate[]>([]);

  // Editor state
  const [editingCampaignId, setEditingCampaignId] = useState<string | null>(null);
  const [campName, setCampName] = useState('New Promotional Campaign');
  const [subject, setSubject] = useState(STARTER_EMAIL_TEMPLATES[0].subject_default);
  const [preheader, setPreheader] = useState(STARTER_EMAIL_TEMPLATES[0].preheader_default);
  const [accentColor, setAccentColor] = useState(STARTER_EMAIL_TEMPLATES[0].accent_color);
  const [offerValue, setOfferValue] = useState('Flat 20% Off This Week');
  const [productValue, setProductValue] = useState('Pyrow POS & GST Billing');
  const [blocks, setBlocks] = useState<EmailBlock[]>(STARTER_EMAIL_TEMPLATES[0].blocks);
  const [targetGroups, setTargetGroups] = useState<string[]>([]);
  const [extraEmails, setExtraEmails] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [testEmail, setTestEmail] = useState('vigneshwaran@pyrow.in');
  const [uploadingBlockId, setUploadingBlockId] = useState<string | null>(null);
  const [savingCampaign, setSavingCampaign] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);
  const [bulkProgress, setBulkProgress] = useState<{ sent: number; failed: number; total: number } | null>(null);

  // Recipients state
  const [newRecEmail, setNewRecEmail] = useState('');
  const [newRecName, setNewRecName] = useState('');
  const [newRecGroup, setNewRecGroup] = useState('Customers');
  const [recFilterGroup, setRecFilterGroup] = useState('all');

  const allTemplates = useMemo(
    () => [...STARTER_EMAIL_TEMPLATES, ...customTemplates],
    [customTemplates]
  );

  const uniqueGroups = useMemo(() => {
    const set = new Set<string>(['General', 'Customers']);
    recipients.forEach((r) => set.add(r.group_name || 'General'));
    return Array.from(set).sort();
  }, [recipients]);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [cRes, rRes, tRes] = await Promise.all([
        supabase.from('email_promo_campaigns').select('*').order('created_at', { ascending: false }),
        supabase.from('email_promo_recipients').select('*').order('created_at', { ascending: false }),
        supabase.from('email_promo_templates').select('*').order('created_at', { ascending: false }),
      ]);
      if (cRes.error) throw cRes.error;
      if (rRes.error) throw rRes.error;
      if (tRes.error) throw tRes.error;
      setCampaigns((cRes.data || []) as EmailPromoCampaign[]);
      setRecipients((rRes.data || []) as EmailPromoRecipient[]);
      setCustomTemplates((tRes.data || []) as EmailPromoTemplate[]);
    } catch (err: any) {
      await showAlert({
        title: 'Unable to Load Email Promotions',
        text: err?.message || 'Check database connection.',
        icon: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const analytics = useMemo(() => {
    const totalSent = campaigns.reduce((acc, c) => acc + (c.sent_count || 0), 0);
    const totalFailed = campaigns.reduce((acc, c) => acc + (c.failed_count || 0), 0);
    const totalOpens = campaigns.reduce((acc, c) => acc + (c.open_count || 0), 0);
    const totalClicks = campaigns.reduce((acc, c) => acc + (c.click_count || 0), 0);
    const subscribed = recipients.filter((r) => r.subscribed).length;
    const unsubscribed = recipients.filter((r) => !r.subscribed).length;
    return { totalSent, totalFailed, totalOpens, totalClicks, subscribed, unsubscribed };
  }, [campaigns, recipients]);

  const livePreviewHtml = useMemo(
    () =>
      renderPromoEmailHtml({
        blocks,
        subject,
        preheader,
        accentColor,
        vars: {
          name: 'Valued Customer',
          email: testEmail || 'customer@example.com',
          offer: offerValue,
          product: productValue,
          unsubscribeUrl: 'https://pyrow.in/contact?unsubscribe=1',
        },
      }),
    [blocks, subject, preheader, accentColor, offerValue, productValue, testEmail]
  );

  const applyTemplate = (tpl: EmailPromoTemplate) => {
    setEditingCampaignId(null);
    setCampName(`${tpl.name} Campaign`);
    setSubject(tpl.subject_default || 'Promotion from Pyrow');
    setPreheader(tpl.preheader_default || '');
    setAccentColor(tpl.accent_color || '#7C3AED');
    setBlocks(JSON.parse(JSON.stringify(tpl.blocks || [])));
    setSubTab('editor');
  };

  const openCampaignForEdit = (c: EmailPromoCampaign) => {
    setEditingCampaignId(c.id);
    setCampName(c.name);
    setSubject(c.subject);
    setPreheader(c.preheader || '');
    setAccentColor(c.accent_color || '#7C3AED');
    setOfferValue(c.offer_value || '');
    setProductValue(c.product_value || '');
    setBlocks(Array.isArray(c.blocks) ? c.blocks : []);
    setTargetGroups(Array.isArray(c.target_groups) ? c.target_groups : []);
    setExtraEmails((c.target_emails || []).join(', '));
    setScheduledAt(c.scheduled_at ? c.scheduled_at.slice(0, 16) : '');
    setSubTab('editor');
  };

  const updateBlock = (id: string, patch: Partial<EmailBlock>) => {
    setBlocks((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  };

  const moveBlock = (index: number, dir: -1 | 1) => {
    const nextIdx = index + dir;
    if (nextIdx < 0 || nextIdx >= blocks.length) return;
    setBlocks((prev) => {
      const copy = [...prev];
      const tmp = copy[index];
      copy[index] = copy[nextIdx];
      copy[nextIdx] = tmp;
      return copy;
    });
  };

  const handleBlockImageUpload = async (blockId: string, file: File) => {
    if (!file.type.startsWith('image/')) {
      await showAlert({ title: 'Invalid Image', text: 'Upload PNG, JPG, or WebP images only.', icon: 'warning' });
      return;
    }
    setUploadingBlockId(blockId);
    try {
      const uploaded = await uploadDeliverableFiles('email-promotions', [file]);
      if (!uploaded[0]?.path) throw new Error('Image upload did not return a URL.');
      updateBlock(blockId, { imageUrl: uploaded[0].path });
    } catch (err: any) {
      await showAlert({ title: 'Image Upload Failed', text: err?.message, icon: 'error' });
    } finally {
      setUploadingBlockId(null);
    }
  };

  const parseExtraEmails = () =>
    extraEmails
      .split(/[,;\n\s]+/)
      .map((e) => e.trim().toLowerCase())
      .filter((e) => e.includes('@') && e.includes('.'));

  const resolveEligibleRecipients = (groups: string[], manualEmails: string[]) => {
    const unsubSet = new Set(recipients.filter((r) => !r.subscribed).map((r) => r.email.toLowerCase()));
    const map = new Map<string, { email: string; name?: string }>();

    recipients
      .filter((r) => r.subscribed && (groups.length === 0 || groups.includes(r.group_name)))
      .forEach((r) => {
        const key = r.email.toLowerCase();
        if (!unsubSet.has(key)) map.set(key, { email: key, name: r.name || undefined });
      });

    manualEmails.forEach((em) => {
      const key = em.toLowerCase();
      if (!unsubSet.has(key) && !map.has(key)) {
        map.set(key, { email: key });
      }
    });

    return Array.from(map.values());
  };

  const saveCampaign = async (statusOverride?: EmailPromoCampaign['status']) => {
    if (!campName.trim() || !subject.trim()) {
      await showAlert({ title: 'Required Fields', text: 'Enter a campaign name and email subject.', icon: 'warning' });
      return null;
    }
    setSavingCampaign(true);
    try {
      const manualList = parseExtraEmails();
      const payload = {
        name: campName.trim(),
        subject: subject.trim(),
        preheader: preheader.trim() || null,
        sender_name: 'Pyrow',
        sender_email: 'vigneshwaran@pyrow.in',
        reply_to: 'vigneshwaran@pyrow.in',
        accent_color: accentColor,
        blocks,
        target_groups: targetGroups,
        target_emails: manualList,
        offer_value: offerValue.trim() || null,
        product_value: productValue.trim() || null,
        scheduled_at: scheduledAt ? new Date(scheduledAt).toISOString() : null,
        status: statusOverride || (scheduledAt ? 'scheduled' : 'draft'),
        updated_at: new Date().toISOString(),
      };

      if (editingCampaignId) {
        const { data, error } = await supabase
          .from('email_promo_campaigns')
          .update(payload)
          .eq('id', editingCampaignId)
          .select()
          .single();
        if (error) throw error;
        await loadAll();
        return data as EmailPromoCampaign;
      } else {
        const { data, error } = await supabase
          .from('email_promo_campaigns')
          .insert(payload)
          .select()
          .single();
        if (error) throw error;
        setEditingCampaignId(data.id);
        await loadAll();
        return data as EmailPromoCampaign;
      }
    } catch (err: any) {
      await showAlert({ title: 'Save Failed', text: err?.message, icon: 'error' });
      return null;
    } finally {
      setSavingCampaign(false);
    }
  };

  const handleSaveAsTemplate = async () => {
    try {
      const { error } = await supabase.from('email_promo_templates').insert({
        name: `${campName.trim() || 'Custom'} Template`,
        category: 'Custom',
        description: 'Saved from Campaign Editor',
        subject_default: subject,
        preheader_default: preheader,
        accent_color: accentColor,
        blocks,
        is_system: false,
      });
      if (error) throw error;
      await showAlert({ title: 'Template Saved ✓', text: 'Reusable template added to Templates Library.', icon: 'success' });
      await loadAll();
    } catch (err: any) {
      await showAlert({ title: 'Template Save Failed', text: err?.message, icon: 'error' });
    }
  };

  const handleSendTest = async () => {
    if (!testEmail.trim() || !testEmail.includes('@')) {
      await showAlert({ title: 'Invalid Test Email', text: 'Enter a valid email address.', icon: 'warning' });
      return;
    }
    setSendingTest(true);
    try {
      const html = renderPromoEmailHtml({
        blocks,
        subject: `[TEST] ${subject}`,
        preheader,
        accentColor,
        vars: {
          name: 'Test Admin',
          email: testEmail.trim(),
          offer: offerValue,
          product: productValue,
          unsubscribeUrl: 'https://pyrow.in/contact?unsubscribe=1',
        },
      });
      const text = renderPromoEmailText({
        blocks,
        subject: `[TEST] ${subject}`,
        vars: { name: 'Test Admin', email: testEmail.trim(), offer: offerValue, product: productValue },
      });

      const res = await sendHostingerEmail({
        to: [testEmail.trim()],
        displayName: 'Pyrow',
        subject: `[TEST] ${subject}`,
        html,
        text,
        emailType: 'broadcast',
        senderEmail: 'vigneshwaran@pyrow.in',
        replyTo: 'vigneshwaran@pyrow.in',
      });
      if (!res.success) throw new Error(res.error || 'Failed to send test email');
      await showAlert({ title: 'Test Email Sent ✓', text: `Check inbox for ${testEmail.trim()} (sent from vigneshwaran@pyrow.in).`, icon: 'success' });
    } catch (err: any) {
      await showAlert({ title: 'Test Send Failed', text: err?.message, icon: 'error' });
    } finally {
      setSendingTest(false);
    }
  };

  const handleSendPromotion = async () => {
    const manualList = parseExtraEmails();
    const eligible = resolveEligibleRecipients(targetGroups, manualList);
    if (eligible.length === 0) {
      await showAlert({
        title: 'No Eligible Recipients',
        text: 'Add subscribed recipients or paste emails (unsubscribed users are automatically excluded).',
        icon: 'warning',
      });
      return;
    }

    const ok = await confirmAction({
      title: `Send Promotion to ${eligible.length} Recipient(s)?`,
      text: `Sender: Pyrow <vigneshwaran@pyrow.in>\nSubject: ${subject}`,
      confirmButtonText: 'Yes, Send Promotion',
      cancelButtonText: 'Cancel',
    });
    if (!ok) return;

    const saved = await saveCampaign('sending');
    if (!saved) return;

    setBulkProgress({ sent: 0, failed: 0, total: eligible.length });
    let sentCount = 0;
    let failedCount = 0;

    for (const rec of eligible) {
      const vars = {
        name: rec.name || 'Valued Customer',
        email: rec.email,
        offer: offerValue,
        product: productValue,
        unsubscribeUrl: `https://pyrow.in/contact?unsubscribe=${encodeURIComponent(rec.email)}`,
      };
      const html = renderPromoEmailHtml({ blocks, subject, preheader, accentColor, vars });
      const text = renderPromoEmailText({ blocks, subject, vars });

      const result = await sendHostingerEmail({
        to: [rec.email],
        displayName: 'Pyrow',
        subject: subject.replace(/\{\{\s*name\s*\}\}/gi, vars.name),
        html,
        text,
        emailType: 'broadcast',
        senderEmail: 'vigneshwaran@pyrow.in',
        replyTo: 'vigneshwaran@pyrow.in',
      });

      if (result.success) {
        sentCount += 1;
        await supabase.from('email_promo_logs').insert({
          campaign_id: saved.id,
          recipient_email: rec.email,
          recipient_name: rec.name || null,
          status: 'sent',
          sent_at: new Date().toISOString(),
        });
      } else {
        failedCount += 1;
        await supabase.from('email_promo_logs').insert({
          campaign_id: saved.id,
          recipient_email: rec.email,
          recipient_name: rec.name || null,
          status: 'failed',
          error_message: result.error || 'Delivery error',
        });
      }

      setBulkProgress({ sent: sentCount, failed: failedCount, total: eligible.length });
      // Gentle rate limit to protect sender reputation
      await new Promise((resolve) => setTimeout(resolve, 250));
    }

    await supabase
      .from('email_promo_campaigns')
      .update({
        status: failedCount === eligible.length ? 'failed' : 'sent',
        total_recipients: eligible.length,
        sent_count: sentCount,
        failed_count: failedCount,
        sent_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', saved.id);

    setBulkProgress(null);
    await loadAll();
    await showAlert({
      title: 'Campaign Finished ✓',
      text: `Sent: ${sentCount} · Failed: ${failedCount} (from vigneshwaran@pyrow.in).`,
      icon: failedCount > 0 ? 'warning' : 'success',
    });
    setSubTab('campaigns');
  };

  const handleAddRecipient = async (e: React.FormEvent) => {
    e.preventDefault();
    const em = newRecEmail.trim().toLowerCase();
    if (!em.includes('@')) return;
    try {
      const { error } = await supabase.from('email_promo_recipients').upsert(
        {
          email: em,
          name: newRecName.trim() || null,
          group_name: newRecGroup.trim() || 'General',
          subscribed: true,
          source: 'manual',
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'email' }
      );
      if (error) throw error;
      setNewRecEmail('');
      setNewRecName('');
      await loadAll();
    } catch (err: any) {
      await showAlert({ title: 'Add Failed', text: err?.message, icon: 'error' });
    }
  };

  const handleImportCsv = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const dedup = new Map<string, { email: string; name: string | null; group_name: string }>();

    for (const line of lines) {
      const cols = line.split(',').map((c) => c.replace(/^"|"$/g, '').trim());
      const emailCol = cols.find((c) => c.includes('@') && c.includes('.'));
      if (!emailCol) continue;
      const em = emailCol.toLowerCase();
      const nameCol = cols.find((c) => c !== emailCol && c.length > 0 && !c.includes('@')) || null;
      dedup.set(em, { email: em, name: nameCol, group_name: newRecGroup.trim() || 'Imported CSV' });
    }

    const rows = Array.from(dedup.values()).map((r) => ({ ...r, subscribed: true, source: 'csv' }));
    if (rows.length === 0) {
      await showAlert({ title: 'No Valid Emails', text: 'CSV must contain email addresses.', icon: 'warning' });
      return;
    }

    try {
      const { error } = await supabase.from('email_promo_recipients').upsert(rows, { onConflict: 'email' });
      if (error) throw error;
      await showAlert({ title: 'CSV Imported ✓', text: `${rows.length} unique recipient(s) added.`, icon: 'success' });
      await loadAll();
    } catch (err: any) {
      await showAlert({ title: 'CSV Import Failed', text: err?.message, icon: 'error' });
    }
    e.target.value = '';
  };

  const toggleSubscribed = async (rec: EmailPromoRecipient) => {
    const next = !rec.subscribed;
    const { error } = await supabase
      .from('email_promo_recipients')
      .update({
        subscribed: next,
        unsubscribed_at: next ? null : new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', rec.id);
    if (!error) {
      setRecipients((prev) => prev.map((r) => (r.id === rec.id ? { ...r, subscribed: next } : r)));
    }
  };

  const deleteCampaign = async (id: string) => {
    const ok = await confirmAction({ title: 'Delete Campaign?', text: 'This removes the campaign and its logs.', danger: true });
    if (!ok) return;
    await supabase.from('email_promo_campaigns').delete().eq('id', id);
    await loadAll();
  };

  const eligiblePreviewCount = resolveEligibleRecipients(targetGroups, parseExtraEmails()).length;

  return (
    <div className="flex flex-col gap-3.5 xl:h-full xl:min-h-0 xl:overflow-hidden">
      {/* Header */}
      <div className={`shrink-0 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-3 ${subTab === 'editor' ? 'px-4 py-3' : 'p-5 sm:p-6 rounded-3xl gap-4'}`}>
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-violet-500/10 border border-violet-500/25 text-violet-600 dark:text-violet-300 text-[10px] font-mono font-bold">
            <Mail className="w-3 h-3" />
            <span>SENDER: Pyrow &lt;vigneshwaran@pyrow.in&gt;</span>
          </div>
          <h2 className={`${subTab === 'editor' ? 'text-base sm:text-lg' : 'text-xl sm:text-2xl'} font-bold font-display text-slate-900 dark:text-white`}>
            Email Promotions &amp; Dynamic Template Studio
          </h2>
          {subTab !== 'editor' && (
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Select a template, upload images to Cloudinary, customize text &amp; CTAs, preview on desktop/mobile, and send promotional campaigns from vigneshwaran@pyrow.in.
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={loadAll}
            className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => applyTemplate(STARTER_EMAIL_TEMPLATES[0])}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-xs font-mono font-bold shadow-lg shadow-violet-600/25 flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Campaign</span>
          </button>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="shrink-0 flex flex-wrap gap-2">
        {[
          { id: 'campaigns', label: 'Campaigns & Analytics', icon: <BarChart3 className="w-3.5 h-3.5" /> },
          { id: 'editor', label: 'Template Editor', icon: <Edit3 className="w-3.5 h-3.5" /> },
          { id: 'recipients', label: `Recipients (${recipients.length})`, icon: <Users className="w-3.5 h-3.5" /> },
          { id: 'templates', label: `Templates (${allTemplates.length})`, icon: <LayoutTemplate className="w-3.5 h-3.5" /> },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSubTab(t.id as SubTab)}
            className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 border cursor-pointer transition-colors ${
              subTab === t.id
                ? 'bg-violet-600 text-white border-violet-500'
                : 'bg-white dark:bg-white/5 text-slate-600 dark:text-zinc-300 border-slate-200 dark:border-white/10 hover:border-violet-500/40'
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* 1. CAMPAIGNS & ANALYTICS */}
      {subTab === 'campaigns' && (
        <div className="space-y-4 xl:flex-1 xl:min-h-0 xl:overflow-y-auto xl:pr-1 pb-4">
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
            {[
              { label: 'Total Sent', val: analytics.totalSent, color: 'text-violet-500' },
              { label: 'Delivered', val: analytics.totalSent, color: 'text-emerald-500' },
              { label: 'Failed', val: analytics.totalFailed, color: 'text-rose-500' },
              { label: 'Subscribed', val: analytics.subscribed, color: 'text-blue-500' },
              { label: 'Unsubscribed', val: analytics.unsubscribed, color: 'text-amber-500' },
              { label: 'Opens / Clicks', val: `${analytics.totalOpens} / ${analytics.totalClicks}`, color: 'text-cyan-500' },
            ].map((k) => (
              <div key={k.label} className="p-4 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10">
                <div className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">{k.label}</div>
                <div className={`text-xl font-black font-display mt-1 tabular-nums ${k.color}`}>{k.val}</div>
              </div>
            ))}
          </div>

          {campaigns.length === 0 ? (
            <div className="p-10 rounded-3xl bg-white dark:bg-[#0c091a] border border-dashed border-slate-300 dark:border-white/15 text-center space-y-2">
              <Mail className="w-8 h-8 mx-auto text-slate-400" />
              <div className="text-sm font-bold">No campaigns yet</div>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Click &ldquo;Create Campaign&rdquo; or pick a template from Templates Library to get started.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {campaigns.map((c) => (
                <div
                  key={c.id}
                  className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold">{c.name}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase ${
                          c.status === 'sent'
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                            : c.status === 'failed'
                              ? 'bg-rose-500/15 text-rose-500'
                              : c.status === 'scheduled'
                                ? 'bg-blue-500/15 text-blue-500'
                                : 'bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-zinc-300'
                        }`}
                      >
                        {c.status}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-zinc-400">{c.subject}</div>
                    <div className="text-[11px] font-mono text-slate-400">
                      Sent: {c.sent_count} · Failed: {c.failed_count} · Recipients: {c.total_recipients}
                      {c.sent_at ? ` · ${new Date(c.sent_at).toLocaleString()}` : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openCampaignForEdit(c)}
                      className="px-3 py-1.5 rounded-xl bg-violet-600/15 text-violet-600 dark:text-violet-300 text-xs font-mono font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Edit / Preview</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCampaign(c.id)}
                      className="p-1.5 rounded-xl bg-rose-500/10 text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 2. DYNAMIC TEMPLATE EDITOR + LIVE PREVIEW */}
      {subTab === 'editor' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 xl:flex-1 xl:min-h-0 xl:overflow-hidden">
          {/* Left: Settings & Blocks */}
          <div className="xl:col-span-6 space-y-4 xl:h-full xl:min-h-0 xl:overflow-y-auto xl:pr-2 pb-4">
            <div className="p-5 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono font-bold text-slate-500 mb-1">Campaign Name</label>
                  <input value={campName} onChange={(e) => setCampName(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs" />
                </div>
                <div>
                  <label className="block text-[11px] font-mono font-bold text-slate-500 mb-1">Accent Color</label>
                  <div className="flex items-center gap-2">
                    <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="h-9 w-12 rounded cursor-pointer bg-transparent" />
                    <input value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="flex-1 px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono" />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold text-slate-500 mb-1">Email Subject *</label>
                <input value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono font-bold text-slate-500 mb-1">Preheader Text</label>
                  <input value={preheader} onChange={(e) => setPreheader(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs" />
                </div>
                <div>
                  <label className="block text-[11px] font-mono font-bold text-slate-500 mb-1">Schedule (Optional)</label>
                  <input type="datetime-local" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono font-bold text-slate-500 mb-1">Offer Placeholder ({`{{offer}}`})</label>
                  <input value={offerValue} onChange={(e) => setOfferValue(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs" />
                </div>
                <div>
                  <label className="block text-[11px] font-mono font-bold text-slate-500 mb-1">Product Placeholder ({`{{product}}`})</label>
                  <input value={productValue} onChange={(e) => setProductValue(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs" />
                </div>
              </div>
            </div>

            {/* Dynamic Blocks */}
            <div className="space-y-3">
              {blocks.map((block, idx) => (
                <div key={block.id} className="p-4 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded bg-violet-500/15 text-violet-600 dark:text-violet-300 text-[10px] font-mono font-bold uppercase">
                      {block.type}
                    </span>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => moveBlock(idx, -1)} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"><ArrowUp className="w-3.5 h-3.5" /></button>
                      <button type="button" onClick={() => moveBlock(idx, 1)} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-white/10 cursor-pointer"><ArrowDown className="w-3.5 h-3.5" /></button>
                      <button type="button" onClick={() => setBlocks((p) => p.filter((b) => b.id !== block.id))} className="p-1 rounded hover:bg-rose-500/15 text-rose-500 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>

                  {block.type !== 'divider' && (
                    <div className="flex items-center gap-1.5 text-[10px] font-mono">
                      {(['left', 'center', 'right'] as const).map((al) => (
                        <button
                          key={al}
                          type="button"
                          onClick={() => updateBlock(block.id, { align: al })}
                          className={`px-2 py-0.5 rounded capitalize cursor-pointer ${
                            (block.align || 'left') === al ? 'bg-violet-600 text-white' : 'bg-slate-100 dark:bg-white/5 text-slate-500'
                          }`}
                        >
                          {al}
                        </button>
                      ))}
                    </div>
                  )}

                  {['header', 'heading', 'product', 'offer', 'footer'].includes(block.type) && (
                    <input
                      value={block.heading || ''}
                      onChange={(e) => updateBlock(block.id, { heading: e.target.value })}
                      placeholder="Heading text..."
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-semibold"
                    />
                  )}

                  {['header', 'text', 'product', 'offer', 'footer'].includes(block.type) && (
                    <textarea
                      rows={block.type === 'text' ? 3 : 2}
                      value={block.text || ''}
                      onChange={(e) => updateBlock(block.id, { text: e.target.value })}
                      placeholder="Description / content..."
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs"
                    />
                  )}

                  {['header', 'banner', 'product'].includes(block.type) && (
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <label className="px-3 py-1.5 rounded-lg bg-violet-600/15 text-violet-600 dark:text-violet-300 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          <span>{uploadingBlockId === block.id ? 'Uploading...' : 'Upload Image'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              e.target.value = '';
                              if (f) handleBlockImageUpload(block.id, f);
                            }}
                          />
                        </label>
                        {block.type !== 'header' && (
                          <div className="flex items-center gap-1.5 text-[11px] font-mono">
                            <span>Size:</span>
                            <input
                              type="range"
                              min={40}
                              max={100}
                              value={block.imageWidth || 100}
                              onChange={(e) => updateBlock(block.id, { imageWidth: Number(e.target.value) })}
                            />
                            <span>{block.imageWidth || 100}%</span>
                          </div>
                        )}
                      </div>
                      <input
                        value={block.imageUrl || ''}
                        onChange={(e) => updateBlock(block.id, { imageUrl: e.target.value })}
                        placeholder="Image URL (auto-filled after upload)"
                        className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-[11px] font-mono"
                      />
                    </div>
                  )}

                  {block.type === 'product' && (
                    <input
                      value={block.priceText || ''}
                      onChange={(e) => updateBlock(block.id, { priceText: e.target.value })}
                      placeholder="Price text (e.g. Starting ₹1,499/mo)"
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs"
                    />
                  )}

                  {block.type === 'offer' && (
                    <input
                      value={block.badgeText || ''}
                      onChange={(e) => updateBlock(block.id, { badgeText: e.target.value })}
                      placeholder="Offer badge (e.g. LIMITED TIME OFFER)"
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono"
                    />
                  )}

                  {['product', 'offer', 'button'].includes(block.type) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        value={block.buttonLabel || ''}
                        onChange={(e) => updateBlock(block.id, { buttonLabel: e.target.value })}
                        placeholder="Button label"
                        className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs"
                      />
                      <input
                        value={block.linkUrl || ''}
                        onChange={(e) => updateBlock(block.id, { linkUrl: e.target.value })}
                        placeholder="https://pyrow.in/..."
                        className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono"
                      />
                    </div>
                  )}

                  {block.type === 'banner' && (
                    <input
                      value={block.linkUrl || ''}
                      onChange={(e) => updateBlock(block.id, { linkUrl: e.target.value })}
                      placeholder="Clickable banner link (https://pyrow.in/...)"
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono"
                    />
                  )}
                </div>
              ))}

              {/* Add Section Bar */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-dashed border-slate-300 dark:border-white/15 space-y-2">
                <div className="text-[11px] font-mono font-bold text-slate-500 uppercase">Add Content Section</div>
                <div className="flex flex-wrap gap-1.5">
                  {BLOCK_TYPE_OPTIONS.map((opt) => (
                    <button
                      key={opt.type}
                      type="button"
                      onClick={() => setBlocks((p) => [...p, createEmptyBlock(opt.type)])}
                      className="px-2.5 py-1 rounded-lg bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:border-violet-500 text-[11px] font-mono font-semibold cursor-pointer"
                    >
                      + {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Recipients + Send Actions */}
            <div className="p-5 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase text-slate-500">Target Recipients</span>
                <span className="text-xs font-mono font-bold text-emerald-500">{eligiblePreviewCount} eligible (unsubscribed excluded)</span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {uniqueGroups.map((g) => {
                  const active = targetGroups.includes(g);
                  return (
                    <button
                      key={g}
                      type="button"
                      onClick={() =>
                        setTargetGroups((prev) =>
                          prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]
                        )
                      }
                      className={`px-2.5 py-1 rounded-full text-xs font-mono font-bold border cursor-pointer ${
                        active ? 'bg-violet-600 text-white border-violet-500' : 'bg-slate-100 dark:bg-white/5 border-slate-200 dark:border-white/10'
                      }`}
                    >
                      {g}
                    </button>
                  );
                })}
              </div>

              <textarea
                rows={2}
                value={extraEmails}
                onChange={(e) => setExtraEmails(e.target.value)}
                placeholder="Optional extra email addresses (comma or newline separated)"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono"
              />

              <div className="flex items-center gap-2 flex-wrap pt-1">
                <input
                  type="email"
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                  placeholder="test@email.com"
                  className="flex-1 min-w-[180px] px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono"
                />
                <button
                  type="button"
                  disabled={sendingTest}
                  onClick={handleSendTest}
                  className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-mono font-bold cursor-pointer disabled:opacity-50"
                >
                  {sendingTest ? 'Sending...' : 'Send Test Email'}
                </button>
              </div>

              {bulkProgress && (
                <div className="p-3 rounded-xl bg-violet-500/10 border border-violet-500/30 text-xs font-mono">
                  Sending promotion: {bulkProgress.sent + bulkProgress.failed} / {bulkProgress.total} (Sent: {bulkProgress.sent}, Failed: {bulkProgress.failed})
                </div>
              )}

              <div className="flex items-center gap-2 flex-wrap pt-2 border-t border-slate-100 dark:border-white/10">
                <button
                  type="button"
                  disabled={savingCampaign}
                  onClick={() => saveCampaign()}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/10 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savingCampaign ? 'Saving...' : 'Save Draft'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveAsTemplate}
                  className="px-4 py-2 rounded-xl bg-violet-600/15 text-violet-600 dark:text-violet-300 text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Save as Template</span>
                </button>
                <button
                  type="button"
                  disabled={Boolean(bulkProgress)}
                  onClick={handleSendPromotion}
                  className="ml-auto px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Promotion</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right: Live Desktop / Mobile Preview */}
          <div className="xl:col-span-6 space-y-2.5 xl:h-full xl:flex xl:flex-col xl:min-h-0">
            <div className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 shrink-0">
              <div className="flex items-center gap-2 text-xs font-mono font-bold">
                <Eye className="w-4 h-4 text-violet-500" />
                <span>Live Email Preview</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPreviewMode('desktop')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold flex items-center gap-1 cursor-pointer ${
                    previewMode === 'desktop' ? 'bg-violet-600 text-white' : 'bg-slate-100 dark:bg-white/5'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" /> Desktop
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode('mobile')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold flex items-center gap-1 cursor-pointer ${
                    previewMode === 'mobile' ? 'bg-violet-600 text-white' : 'bg-slate-100 dark:bg-white/5'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" /> Mobile
                </button>
              </div>
            </div>

            <div className="flex-1 min-h-0 overflow-hidden rounded-3xl bg-slate-200/70 dark:bg-black/50 p-3 flex justify-center border border-slate-200 dark:border-white/10">
              <iframe
                title="Email Preview"
                srcDoc={livePreviewHtml}
                className={`bg-white rounded-2xl border-0 shadow-xl transition-all duration-300 ${
                  previewMode === 'mobile' ? 'w-[375px] max-w-full h-[640px] xl:h-full' : 'w-full h-[640px] xl:h-full'
                }`}
              />
            </div>
          </div>
        </div>
      )}

      {/* 3. RECIPIENTS & CSV */}
      {subTab === 'recipients' && (
        <div className="space-y-4 xl:flex-1 xl:min-h-0 xl:overflow-y-auto xl:pr-1 pb-4">
          <form onSubmit={handleAddRecipient} className="p-5 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
            <div>
              <label className="block text-[11px] font-mono font-bold text-slate-500 mb-1">Email *</label>
              <input type="email" required value={newRecEmail} onChange={(e) => setNewRecEmail(e.target.value)} placeholder="client@company.com" className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono" />
            </div>
            <div>
              <label className="block text-[11px] font-mono font-bold text-slate-500 mb-1">Customer Name</label>
              <input value={newRecName} onChange={(e) => setNewRecName(e.target.value)} placeholder="Name" className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs" />
            </div>
            <div>
              <label className="block text-[11px] font-mono font-bold text-slate-500 mb-1">Group</label>
              <input value={newRecGroup} onChange={(e) => setNewRecGroup(e.target.value)} placeholder="Customers" className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs" />
            </div>
            <div className="flex items-center gap-2">
              <button type="submit" className="flex-1 px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-mono font-bold cursor-pointer">
                + Add
              </button>
              <label className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold flex items-center gap-1 cursor-pointer">
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>CSV</span>
                <input type="file" accept=".csv,.txt" className="hidden" onChange={handleImportCsv} />
              </label>
            </div>
          </form>

          <div className="flex flex-wrap gap-1.5">
            {['all', ...uniqueGroups].map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setRecFilterGroup(g)}
                className={`px-3 py-1 rounded-full text-xs font-mono font-bold border cursor-pointer ${
                  recFilterGroup === g ? 'bg-violet-600 text-white border-violet-500' : 'bg-white dark:bg-white/5 border-slate-200 dark:border-white/10'
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-white/10 font-mono text-slate-500">
                  <th className="p-3">Email</th>
                  <th className="p-3">Name</th>
                  <th className="p-3">Group</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {recipients
                  .filter((r) => recFilterGroup === 'all' || r.group_name === recFilterGroup)
                  .map((r) => (
                    <tr key={r.id} className="border-b border-slate-100 dark:border-white/5">
                      <td className="p-3 font-mono">{r.email}</td>
                      <td className="p-3">{r.name || '—'}</td>
                      <td className="p-3 font-mono">{r.group_name}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${r.subscribed ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300' : 'bg-rose-500/15 text-rose-500'}`}>
                          {r.subscribed ? 'Subscribed' : 'Unsubscribed'}
                        </span>
                      </td>
                      <td className="p-3 text-right space-x-1">
                        <button type="button" onClick={() => toggleSubscribed(r)} className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/5 cursor-pointer" title="Toggle subscription">
                          {r.subscribed ? <UserX className="w-3.5 h-3.5 text-amber-500" /> : <UserCheck className="w-3.5 h-3.5 text-emerald-500" />}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await supabase.from('email_promo_recipients').delete().eq('id', r.id);
                            setRecipients((p) => p.filter((x) => x.id !== r.id));
                          }}
                          className="p-1.5 rounded-lg bg-rose-500/10 text-rose-500 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. TEMPLATES LIBRARY */}
      {subTab === 'templates' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 content-start xl:flex-1 xl:min-h-0 xl:overflow-y-auto xl:pr-1 pb-4">
          {allTemplates.map((tpl) => (
            <div key={tpl.id} className="p-5 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 hover:border-violet-500/50 transition-all flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold text-white" style={{ backgroundColor: tpl.accent_color }}>
                    {tpl.category}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    {tpl.is_system ? 'Starter' : 'Custom'}
                  </span>
                </div>
                <h3 className="text-base font-bold font-display">{tpl.name}</h3>
                <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">{tpl.description}</p>
              </div>
              <button
                type="button"
                onClick={() => applyTemplate(tpl)}
                className="w-full py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-mono font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Use Template</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default EmailPromotionsManager;
