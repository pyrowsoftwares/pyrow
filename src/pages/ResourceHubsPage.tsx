import React, { useState } from 'react';
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  Cpu,
  FileSpreadsheet,
  GitCompare,
  Layers,
  Plug,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useRouter } from '../context/RouterContext';

interface ResourceHubsPageProps {
  hub: 'integrations' | 'compare' | 'tools' | 'templates' | 'platforms' | 'alternatives';
  onOpenStrategyCall: (topic?: string) => void;
  onOpenDemoRequest: (productName?: string) => void;
}

const INTEGRATIONS = [
  {
    name: 'Official WhatsApp Business API',
    category: 'Messaging & Bots',
    summary: 'Send automated GST bills, payment reminders, order updates, and 24/7 AI replies straight to customer WhatsApp.',
    worksWith: ['Pyrow Assist', 'Pyrow POS', 'Pyrow Flow ERP'],
  },
  {
    name: 'Razorpay, PhonePe & UPI Gateways',
    category: 'Payments',
    summary: 'Accept instant UPI, QR, cards, and netbanking on your website, online store, or payment links with auto reconciliation.',
    worksWith: ['E-Commerce Stores', 'GST Billing', 'ZLMS Academy'],
  },
  {
    name: 'Tally & CA GST Exports',
    category: 'Accounting',
    summary: 'Export clean GSTR-1, GSTR-3B, sales registers, and purchase ledgers in Excel/CSV format for effortless CA filing.',
    worksWith: ['Pyrow POS', 'Pyrow Flow ERP', 'GST Billing'],
  },
  {
    name: 'Shiprocket & Delhivery Courier Sync',
    category: 'Shipping & Logistics',
    summary: 'Generate airway bills automatically, print courier labels in 1 click, and send live tracking links to buyers.',
    worksWith: ['E-Commerce Stores', 'Shopify', 'WooCommerce'],
  },
  {
    name: 'Google Calendar & Maps',
    category: 'Scheduling & Local SEO',
    summary: 'Sync clinic, salon, and consultation bookings automatically to staff calendars while boosting Google Business Profile visibility.',
    worksWith: ['Pyrow Assist', 'Booking Websites', 'Local SEO'],
  },
  {
    name: 'Google Tag Manager, GA4 & Meta Pixel',
    category: 'Analytics & Ads',
    summary: 'Track every form submission, WhatsApp click, and checkout purchase accurately across Google Ads and Meta Ads.',
    worksWith: ['Business Websites', 'Landing Pages', 'Performance Marketing'],
  },
];

const COMPARISONS = [
  {
    title: 'Pyrow POS vs Paper Bills & Excel Sheets',
    summary: 'Why growing shops switch from manual registers or disconnected spreadsheets to sub-second offline POS.',
    rows: [
      { feature: 'Billing Speed', pyrow: '0.8 sec barcode scan & thermal print', other: '2–4 mins manual writing / typing' },
      { feature: 'Internet Cut Backup', pyrow: 'Works 100% offline & auto-syncs', other: 'Cloud-only tools freeze at checkout' },
      { feature: 'Stock & Expiry Alerts', pyrow: 'Automatic low-stock & batch alerts', other: 'Manual counting once a month' },
      { feature: 'Owner Mobile View', pyrow: 'Live sales & profit on your phone', other: 'Have to call shop staff for totals' },
    ],
  },
  {
    title: 'Your Own Online Store vs 30% Marketplace Commissions',
    summary: 'Keep your profit margins and repeat customer list instead of paying heavy fees on every order.',
    rows: [
      { feature: 'Commission Per Order', pyrow: '0% platform commission (only ~2% UPI)', other: '15%–30% deducted per sale' },
      { feature: 'Customer Data', pyrow: 'You own phone numbers & WhatsApp list', other: 'Marketplace hides repeat buyers' },
      { feature: 'Brand Experience', pyrow: 'Your domain, logo, offers & loyalty', other: 'Listed next to cheaper competitors' },
      { feature: 'Repeat Sales', pyrow: 'Direct WhatsApp & Meta retargeting', other: 'Pay ads again for the same buyer' },
    ],
  },
  {
    title: 'Pyrow Flow ERP vs Using 4 Separate Software Tools',
    summary: 'Stop paying separately for billing, stock, attendance, and CRM that never talk to each other.',
    rows: [
      { feature: 'Billing + Stock + Payroll', pyrow: 'Unified in one clean dashboard', other: 'Separate logins & duplicate entry' },
      { feature: 'Staff Attendance & Salary', pyrow: '1-click monthly salary slips built in', other: 'Separate biometric/Excel headache' },
      { feature: 'Data Ownership', pyrow: 'Private cloud with daily backups', other: 'Scattered files across PCs' },
    ],
  },
];

