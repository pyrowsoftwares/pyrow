import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  X,
  Briefcase,
  FileText,
  Receipt,
  Inbox,
  LayoutGrid,
  CornerDownLeft,
} from 'lucide-react';
import { EnquiryRecord, InvoiceRecord, QuotationRecord } from '../../lib/supabase';
import { ClientProjectRecord } from '../../lib/clientService';
import { ALL_ADMIN_TABS } from './AdminAccessManager';

interface AdminCommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  canAccessTab: (tabId: string) => boolean;
  onSelectTab: (tabId: string) => void;
  enquiries: EnquiryRecord[];
  quotations: QuotationRecord[];
  invoices: InvoiceRecord[];
  clientProjects: ClientProjectRecord[];
}

interface PaletteItem {
  id: string;
  group: 'Sections' | 'Clients' | 'Invoices' | 'Quotations' | 'Leads';
  title: string;
  subtitle: string;
  tabId: string;
  icon: React.ReactNode;
}

export const AdminCommandPalette: React.FC<AdminCommandPaletteProps> = ({
  isOpen,
  onClose,
  canAccessTab,
  onSelectTab,
  enquiries,
  quotations,
  invoices,
  clientProjects,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [isOpen]);

  const allItems = useMemo<PaletteItem[]>(() => {
    const items: PaletteItem[] = [];

    ALL_ADMIN_TABS.forEach((tab) => {
      if (!canAccessTab(tab.id)) return;
      items.push({
        id: `tab-${tab.id}`,
        group: 'Sections',
        title: tab.label,
        subtitle: `${tab.group} • /admin/${tab.id === 'dashboard' ? '' : tab.id}`,
        tabId: tab.id,
        icon: <LayoutGrid className="w-4 h-4 text-violet-500" />,
      });
    });

    if (canAccessTab('clients')) {
      clientProjects.slice(0, 60).forEach((proj) => {
        items.push({
          id: `cli-${proj.id}`,
          group: 'Clients',
          title: proj.project_name || proj.client_name,
          subtitle: `${proj.client_name} • ${proj.status}`,
          tabId: 'clients',
          icon: <Briefcase className="w-4 h-4 text-blue-500" />,
        });
      });
    }

    if (canAccessTab('billing')) {
      invoices.slice(0, 60).forEach((inv) => {
        items.push({
          id: `inv-${inv.id || inv.invoice_number}`,
          group: 'Invoices',
          title: `${inv.invoice_number} — ${inv.client_name}`,
          subtitle: `₹${Number(inv.total_amount || 0).toLocaleString('en-IN')} • ${inv.status}`,
          tabId: 'billing',
          icon: <Receipt className="w-4 h-4 text-emerald-500" />,
        });
      });
    }

    if (canAccessTab('quotations')) {
      quotations.slice(0, 60).forEach((q) => {
        items.push({
          id: `quo-${q.id || q.quote_number}`,
          group: 'Quotations',
          title: `${q.quote_number} — ${q.client_name}`,
          subtitle: `${q.project_title} • ₹${Number(q.total_amount || 0).toLocaleString('en-IN')}`,
          tabId: 'quotations',
          icon: <FileText className="w-4 h-4 text-amber-500" />,
        });
      });
    }

    if (canAccessTab('enquiries')) {
      enquiries.slice(0, 60).forEach((enq) => {
        items.push({
          id: `enq-${enq.id || enq.email}`,
          group: 'Leads',
          title: enq.name || enq.email || 'Lead Enquiry',
          subtitle: `${enq.company || enq.service || enq.type} • ${enq.status || 'new'}`,
          tabId: 'enquiries',
          icon: <Inbox className="w-4 h-4 text-pink-500" />,
        });
      });
    }

    return items;
  }, [canAccessTab, clientProjects, invoices, quotations, enquiries]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 14);
    return allItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q) ||
          item.group.toLowerCase().includes(q)
      )
      .slice(0, 20);
  }, [allItems, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!isOpen) return null;

  const choose = (item: PaletteItem) => {
    onSelectTab(item.tabId);
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => Math.min(filtered.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && filtered[activeIndex]) {
      e.preventDefault();
      choose(filtered[activeIndex]);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-start justify-center pt-[12vh] px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-3xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/15 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200 dark:border-white/10">
          <Search className="w-4 h-4 text-violet-500 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to section, client, invoice #, quote #, or lead..."
            className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 text-slate-400 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-xs font-mono text-slate-500 dark:text-zinc-400">
              No matching sections or records found.
            </div>
          ) : (
            filtered.map((item, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => choose(item)}
                  className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-violet-600/15 text-violet-700 dark:text-violet-200'
                      : 'hover:bg-slate-50 dark:hover:bg-white/[0.04] text-slate-700 dark:text-zinc-200'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="shrink-0">{item.icon}</span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate">{item.title}</div>
                      <div className="text-[10px] font-mono text-slate-500 dark:text-zinc-400 truncate">
                        {item.subtitle}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] font-mono uppercase text-slate-400">{item.group}</span>
                    {active && <CornerDownLeft className="w-3.5 h-3.5 text-violet-500" />}
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2.5 border-t border-slate-100 dark:border-white/10 flex items-center justify-between text-[10px] font-mono text-slate-400">
          <span>↑↓ Navigate • Enter Open • Esc Close</span>
          <span>Ctrl+K / Cmd+K</span>
        </div>
      </div>
    </div>
  );
};

export default AdminCommandPalette;
