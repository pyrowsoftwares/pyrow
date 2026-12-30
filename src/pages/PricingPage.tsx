import React from 'react';
import { CheckCircle2, ArrowRight, ShieldCheck, PhoneCall, Sparkles } from 'lucide-react';
import { useRouter } from '../context/RouterContext';
import { FEATURED_PRICING, MAIN_PRODUCTS, MAIN_SERVICES } from '../data/regionalSeoCatalog';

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
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(path);
  };

  return (
    <div className="min-h-screen pt-28 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-14">
      <section className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/25 text-violet-600 dark:text-violet-300 text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Simple, Transparent Pricing</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black font-display tracking-tight text-slate-900 dark:text-white">
          Software and website pricing
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400">
          Compare starting prices for billing, POS, CRM and websites. Ask for a quote for your setup, integrations and training.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {FEATURED_PRICING.map(({ item, base, bestFor }) => (
          <article
            key={item.slug}
            className={`group relative overflow-hidden p-6 rounded-2xl border flex flex-col justify-between gap-6 ${
              item.slug === 'crm-software'
                ? 'bg-gradient-to-b from-violet-600/10 to-indigo-600/5 border-violet-500/50 shadow-xl shadow-violet-600/10'
                : 'bg-white dark:bg-[#0c091a] border-slate-200 dark:border-white/10 shadow-sm'
            }`}
          >
            <div className="absolute -top-10 -right-10 w-36 h-36 bg-gradient-to-bl from-violet-500/25 via-indigo-500/10 to-transparent blur-2xl pointer-events-none rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="space-y-4">
              <span className="inline-block px-2.5 py-1 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-300 text-[11px] font-bold">
                {bestFor}
              </span>
              <div>
                <h2 className="text-lg font-bold font-display text-slate-900 dark:text-white">
                  {item.name}
                </h2>
                <div className="mt-2 flex items-baseline gap-1.5">
                  <span className="text-3xl font-black font-display text-slate-900 dark:text-white">
                    {item.startingPrice}
                  </span>
                </div>
              </div>
              <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                {item.tagline}
              </p>
              <ul className="space-y-2 pt-2 border-t border-slate-100 dark:border-white/10">
                {item.features.slice(0, 3).map((f) => (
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
                onClick={() => item.slug === 'website-development' ? onOpenStrategyCall(item.name) : onOpenDemoRequest(item.name)}
                className="min-h-11 w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-bold hover:brightness-110 transition-all cursor-pointer"
                aria-label={item.slug === 'website-development' ? 'Request a website quote' : `Book a demo for ${item.name}`}
              >
                {item.slug === 'website-development' ? 'Request a quote' : 'Book a demo'}
              </button>
              <a href={`${base}/${item.slug}`} onClick={(e) => go(e, `${base}/${item.slug}`)} className="flex min-h-11 items-center justify-center rounded-xl text-sm font-semibold text-violet-700 hover:underline dark:text-violet-300">
                View {item.shortName} details
              </a>
            </div>
          </article>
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