const TEMPLATES = [
  {
    name: 'GST Tax Invoice & Quotation Pack',
    category: 'Billing & Accounts',
    summary: 'Clean B2B/B2C GST invoice layout with HSN summary, CGST/SGST split, UPI QR code block, and terms.',
    ctaLabel: 'Request Setup in Pyrow Billing',
    targetPath: '/products/billing-software',
  },
  {
    name: 'Restaurant QR Table Menu & Direct Order Flow',
    category: 'F&B & Hospitality',
    summary: 'Mobile-friendly digital menu layout connected directly to WhatsApp ordering—zero aggregator fees.',
    ctaLabel: 'Explore Pyrow POS',
    targetPath: '/products/pos-software',
  },
  {
    name: '30-Day Social Media Content Calendar',
    category: 'Marketing & Growth',
    summary: 'Weekly Reels, festival offer posts, customer review cards, and product showcase prompts for Indian SMBs.',
    ctaLabel: 'Try ContentFlow AI',
    targetPath: '/products/contentflow-ai',
  },
  {
    name: 'Clinic & Salon WhatsApp Reminder Scripts',
    category: 'Appointments',
    summary: 'Ready-to-use booking confirmation, 24-hour reminder, and Google review request messages.',
    ctaLabel: 'Explore Pyrow Assist',
    targetPath: '/products/pyrow-assist',
  },
  {
    name: 'Retail Stock & Expiry Audit Sheet',
    category: 'Inventory',
    summary: 'Simple branch-wise stock check format before migrating your shop into automated barcode POS.',
    ctaLabel: 'Explore Pyrow Flow ERP',
    targetPath: '/products/erp-software',
  },
  {
    name: 'High-Converting Ad Landing Page Wireframe',
    category: 'Lead Generation',
    summary: 'Proven section order for Google & Meta Ads: Offer headline, trust badges, WhatsApp CTA, and FAQs.',
    ctaLabel: 'See Landing Page Service',
    targetPath: '/services/landing-page-development',
  },
];

const PLATFORMS = [
  {
    name: 'React, Next.js & TypeScript Web Apps',
    category: 'Custom Websites & Portals',
    summary: 'Ultra-fast websites, SEO landing pages, and custom SaaS dashboards built for sub-second loading on 4G mobile.',
    path: '/services/website-development',
  },
  {
    name: 'Shopify & WooCommerce Online Stores',
    category: 'E-Commerce',
    summary: 'Conversion-focused online stores with Indian UPI checkout, Cash-on-Delivery verification, and Shiprocket sync.',
    path: '/services/shopify-development',
  },
  {
    name: 'WordPress Business & Blog Sites',
    category: 'Easy Self-Editing',
    summary: 'Clean, lightweight WordPress setups that your team can update anytime without technical skills.',
    path: '/services/wordpress-development',
  },
  {
    name: 'Android & iOS Mobile Apps',
    category: 'Mobile Engineering',
    summary: 'Smooth native & cross-platform mobile apps for customer ordering, field staff, delivery tracking, and bookings.',
    path: '/services/mobile-app-development',
  },
  {
    name: 'Official WhatsApp Business API',
    category: '24/7 AI Automation',
    summary: 'Meta-verified WhatsApp workflows for instant enquiry replies, appointment booking, and order alerts.',
    path: '/products/pyrow-assist',
  },
  {
    name: 'Google Search, Maps & Meta Ads Stack',
    category: 'Performance Growth',
    summary: 'Full-funnel Google Ads, Meta Ads, GA4, and GTM conversion tracking built to bring measurable enquiries.',
    path: '/services/performance-marketing',
  },
];

