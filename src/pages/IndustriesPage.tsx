import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  HelpCircle,
  Layers,
  Sparkles,
} from 'lucide-react';
import { useRouter } from '../context/RouterContext';
import {
  INDUSTRIES_CATALOG,
  INDUSTRY_BY_SLUG,
  PRIORITY_INDUSTRY_SOLUTION_KEYS,
} from '../data/industriesCatalog';
import { PRODUCT_BY_SLUG, SERVICE_BY_SLUG } from '../data/regionalSeoCatalog';

interface IndustriesPageProps {
  industrySlug?: string;
  solutionSlug?: string;
  onOpenStrategyCall: (topic?: string) => void;
  onOpenDemoRequest: (productName?: string) => void;
}

export const IndustriesPage: React.FC<IndustriesPageProps> = ({
  industrySlug,
  solutionSlug,
  onOpenStrategyCall,
  onOpenDemoRequest,
}) => {
  const { navigate } = useRouter();
  const activeIndustry = industrySlug ? INDUSTRY_BY_SLUG[industrySlug] : undefined;
  const activeProduct = solutionSlug ? PRODUCT_BY_SLUG[solutionSlug] : undefined;
  const activeService = solutionSlug ? SERVICE_BY_SLUG[solutionSlug] : undefined;
  const activeSolution = activeProduct || activeService;

  if (activeIndustry && solutionSlug && activeSolution) {
    const isProd = Boolean(activeProduct);
    return (
      <div className="min-h-screen pt-28 pb-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-10">
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-500 dark:text-zinc-400">
          <button
            type="button"
            onClick={() => navigate('/industries')}
            className="text-violet-600 dark:text-violet-400 font-bold hover:underline cursor-pointer"
          >
            Industries
          </button>
          <span>/</span>
          <button
            type="button"
            onClick={() => navigate(`/industries/${activeIndustry.slug}`)}
            className="text-violet-600 dark:text-violet-400 font-bold hover:underline cursor-pointer"
          >
            {activeIndustry.name}
          </button>
          <span>/</span>
          <span className="text-slate-700 dark:text-zinc-200">{activeSolution.name}</span>
        </div>

        <section className="rounded-3xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 p-6 sm:p-10 shadow-sm space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-600 dark:text-violet-300 text-xs font-mono font-bold">
            <Building2 className="w-3.5 h-3.5" />
            <span>{activeIndustry.category} • {activeSolution.startingPrice}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black font-display tracking-tight text-slate-900 dark:text-white leading-[1.1]">
            {activeSolution.name} for {activeIndustry.name}
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-300 max-w-3xl leading-relaxed">
            {activeSolution.summary} Tailored specifically for {activeIndustry.name.toLowerCase()} across Puducherry, Karaikal, and Tamil Nadu.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => onOpenDemoRequest(`${activeSolution.name} for ${activeIndustry.name}`)}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-bold shadow-lg shadow-violet-600/25 hover:brightness-110 transition-all cursor-pointer flex items-center gap-2"
            >
              <span>Book Free Demo</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onOpenStrategyCall(`${activeSolution.name} for ${activeIndustry.name}`)}
              className="px-6 py-3 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-800 dark:text-white text-sm font-bold hover:border-violet-500/40 transition-all cursor-pointer"
            >
              Get Custom Quote
            </button>
            <a
              href={isProd ? `/products/${activeSolution.slug}` : `/services/${activeSolution.slug}`}
              onClick={(e) => {
                e.preventDefault();
                navigate(isProd ? `/products/${activeSolution.slug}` : `/services/${activeSolution.slug}`);
              }}
              className="px-5 py-3 rounded-xl border border-violet-500/30 text-violet-600 dark:text-violet-300 text-sm font-bold hover:bg-violet-500/10 transition-all"
            >
              View Full {activeSolution.shortName} Overview
            </a>
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 space-y-4">
            <h2 className="text-xl font-bold font-display text-slate-900 dark:text-white">
              What You Get With {activeSolution.shortName}
            </h2>
            <ul className="space-y-2.5">
              {activeSolution.features.map((feat) => (
                <li key={feat} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-zinc-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 space-y-4">
            <h2 className="text-xl font-bold font-display text-slate-900 dark:text-white">
              Built for {activeIndustry.name}
            </h2>
            <ul className="space-y-2.5">
              {activeIndustry.solutions.map((sol) => (
                <li key={sol} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-zinc-200">
                  <CheckCircle2 className="w-4 h-4 text-violet-500 shrink-0 mt-0.5" />
                  <span>{sol}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold font-display text-slate-900 dark:text-white">
            How Setup Works in 4 Simple Steps
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {activeSolution.howItWorks.map((step) => (
              <div
                key={step.step}
                className="p-5 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 space-y-2"
              >
                <span className="text-xs font-mono font-bold text-violet-600 dark:text-violet-400">{step.step}</span>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">{step.title}</h3>
                <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">{step.detail}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold font-display text-slate-900 dark:text-white flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-violet-500" />
            <span>Frequently Asked Questions</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[...activeSolution.faqs, ...activeIndustry.faqs].slice(0, 4).map((faq) => (
              <div
                key={faq.q}
                className="p-5 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 space-y-2"
              >
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{faq.q}</h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  if (industrySlug && !activeIndustry) {
    return (
      <div className="min-h-screen pt-32 pb-24 px-4 sm:px-6 max-w-4xl mx-auto text-center space-y-6">
        <h1 className="text-3xl font-black font-display text-slate-900 dark:text-white">
          Explore Industry Software &amp; Marketing Solutions
        </h1>
        <p className="text-sm text-slate-600 dark:text-zinc-400">
          Choose your business industry below to see the exact billing, POS, CRM, website, and marketing setup we recommend.
        </p>
        <button
          type="button"
          onClick={() => navigate('/industries')}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-violet-600 text-white text-sm font-bold cursor-pointer"
        >
          <span>View All Industries</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    );
  }

  // Detail Page: /industries/:slug
  if (activeIndustry) {
    const products = activeIndustry.recommendedProducts
      .map((s) => PRODUCT_BY_SLUG[s])
      .filter(Boolean);
    const services = activeIndustry.recommendedServices
      .map((s) => SERVICE_BY_SLUG[s])
      .filter(Boolean);

    return (
      <div className="min-h-screen pt-28 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
        <button
          type="button"
          onClick={() => navigate('/industries')}
          className="inline-flex items-center gap-2 text-xs font-mono font-bold text-violet-600 dark:text-violet-400 hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>All Industries</span>
        </button>

        {/* Hero */}
        <section className="rounded-3xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 p-6 sm:p-10 shadow-sm space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-600 dark:text-violet-300 text-xs font-mono font-bold">
            <Building2 className="w-3.5 h-3.5" />
            <span>{activeIndustry.category} Solutions</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black font-display tracking-tight text-slate-900 dark:text-white leading-[1.1]">
            Software &amp; Growth for {activeIndustry.name}
          </h1>

          <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-300 max-w-3xl leading-relaxed">
            {activeIndustry.summary}
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => onOpenDemoRequest(`${activeIndustry.name} Setup`)}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-bold shadow-lg shadow-violet-600/25 hover:brightness-110 transition-all cursor-pointer flex items-center gap-2"
            >
              <span>Book Free Demo</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onOpenStrategyCall(`${activeIndustry.name} Consultation`)}
              className="px-6 py-3 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-800 dark:text-white text-sm font-bold hover:border-violet-500/40 transition-all cursor-pointer"
            >
              Talk to Our Team
            </button>
          </div>
        </section>

        {/* Challenges vs Pyrow Solutions */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 space-y-4">
            <h2 className="text-xl font-bold font-display text-slate-900 dark:text-white">
              Common Daily Challenges We Solve
            </h2>
            <ul className="space-y-2.5">
              {activeIndustry.painPoints.map((pt) => (
                <li key={pt} className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-zinc-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-2 shrink-0" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 space-y-4">
            <h2 className="text-xl font-bold font-display text-slate-900 dark:text-white">
              How Pyrow Helps Your Business Grow
            </h2>
            <ul className="space-y-2.5">
              {activeIndustry.solutions.map((sol) => (
                <li key={sol} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-zinc-200">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{sol}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Recommended Software Products */}
        <section className="space-y-5">
          <h2 className="text-2xl font-bold font-display text-slate-900 dark:text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-violet-500" />
            <span>Recommended Software for {activeIndustry.name}</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {products.map((prod) => {
              const hasIndustryPage = PRIORITY_INDUSTRY_SOLUTION_KEYS.has(`${activeIndustry.slug}/${prod.slug}`);
              const targetHref = hasIndustryPage
                ? `/industries/${activeIndustry.slug}/${prod.slug}`
                : `/products/${prod.slug}`;
              return (
                <a
                  key={prod.slug}
                  href={targetHref}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(targetHref);
                  }}
                  className="group relative overflow-hidden p-6 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 hover:border-violet-500/60 hover:shadow-[0_20px_45px_-12px_rgba(124,58,237,0.28)] dark:hover:shadow-[0_0_35px_-10px_rgba(139,92,246,0.35)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between gap-4"
                >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-violet-600 dark:text-violet-400 font-bold">{prod.shortName}</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">{prod.startingPrice}</span>
                  </div>
                  <h3 className="text-lg font-bold font-display text-slate-900 dark:text-white group-hover:text-violet-500 transition-colors">
                    {prod.name}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">{prod.tagline}</p>
                </div>
                <div className="flex justify-end">
                  <ArrowRight className="w-4 h-4 text-violet-500 group-hover:translate-x-1 transition-transform" />
                </div>
              </a>
              );
            })}
          </div>
        </section>

        {/* Recommended Growth Services */}
        <section className="space-y-5">
          <h2 className="text-2xl font-bold font-display text-slate-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-violet-500" />
            <span>Recommended Websites &amp; Marketing</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {services.map((svc) => {
              const hasIndustryPage = PRIORITY_INDUSTRY_SOLUTION_KEYS.has(`${activeIndustry.slug}/${svc.slug}`);
              const targetHref = hasIndustryPage
                ? `/industries/${activeIndustry.slug}/${svc.slug}`
                : `/services/${svc.slug}`;
              return (
                <a
                  key={svc.slug}
                  href={targetHref}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(targetHref);
                  }}
                  className="group p-5 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 hover:border-violet-500/60 hover:shadow-[0_15px_35px_-10px_rgba(124,58,237,0.22)] dark:hover:shadow-[0_0_28px_-8px_rgba(139,92,246,0.35)] hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between gap-3"
                >
                <div className="space-y-1.5">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-violet-500 transition-colors">
                    {svc.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-zinc-400">{svc.startingPrice}</p>
                </div>
                <div className="flex justify-end">
                  <ArrowRight className="w-3.5 h-3.5 text-violet-500 group-hover:translate-x-1 transition-transform" />
                </div>
              </a>
              );
            })}
          </div>
        </section>

        {/* FAQs */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold font-display text-slate-900 dark:text-white flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-violet-500" />
            <span>Common Questions</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeIndustry.faqs.map((faq) => (
              <div
                key={faq.q}
                className="p-5 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 space-y-2"
              >
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{faq.q}</h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  // Hub Page: /industries
  return (
    <div className="min-h-screen pt-28 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
      <section className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-600 dark:text-violet-300 text-xs font-mono font-bold">
          <Building2 className="w-3.5 h-3.5" />
          <span>Industries We Serve</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black font-display tracking-tight text-slate-900 dark:text-white">
          Software &amp; Digital Growth Tailored to Your Industry
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400 leading-relaxed">
          Pick your business type below to see the exact POS, billing, CRM, website, and Google/Meta marketing setup built for your daily workflow.
        </p>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {INDUSTRIES_CATALOG.map((ind) => (
          <a
            key={ind.slug}
            href={`/industries/${ind.slug}`}
            onClick={(e) => {
              e.preventDefault();
              navigate(`/industries/${ind.slug}`);
            }}
            className="group relative overflow-hidden p-6 rounded-3xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 hover:border-violet-500/60 hover:shadow-[0_20px_45px_-12px_rgba(124,58,237,0.28)] dark:hover:shadow-[0_0_40px_-10px_rgba(139,92,246,0.35)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between gap-5"
          >
            <div className="absolute -top-10 -right-10 w-36 h-36 bg-gradient-to-bl from-violet-500/25 via-indigo-500/10 to-transparent blur-2xl pointer-events-none rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="space-y-3">
              <span className="inline-block px-2.5 py-1 rounded-full bg-violet-500/10 text-violet-600 dark:text-violet-300 text-[11px] font-mono font-bold">
                {ind.category}
              </span>
              <h2 className="text-xl font-bold font-display text-slate-900 dark:text-white group-hover:text-violet-500 transition-colors">
                {ind.name}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                {ind.tagline}
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-white/10 flex items-center justify-between">
              <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                {ind.recommendedProducts.length} Software + {ind.recommendedServices.length} Growth Tools
              </span>
              <ArrowRight className="w-4 h-4 text-violet-500 group-hover:translate-x-1 transition-transform" />
            </div>
          </a>
        ))}
      </section>
    </div>
  );
};

export default IndustriesPage;
