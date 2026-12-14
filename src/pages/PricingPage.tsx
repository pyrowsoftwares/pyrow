import React from 'react';
import { CheckCircle2, ArrowRight, ShieldCheck, PhoneCall, Sparkles } from 'lucide-react';
import { useRouter } from '../context/RouterContext';
import { MAIN_PRODUCTS, MAIN_SERVICES } from '../data/regionalSeoCatalog';

interface PricingPageProps {
  onOpenStrategyCall: (topic?: string) => void;
  onOpenDemoRequest: (softwareTitle?: string) => void;
}

export const PricingPage: React.FC<PricingPageProps> = ({
  onOpenStrategyCall,
  onOpenDemoRequest,
}) => {
  const { navigate } = useRouter();

  const go = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    navigate(path);
  };

  const plans = [
    {
      name: 'GST Billing & Accounts',
      price: '₹999',
      period: '/ month',
      badge: 'Best for Wholesalers & Services',
      desc: 'Simple GST billing, quotations, payment reminders, and CA-ready monthly reports.',
      features: [
        'Unlimited GST Tax Invoices & Quotes',
        '1-Click WhatsApp & Email Invoice Share',
        'Customer Pending Payment Reminders',
        'GSTR-1 & GSTR-3B Excel Export',
      ],
      guidePath: '/products/billing-software',
      demoLabel: 'GST Billing Software',
    },
    {
      name: 'Pyrow POS Software',
      price: '₹1,499',
      period: '/ month',
      badge: 'Most Popular for Shops',
      desc: 'Fast retail, supermarket & restaurant billing that keeps working even without internet.',
      features: [
        'Offline + Cloud Auto-Sync Billing',
        'Barcode Scanner & Thermal Printer Ready',
        'Instant UPI QR & Split Payments',
        'Live Stock & Low-Stock Alerts on Phone',
      ],
      guidePath: '/products/pos-software',
      demoLabel: 'Pyrow POS Software',
      featured: true,
    },
    {
      name: 'Pyrow CRM & Leads',
      price: '₹1,999',
      period: '/ month',
      badge: 'Best for Sales Teams',
      desc: 'Capture every website, WhatsApp, and Facebook/Instagram enquiry with daily follow-up alerts.',
      features: [
        'Website, WhatsApp & Ad Lead Capture',
        'Staff Assignment & Call Notes',
        'Daily Follow-Up Reminder Alerts',
        'Quote Tracking & Conversion Reports',
      ],
      guidePath: '/products/crm-software',
      demoLabel: 'Pyrow CRM Software',
    },
    {
      name: 'Website + Local Growth',
      price: '₹15,000',
      period: 'one-time setup',
      badge: 'Get Found on Google',
      desc: 'Fast mobile-friendly business website with Google Maps SEO & direct WhatsApp enquiry buttons.',
      features: [
        'Custom Mobile-Friendly Design',
        'Google Business Profile & Sitemap Setup',
        'WhatsApp Chat & Quote Form Integration',
        '100% Ownership of Domain & Content',
      ],
      guidePath: '/services/website-development',
      demoLabel: 'Business Website',
    },
  ];

  return (
    <div className="min-h-screen pt-28 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-14">
      <section className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/25 text-violet-600 dark:text-violet-300 text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Simple, Transparent Pricing</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black font-display tracking-tight text-slate-900 dark:text-white">
          Clear Pricing for Every Business Size
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400">
          No hidden fees or surprise charges. Start with what your shop or office needs today across Puducherry, Karaikal, and Tamil Nadu.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {plans.map((plan) => (
          <div
            key={plan.name}
            role="link"
            tabIndex={0}
            onClick={() => navigate(plan.guidePath)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                navigate(plan.guidePath);
              }
            }}
            className={`group relative overflow-hidden cursor-pointer p-6 rounded-2xl border flex flex-col justify-between gap-6 transition-all duration-300 hover:-translate-y-1 hover:border-violet-500/60 hover:shadow-[0_20px_45px_-12px_rgba(124,58,237,0.28)] dark:hover:shadow-[0_0_35px_-10px_rgba(139,92,246,0.35)] ${
              plan.featured
                ? 'bg-gradient-to-b from-violet-600/10 to-indigo-600/5 border-violet-500/50 shadow-xl shadow-violet-600/10'
                : 'bg-white dark:bg-[#0c091a] border-slate-200 dark:border-white/10 shadow-sm'
            }`}
          >
            <div className="absolute -top-10 -right-10 w-36 h-36 bg-gradient-to-bl from-violet-500/25 via-indigo-500/10 to-transparent blur-2xl pointer-events-none rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="space-y-4">
              <span className="inline-block px-2.5 py-1 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-300 text-[11px] font-bold">
                {plan.badge}
              </span>
              <div>
                <h2 className="text-lg font-bold font-display text-slate-900 dark:text-white">
                  {plan.name}
                </h2>
                <div className="mt-2 flex items-baseline gap-1.5">
                  <span className="text-3xl font-black font-display text-slate-900 dark:text-white">
                    {plan.price}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-zinc-400">{plan.period}</span>
                </div>
              </div>
              <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                {plan.desc}
              </p>
              <ul className="space-y-2 pt-2 border-t border-slate-100 dark:border-white/10">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-xs text-slate-700 dark:text-zinc-200">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenDemoRequest(plan.demoLabel);
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-xs font-bold hover:brightness-110 transition-all cursor-pointer"
              >
                Book Free Demo
              </button>
            </div>
          </div>
        ))}
      </section>

      {/* Software & Services Guide Directory */}
      <section className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold font-display text-slate-900 dark:text-white">
              Need Custom ERP, Mobile App, or Monthly Marketing?
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400">
              Explore detailed guides for all our software products and growth services, or talk to our team for an exact quote.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenStrategyCall('Custom Pricing Request')}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>Get Exact Quote</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {[...MAIN_PRODUCTS.map((p) => ({ ...p, base: '/products' })), ...MAIN_SERVICES.map((s) => ({ ...s, base: '/services' }))].map((item) => (
            <a
              key={`${item.base}/${item.slug}`}
              href={`${item.base}/${item.slug}`}
              onClick={(e) => go(e, `${item.base}/${item.slug}`)}
              className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/10 hover:border-violet-500/40 flex items-center justify-between gap-2 transition-colors"
            >
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">{item.name}</div>
                <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">{item.startingPrice}</div>
              </div>
              <ArrowRight className="w-4 h-4 text-violet-500 shrink-0" />
            </a>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-zinc-400 pt-2">
          <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>All plans include GST tax invoicing (18% ITC), setup help, and staff training.</span>
        </div>
      </section>
    </div>
  );
};