const ALTERNATIVES = [
  {
    title: 'Looking for a Simpler Alternative to Complex, Expensive ERPs?',
    summary: 'Many ERPs take months to learn and charge per-user fees for features your shop never uses. Pyrow Flow ERP gives you GST billing, multi-branch stock, and staff payroll in plain English.',
    highlights: ['Learn in 30 minutes—no complex training required', 'Works offline at billing counters and syncs to cloud', 'Dedicated WhatsApp support from our Tamil Nadu & Puducherry team'],
    path: '/products/erp-software',
    cta: 'Explore Pyrow Flow ERP',
  },
  {
    title: 'Looking for a Commission-Free Alternative to Food & Marketplace Apps?',
    summary: 'Stop giving away 20%–30% of your revenue on repeat customer orders. Launch your own branded ordering site + WhatsApp bot so regulars order directly from you.',
    highlights: ['0% marketplace commission on direct orders', 'Instant UPI checkout & automated WhatsApp receipts', 'You own 100% of your customer phone numbers for festival offers'],
    path: '/services/ecommerce-website-development',
    cta: 'Build Your Own Store',
  },
  {
    title: 'Looking for a Reliable Alternative to Freelancers Who Disappear?',
    summary: 'Businesses often get stuck with half-finished websites or broken ad accounts. Pyrow gives you one accountable engineering and marketing team under one roof.',
    highlights: ['100% ownership of your domain, code, and ad accounts', 'Monthly site maintenance, daily backups & speed monitoring', 'Transparent pricing with clear timelines'],
    path: '/services/website-maintenance',
    cta: 'See Site Care & Support',
  },
];

