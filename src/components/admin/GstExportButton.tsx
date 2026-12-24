import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { InvoiceRecord } from '../../lib/supabase';

interface GstExportButtonProps {
  invoices: InvoiceRecord[];
}

export const GstExportButton: React.FC<GstExportButtonProps> = ({ invoices }) => {
  const [selectedPeriod, setSelectedPeriod] = useState<'all' | 'quarter' | string>('all');

  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    invoices.forEach((inv) => {
      const ym = String(inv.created_at || '').slice(0, 7);
      if (/^\d{4}-\d{2}$/.test(ym)) set.add(ym);
    });
    return Array.from(set).sort((a, b) => (a < b ? 1 : -1));
  }, [invoices]);

  const filteredInvoices = useMemo(() => {
    if (selectedPeriod === 'all') return invoices;
    if (selectedPeriod === 'quarter') {
      const now = new Date();
      const qStartMonth = Math.floor(now.getMonth() / 3) * 3;
      const qStart = new Date(now.getFullYear(), qStartMonth, 1).toISOString().slice(0, 10);
      return invoices.filter((inv) => String(inv.created_at || '').slice(0, 10) >= qStart);
    }
    return invoices.filter((inv) => String(inv.created_at || '').slice(0, 7) === selectedPeriod);
  }, [invoices, selectedPeriod]);

  const handleExport = () => {
    const esc = (val: string | number | null | undefined) => {
      const s = String(val ?? '');
      return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };

    const header = [
      'Invoice #',
      'Date',
      'Client Name',
      'Company',
      'GSTIN',
      'HSN/SAC',
      'Subtotal',
      'Discount',
      'Tax Rate (%)',
      'Tax Amount',
      'Total Amount',
      'Amount Paid',
      'Balance Due',
      'Status',
      'Payment Mode',
      'UTR / Txn Ref',
    ];

    const lines = [header.join(',')];
    filteredInvoices.forEach((inv) => {
      const total = Number(inv.total_amount || 0);
      const paid = inv.status === 'paid' ? total : Number(inv.amount_paid || 0);
      const balance = Math.max(0, total - paid);
      lines.push(
        [
          inv.invoice_number,
          inv.created_at ? inv.created_at.slice(0, 10) : '',
          inv.client_name,
          inv.client_company || '',
          inv.client_gstin || '',
          inv.hsn_sac || '',
          Number(inv.subtotal || 0),
          Number(inv.discount || 0),
          Number(inv.tax_rate || 0),
          Number(inv.tax_amount || 0),
          total,
          paid,
          balance,
          inv.status,
          inv.payment_mode || '',
          inv.transaction_ref || '',
        ]
          .map(esc)
          .join(',')
      );
    });

    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pyrow-gst-invoices-${selectedPeriod}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex items-center gap-2 flex-wrap">
      <select
        value={selectedPeriod}
        onChange={(e) => setSelectedPeriod(e.target.value)}
        className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-xs font-mono"
      >
        <option value="all">All Invoices ({invoices.length})</option>
        <option value="quarter">Current Quarter</option>
        {availableMonths.map((ym) => (
          <option key={ym} value={ym}>
            Month: {ym}
          </option>
        ))}
      </select>
      <button
        type="button"
        onClick={handleExport}
        disabled={filteredInvoices.length === 0}
        className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
      >
        <Download className="w-3.5 h-3.5" />
        <span>Export GST CSV ({filteredInvoices.length})</span>
      </button>
    </div>
  );
};

export default GstExportButton;