export const ResourceHubsPage: React.FC<ResourceHubsPageProps> = ({
  hub,
  onOpenStrategyCall,
  onOpenDemoRequest,
}) => {
  const { navigate } = useRouter();

  // Calculator state for /tools
  const [amount, setAmount] = useState<string>('10000');
  const [gstRate, setGstRate] = useState<number>(18);
  const [gstMode, setGstMode] = useState<'exclusive' | 'inclusive'>('exclusive');

  const [adSpend, setAdSpend] = useState<string>('15000');
  const [cpl, setCpl] = useState<string>('150');
  const [closeRate, setCloseRate] = useState<string>('15');
  const [orderValue, setOrderValue] = useState<string>('3500');

  const numAmount = Math.max(0, Number(amount) || 0);
  const baseAmount =
    gstMode === 'exclusive' ? numAmount : numAmount / (1 + gstRate / 100);
  const gstAmount =
    gstMode === 'exclusive' ? (numAmount * gstRate) / 100 : numAmount - baseAmount;
  const totalAmount = baseAmount + gstAmount;

  const numSpend = Math.max(0, Number(adSpend) || 0);
  const numCpl = Math.max(1, Number(cpl) || 1);
  const numClose = Math.min(100, Math.max(0, Number(closeRate) || 0));
  const numOrder = Math.max(0, Number(orderValue) || 0);
  const estLeads = Math.round(numSpend / numCpl);
  const estCustomers = Math.round((estLeads * numClose) / 100);
  const estRevenue = estCustomers * numOrder;
  const estRoas = numSpend > 0 ? (estRevenue / numSpend).toFixed(2) : '0.00';

  if (hub === 'integrations') {
    return (
      <div className="min-h-screen pt-28 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
        <section className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-600 dark:text-violet-300 text-xs font-mono font-bold">
            <Plug className="w-3.5 h-3.5" />
            <span>Connected Ecosystem</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black font-display tracking-tight text-slate-900 dark:text-white">
            Seamless Integrations With the Tools You Already Trust
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400 leading-relaxed">
            Pyrow connects directly to Official WhatsApp, UPI payment gateways, Tally GST exports, Shiprocket couriers, and Google/Meta tracking.
          </p>
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {INTEGRATIONS.map((item) => (
            <div
              key={item.name}
              className="group relative overflow-hidden p-6 rounded-3xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 hover:border-violet-500/60 hover:shadow-[0_20px_45px_-12px_rgba(124,58,237,0.28)] dark:hover:shadow-[0_0_40px_-10px_rgba(139,92,246,0.35)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <span className="inline-block px-2.5 py-1 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-300 text-[11px] font-mono font-bold">
                  {item.category}
                </span>
                <h2 className="text-lg font-bold font-display text-slate-900 dark:text-white">
                  {item.name}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                  {item.summary}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 dark:border-white/10 flex flex-wrap gap-1.5">
                {item.worksWith.map((w) => (
                  <span
                    key={w}
                    className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/5 text-[11px] font-medium text-slate-700 dark:text-zinc-300"
                  >
                    {w}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </section>

        <div className="text-center">
          <button
            type="button"
            onClick={() => onOpenStrategyCall('Custom API / Integration')}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-bold shadow-lg shadow-violet-600/25 hover:brightness-110 transition-all cursor-pointer"
          >
            <span>Need a Custom Integration? Talk to Us</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  if (hub === 'compare') {
    return (
      <div className="min-h-screen pt-28 pb-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-12">
        <section className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-600 dark:text-violet-300 text-xs font-mono font-bold">
            <GitCompare className="w-3.5 h-3.5" />
            <span>Honest Side-by-Side Comparisons</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black font-display tracking-tight text-slate-900 dark:text-white">
            Compare Pyrow Before You Decide
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400 leading-relaxed">
            See clearly how Pyrow software and custom online stores compare against manual Excel sheets, marketplaces, and disconnected tools.
          </p>
        </section>

        <div className="space-y-8">
          {COMPARISONS.map((comp) => (
            <section
              key={comp.title}
              className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 space-y-5"
            >
              <div>
                <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-900 dark:text-white">
                  {comp.title}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 mt-1">
                  {comp.summary}
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-white/10 text-slate-500 dark:text-zinc-400">
                      <th className="py-3 pr-4 font-semibold">Feature</th>
                      <th className="py-3 px-4 font-bold text-emerald-600 dark:text-emerald-400">With Pyrow</th>
                      <th className="py-3 pl-4 font-semibold">Old / Alternative Way</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comp.rows.map((r) => (
                      <tr key={r.feature} className="border-b border-slate-100 dark:border-white/5">
                        <td className="py-3.5 pr-4 font-semibold text-slate-900 dark:text-white">{r.feature}</td>
                        <td className="py-3.5 px-4 text-slate-700 dark:text-zinc-200">
                          <span className="inline-flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                            <span>{r.pyrow}</span>
                          </span>
                        </td>
                        <td className="py-3.5 pl-4 text-slate-500 dark:text-zinc-400">
                          <span className="inline-flex items-center gap-1.5">
                            <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                            <span>{r.other}</span>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ))}
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => onOpenDemoRequest('Pyrow Software Demo')}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-bold shadow-lg shadow-violet-600/25 hover:brightness-110 transition-all cursor-pointer"
          >
            Book a Free Live Demo
          </button>
          <button
            type="button"
            onClick={() => navigate('/pricing')}
            className="px-6 py-3 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-800 dark:text-white text-sm font-bold hover:border-violet-500/40 transition-all cursor-pointer"
          >
            View Pricing &amp; Plans
          </button>
        </div>
      </div>
    );
  }

  if (hub === 'templates') {
    return (
      <div className="min-h-screen pt-28 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
        <section className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-600 dark:text-violet-300 text-xs font-mono font-bold">
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Business Templates</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black font-display tracking-tight text-slate-900 dark:text-white">
            Ready-to-Use Billing, Menu &amp; Marketing Templates
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400 leading-relaxed">
            Practical formats built from real retail, restaurant, clinic, and service workflows—ready to deploy inside Pyrow software.
          </p>
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {TEMPLATES.map((tpl) => (
            <div
              key={tpl.name}
              onClick={() => navigate(tpl.targetPath)}
              role="link"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  navigate(tpl.targetPath);
                }
              }}
              className="group cursor-pointer p-6 rounded-3xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 hover:border-violet-500/60 hover:shadow-[0_20px_45px_-12px_rgba(124,58,237,0.28)] dark:hover:shadow-[0_0_40px_-10px_rgba(139,92,246,0.35)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <span className="inline-block px-2.5 py-1 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-300 text-[11px] font-mono font-bold">
                  {tpl.category}
                </span>
                <h2 className="text-lg font-bold font-display text-slate-900 dark:text-white group-hover:text-violet-500 transition-colors">
                  {tpl.name}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                  {tpl.summary}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 dark:border-white/10 flex items-center justify-between text-xs font-bold text-violet-600 dark:text-violet-400">
                <span>{tpl.ctaLabel}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          ))}
        </section>
      </div>
    );
  }

  if (hub === 'platforms') {
    return (
      <div className="min-h-screen pt-28 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
        <section className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-600 dark:text-violet-300 text-xs font-mono font-bold">
            <Cpu className="w-3.5 h-3.5" />
            <span>Platforms &amp; Tech Stack</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black font-display tracking-tight text-slate-900 dark:text-white">
            Modern Platforms Engineered for Speed &amp; Ownership
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400 leading-relaxed">
            Whether you need a custom React web app, a Shopify D2C store, WordPress blog, mobile app, or Official WhatsApp automation, we pick the right platform for your budget.
          </p>
        </section>

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {PLATFORMS.map((plat) => (
            <a
              key={plat.name}
              href={plat.path}
              onClick={(e) => {
                e.preventDefault();
                navigate(plat.path);
              }}
              className="group p-6 rounded-3xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 hover:border-violet-500/60 hover:shadow-[0_20px_45px_-12px_rgba(124,58,237,0.28)] dark:hover:shadow-[0_0_40px_-10px_rgba(139,92,246,0.35)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <span className="inline-block px-2.5 py-1 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-300 text-[11px] font-mono font-bold">
                  {plat.category}
                </span>
                <h2 className="text-lg font-bold font-display text-slate-900 dark:text-white group-hover:text-violet-500 transition-colors">
                  {plat.name}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                  {plat.summary}
                </p>
              </div>
              <div className="flex justify-end">
                <ArrowRight className="w-4 h-4 text-violet-500 group-hover:translate-x-1 transition-transform" />
              </div>
            </a>
          ))}
        </section>
      </div>
    );
  }

  if (hub === 'alternatives') {
    return (
      <div className="min-h-screen pt-28 pb-24 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-12">
        <section className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-600 dark:text-violet-300 text-xs font-mono font-bold">
            <Layers className="w-3.5 h-3.5" />
            <span>Better Alternatives</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black font-display tracking-tight text-slate-900 dark:text-white">
            Switch to Simpler, Faster Business Software
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400 leading-relaxed">
            Built for Indian business owners who want reliable offline POS, clean GST billing, commission-free online orders, and local support.
          </p>
        </section>

        <div className="space-y-6">
          {ALTERNATIVES.map((alt) => (
            <section
              key={alt.title}
              className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 hover:border-violet-500/50 transition-all space-y-4"
            >
              <h2 className="text-xl font-bold font-display text-slate-900 dark:text-white">
                {alt.title}
              </h2>
              <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                {alt.summary}
              </p>
              <ul className="space-y-2 pt-1">
                {alt.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-zinc-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => navigate(alt.path)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold transition-all cursor-pointer"
                >
                  <span>{alt.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </section>
          ))}
        </div>
      </div>
    );
  }

  // hub === 'tools'
  return (
    <div className="min-h-screen pt-28 pb-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-12">
      <section className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-600 dark:text-violet-300 text-xs font-mono font-bold">
          <Calculator className="w-3.5 h-3.5" />
          <span>Free Business Calculators</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black font-display tracking-tight text-slate-900 dark:text-white">
          Free GST &amp; Ad Profit Calculators
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400 leading-relaxed">
          Quick, everyday calculators for Indian business owners—check GST splits instantly or estimate your expected Google &amp; Meta Ads return.
        </p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* GST Calculator */}
        <section className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold font-display text-slate-900 dark:text-white">
              Indian GST Calculator
            </h2>
            <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 font-bold">CGST + SGST</span>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-400 mb-1.5">
                Amount (₹)
              </label>
              <input
                type="number"
                min="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-violet-500"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {[5, 12, 18, 28].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setGstRate(r)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                    gstRate === r
                      ? 'bg-violet-600 text-white'
                      : 'bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-zinc-300'
                  }`}
                >
                  {r}% GST
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setGstMode('exclusive')}
                className={`flex-1 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                  gstMode === 'exclusive'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-zinc-300'
                }`}
              >
                Add GST (+{gstRate}%)
              </button>
              <button
                type="button"
                onClick={() => setGstMode('inclusive')}
                className={`flex-1 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                  gstMode === 'inclusive'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-zinc-300'
                }`}
              >
                GST Included
              </button>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/10 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-zinc-400">Net Price</span>
              <span className="font-bold text-slate-900 dark:text-white">₹{baseAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-zinc-400">CGST ({gstRate / 2}%) + SGST ({gstRate / 2}%)</span>
              <span className="font-bold text-violet-600 dark:text-violet-400">₹{gstAmount.toFixed(2)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-white/10 text-base">
              <span className="font-bold text-slate-900 dark:text-white">Final Invoice Total</span>
              <span className="font-black text-emerald-600 dark:text-emerald-400">₹{totalAmount.toFixed(2)}</span>
            </div>
          </div>
        </section>

        {/* Ad ROAS Calculator */}
        <section className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold font-display text-slate-900 dark:text-white">
              Google &amp; Meta Ads ROAS Estimator
            </h2>
            <Sparkles className="w-4 h-4 text-violet-500" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-400 mb-1">
                Monthly Ad Budget (₹)
              </label>
              <input
                type="number"
                min="0"
                value={adSpend}
                onChange={(e) => setAdSpend(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-violet-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-400 mb-1">
                Cost Per Lead (₹)
              </label>
              <input
                type="number"
                min="1"
                value={cpl}
                onChange={(e) => setCpl(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-violet-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-400 mb-1">
                Lead-to-Sale Rate (%)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={closeRate}
                onChange={(e) => setCloseRate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-violet-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-zinc-400 mb-1">
                Avg Sale Value (₹)
              </label>
              <input
                type="number"
                min="0"
                value={orderValue}
                onChange={(e) => setOrderValue(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-900 dark:text-white text-sm font-semibold focus:outline-none focus:border-violet-500"
              />
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/10 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-zinc-400">Estimated Enquiries</span>
              <span className="font-bold text-slate-900 dark:text-white">{estLeads} leads</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-zinc-400">Estimated Customers</span>
              <span className="font-bold text-slate-900 dark:text-white">{estCustomers} sales</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-slate-200 dark:border-white/10 text-base">
              <span className="font-bold text-slate-900 dark:text-white">Projected Revenue ({estRoas}x ROAS)</span>
              <span className="font-black text-emerald-600 dark:text-emerald-400">₹{estRevenue.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default ResourceHubsPage;
