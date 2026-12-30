import React, { useState } from 'react';
import {
  MapPin,
  CheckCircle2,
  ArrowRight,
  Layers,
  ShieldCheck,
  PhoneCall,
  HelpCircle,
  ChevronRight,
  Building2,
  BookOpen,
} from 'lucide-react';
import { useRouter } from '../context/RouterContext';
import {
  MAIN_PRODUCTS,
  CORE_REGIONAL_PRODUCTS,
  MAIN_SERVICES,
  CORE_REGIONAL_SERVICES,
  CRM_DEMO_STEPS,
  REGIONAL_CRM_PAGES,
  regionalProductPath,
  regionalProductLabel,
  REGIONAL_LOCATIONS,
  PRIORITY_FOCUS_SLUGS,
  LOCATION_BY_SLUG,
  PRODUCT_BY_SLUG,
  SERVICE_BY_SLUG,
  MainProductInfo,
  MainServiceInfo,
  RegionalLocationInfo,
} from '../data/regionalSeoCatalog';

function CrmWorkflowPreview() {
  const [activeStep, setActiveStep] = useState(0);
  const { title, detail } = CRM_DEMO_STEPS[activeStep];

  return (
    <section className="space-y-4 rounded-3xl border border-slate-200 bg-white p-5 sm:p-8 dark:border-white/10 dark:bg-[#0c091a]" aria-labelledby="crm-workflow-heading">
      <div>
        <h2 id="crm-workflow-heading" className="text-xl font-bold text-slate-900 dark:text-white">CRM workflow example</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">Explore what happens after a new enquiry arrives.</p>
      </div>
      <div className="grid grid-cols-3 gap-2" role="group" aria-label="Workflow steps">
        {CRM_DEMO_STEPS.map((step, index) => (
          <button key={step.label} type="button" aria-pressed={activeStep === index} onClick={() => setActiveStep(index)} className={`min-h-11 rounded-lg border px-2 py-2 text-xs font-semibold sm:text-sm ${activeStep === index ? 'border-violet-600 bg-violet-600 text-white' : 'border-slate-200 text-slate-900 hover:border-violet-500 dark:border-white/15 dark:text-white'}`}>
            {step.label}
          </button>
        ))}
      </div>
      <div className="rounded-xl bg-slate-50 p-4 dark:bg-white/5" aria-live="polite">
        <h3 className="font-semibold text-slate-900 dark:text-white">{title}</h3>
        <p className="mt-1 text-sm leading-relaxed text-slate-700 dark:text-zinc-300">{detail}</p>
      </div>
    </section>
  );
}

interface RegionalLandingPageProps {
  locationSlug?: string;
  productSlug?: string;
  serviceSlug?: string;
  onOpenStrategyCall: (topic?: string) => void;
  onOpenDemoRequest: (softwareTitle?: string) => void;
}

export const RegionalLandingPage: React.FC<RegionalLandingPageProps> = ({
  locationSlug,
  productSlug,
  serviceSlug,
  onOpenStrategyCall,
  onOpenDemoRequest,
}) => {
  const { navigate } = useRouter();

  const location: RegionalLocationInfo | undefined = locationSlug
    ? LOCATION_BY_SLUG[locationSlug.toLowerCase()]
    : undefined;

  const product: MainProductInfo | undefined = productSlug
    ? PRODUCT_BY_SLUG[productSlug.toLowerCase()]
    : undefined;

  const service: MainServiceInfo | undefined = serviceSlug
    ? SERVICE_BY_SLUG[serviceSlug.toLowerCase()]
    : undefined;

  const activeItem = product || service;

  const go = (e: React.MouseEvent, path: string) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(path);
  };

  if ((locationSlug && !location) || (productSlug && !product) || (serviceSlug && !service)) {
    return (
      <div className="min-h-screen pt-32 pb-24 px-4 max-w-4xl mx-auto text-center space-y-6">
        <h1 className="text-3xl font-black font-display text-slate-900 dark:text-white">
          Explore Pyrow Software &amp; Regional Services
        </h1>
        <p className="text-sm text-slate-600 dark:text-zinc-400">
          Browse our POS, GST Billing, CRM, Cloud ERP, Website &amp; Digital Marketing guides across Puducherry, Karaikal, and Tamil Nadu.
        </p>
        <a
          href="/locations"
          onClick={(e) => go(e, '/locations')}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-violet-600 text-white text-sm font-bold"
        >
          <span>View All Locations</span>
          <ArrowRight className="w-4 h-4" />
        </a>
      </div>
    );
  }

  const isLocationOnly = Boolean(location && !activeItem);
  const isItemOnly = Boolean(activeItem && !location);
  const isCombined = Boolean(location && activeItem);
  const itemBasePath = product ? '/products' : '/services';
  const localPage = location && product
    ? REGIONAL_CRM_PAGES.find(({ path }) => path === regionalProductPath(location.slug, product.slug))
    : undefined;
  const showCrmDemo = product?.slug === 'crm-software' && (isItemOnly || Boolean(localPage));

  const regionLabel = (location?.region || '').replace(/\s+UT$/i, '').trim();
  const regionSuffix =
    location && regionLabel && regionLabel !== 'Global' && !location.name.toLowerCase().includes(regionLabel.toLowerCase())
      ? `, ${regionLabel}`
      : '';

  const pageTitle = localPage?.heading ?? (isCombined
    ? `${activeItem!.name} in ${location!.name}${regionSuffix}`
    : isLocationOnly
      ? `Software & Digital Services in ${location!.name}${regionSuffix}`
      : activeItem!.name);

  const pageSubtitle = localPage?.description ?? (isCombined
    ? `${activeItem!.tagline}. Complete setup, training, and local support across ${location!.name}${regionSuffix} (${location!.nearbyAreas.slice(0, 4).join(', ')}).`
    : isLocationOnly
      ? `${location!.localContext} Choose any software product or service below to read the complete step-by-step guide.`
      : `${activeItem!.tagline} — ${activeItem!.summary}`);

  const localizedFaqs = activeItem
    ? [
        ...activeItem.faqs,
        ...(location
          ? [
              {
                q: `Do you provide ${activeItem.name} onboarding and support in ${location.name}?`,
                a: `Yes. Pyrow provides complete setup, data import, staff training, and phone/WhatsApp support across ${location.nearbyAreas.slice(0, 4).join(', ')} in ${location.name}${regionSuffix}.`,
              },
            ]
          : []),
      ]
    : [];

  const siblingLocations = REGIONAL_LOCATIONS.filter(
    (l) => l.slug !== location?.slug && (!location || l.region === location.region || l.highlight)
  ).slice(0, 12);

  const locationProducts =
    location && PRIORITY_FOCUS_SLUGS.has(location.slug)
      ? MAIN_PRODUCTS
      : CORE_REGIONAL_PRODUCTS;
  const otherProducts = MAIN_PRODUCTS.filter((item) => !locationProducts.includes(item));
  const locationServicePath = (slug: string) => location?.priority === 'P2'
    ? `/services/${slug}`
    : `/locations/${location!.slug}/${slug}`;

  return (
    <div className="min-h-screen pt-28 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-zinc-400 flex-wrap">
        <a href="/" onClick={(e) => go(e, '/')} className="hover:text-violet-500">
          Home
        </a>
        <ChevronRight className="w-3.5 h-3.5" />
        {isItemOnly ? (
          <>
            <a href={itemBasePath} onClick={(e) => go(e, itemBasePath)} className="hover:text-violet-500">
              {product ? 'Products' : 'Services'}
            </a>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-slate-900 dark:text-white font-bold">{activeItem!.name}</span>
          </>
        ) : (
          <>
            <a href="/locations" onClick={(e) => go(e, '/locations')} className="hover:text-violet-500">
              Locations
            </a>
            <ChevronRight className="w-3.5 h-3.5" />
            {isLocationOnly ? (
              <span className="text-slate-900 dark:text-white font-bold">{location!.name}</span>
            ) : (
              <>
                <a
                  href={`/locations/${location!.slug}`}
                  onClick={(e) => go(e, `/locations/${location!.slug}`)}
                  className="hover:text-violet-500"
                >
                  {location!.name}
                </a>
                <ChevronRight className="w-3.5 h-3.5" />
                <span className="text-slate-900 dark:text-white font-bold">{activeItem!.name}</span>
              </>
            )}
          </>
        )}
      </nav>

      {/* Hero Header */}
      <section className="p-6 sm:p-10 rounded-3xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 shadow-xl space-y-6">
        <div className="flex flex-wrap items-center gap-2">
          {location && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/25 text-violet-600 dark:text-violet-300 text-xs font-bold">
              <MapPin className="w-3.5 h-3.5" />
              <span>{location.name} • {location.region}</span>
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Easy Setup &amp; Local Support</span>
          </span>
        </div>

        <div className="space-y-3 max-w-4xl">
          <h1 className="text-3xl sm:text-5xl font-black font-display tracking-tight text-slate-900 dark:text-white leading-[1.12]">
            {pageTitle}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-300 leading-relaxed">
            {pageSubtitle}
          </p>
          {showCrmDemo && (
            <p className="text-lg font-bold text-slate-900 dark:text-white">
              From {product?.startingPrice}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={() =>
              onOpenDemoRequest(
                location && activeItem
                  ? `${activeItem.name} (${location.name})`
                  : activeItem?.name || location?.name
              )
            }
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-bold shadow-lg shadow-violet-600/25 hover:brightness-110 transition-all cursor-pointer flex items-center gap-2"
          >
            <span>{showCrmDemo ? 'Book a CRM demo' : 'Book Free Live Demo'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          {showCrmDemo ? (
            <a href="/contact?interest=crm" className="min-h-11 rounded-xl bg-slate-100 px-6 py-3 text-sm font-bold text-slate-800 hover:bg-slate-200 dark:bg-white/5 dark:text-white dark:hover:bg-white/10">
              Ask about CRM setup
            </a>
          ) : <button
            type="button"
            onClick={() => onOpenStrategyCall(pageTitle)}
            className="px-6 py-3 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-800 dark:text-white text-sm font-bold hover:border-violet-500/40 transition-all cursor-pointer flex items-center gap-2"
          >
            <PhoneCall className="w-4 h-4 text-violet-500" />
            <span>Talk to Us &amp; Get Pricing</span>
          </button>}
        </div>
      </section>

      {showCrmDemo && <CrmWorkflowPreview />}

      {isLocationOnly ? (
        <div className="space-y-10">
          {location!.overviewSections?.map(({ heading, body }) => (
            <section key={heading} className="space-y-2 rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#0c091a]">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">{heading}</h2>
              <p className="text-sm text-slate-700 dark:text-zinc-300">{body}</p>
            </section>
          ))}
          {/* Main Products in Location */}
          <section className="space-y-5">
            <h2 className="text-2xl font-bold font-display text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-violet-500" />
              <span>Main Software Products in {location!.name}</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {locationProducts.map((prod) => (
                <div
                  key={prod.slug}
                  className="group relative overflow-hidden cursor-pointer p-6 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 hover:border-violet-500/60 hover:shadow-[0_20px_45px_-12px_rgba(124,58,237,0.28)] dark:hover:shadow-[0_0_35px_-10px_rgba(139,92,246,0.35)] hover:-translate-y-1 transition-all duration-300 space-y-4 flex flex-col justify-between"
                >
                  <div className="absolute -top-10 -right-10 w-36 h-36 bg-gradient-to-bl from-violet-500/25 via-indigo-500/10 to-transparent blur-2xl pointer-events-none rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-violet-600 dark:text-violet-400">
                        {prod.shortName}
                      </span>
                      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        {prod.startingPrice}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold font-display text-slate-900 dark:text-white">
                      <a
                        href={regionalProductPath(location!.slug, prod.slug)}
                        onClick={(e) => go(e, regionalProductPath(location!.slug, prod.slug))}
                        className="after:absolute after:inset-0"
                      >
                        {regionalProductLabel(location!, prod)}
                      </a>
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                      {prod.summary}
                    </p>
                    <ul className="space-y-1.5 pt-1">
                      {prod.features.slice(0, 4).map((f) => (
                        <li key={f} className="flex items-start gap-2 text-xs text-slate-700 dark:text-zinc-300">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-white/10 flex items-center justify-end">
                    <button
                      type="button"
                      onClick={() => onOpenDemoRequest(`${prod.name} (${location!.name})`)}
                      className="relative z-10 px-3 py-1.5 rounded-lg bg-violet-600 text-white text-xs font-bold cursor-pointer"
                    >
                      Demo
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {otherProducts.length > 0 && (
            <section className="space-y-3" aria-labelledby="other-pyrow-products">
              <h2 id="other-pyrow-products" className="text-xl font-bold text-slate-900 dark:text-white">More Pyrow products</h2>
              <ul className="flex flex-wrap gap-2">
                {otherProducts.map((item) => (
                  <li key={item.slug}>
                    <a href={`/products/${item.slug}`} onClick={(event) => go(event, `/products/${item.slug}`)} className="inline-flex min-h-11 items-center rounded-lg border border-slate-200 px-3 text-sm font-semibold text-violet-700 hover:border-violet-500 dark:border-white/10 dark:text-violet-300">
                      {item.name}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Core Local Services in Location */}
          <section className="space-y-5">
            <h2 className="text-2xl font-bold font-display text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-violet-500" />
              <span>Websites, Apps &amp; Marketing Services in {location!.name}</span>
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {CORE_REGIONAL_SERVICES.map((svc) => (
                <a
                  key={svc.slug}
                  href={locationServicePath(svc.slug)}
                  onClick={(e) => go(e, locationServicePath(svc.slug))}
                  className="group p-5 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 hover:border-violet-500/40 space-y-2.5 transition-all"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-violet-600 dark:text-violet-400">{svc.shortName}</span>
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400">{svc.startingPrice}</span>
                  </div>
                  <h3 className="text-base font-bold font-display text-slate-900 dark:text-white group-hover:text-violet-500 transition-colors">
                    {svc.name}{location!.priority === 'P2' ? '' : ` in ${location!.name}`}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                    {svc.tagline}
                  </p>
                  <div className="pt-1 flex items-center gap-1 text-xs font-bold text-violet-600 dark:text-violet-400">
                    <span>Read Guide</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </a>
              ))}
            </div>
          </section>
        </div>
      ) : (
        /* BLOG-STYLE COMPLETE GUIDE VIEW */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Main Editorial Article Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Article Sections */}
            <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 space-y-8">
              <div className="space-y-3 border-b border-slate-100 dark:border-white/10 pb-6">
                <div className="inline-flex items-center gap-2 text-xs font-bold text-violet-600 dark:text-violet-400">
                  <BookOpen className="w-4 h-4" />
                  <span>{localPage ? 'Pyrow CRM' : 'Overview & Business Guide'}</span>
                </div>
                <p className="text-sm sm:text-base text-slate-700 dark:text-zinc-200 leading-relaxed">
                  {activeItem!.summary}
                </p>
              </div>

              {localPage?.sections.map((section) => (
                <section key={section.heading} className="space-y-3">
                  <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-900 dark:text-white">
                    {section.heading}
                  </h2>
                  <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-300 leading-relaxed">
                    {section.body}
                  </p>
                </section>
              ))}

              {activeItem!.guideSections.map((sec, idx) => (
                <section key={idx} className="space-y-3">
                  <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-900 dark:text-white">
                    {sec.heading}
                  </h2>
                  <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-300 leading-relaxed">
                    {sec.body}
                  </p>
                  {sec.highlights && sec.highlights.length > 0 && (
                    <ul className="space-y-2 pt-2">
                      {sec.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-2.5 text-sm text-slate-800 dark:text-zinc-200">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              ))}
            </div>

            {/* Step-by-Step How It Works */}
            <section className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 space-y-5">
              <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-900 dark:text-white">
                How It Works — Step by Step
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {activeItem!.howItWorks.map((step) => (
                  <div
                    key={step.step}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10 space-y-1.5"
                  >
                    <div className="text-xs font-bold text-violet-600 dark:text-violet-400">{step.step}</div>
                    <h3 className="text-base font-bold font-display text-slate-900 dark:text-white">{step.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">{step.detail}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Full Feature Checklist */}
            <section className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 space-y-4">
              <h2 className="text-xl font-bold font-display text-slate-900 dark:text-white">
                What You Get Included{location ? ` in ${location.name}` : ''}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeItem!.features.map((feat) => (
                  <div
                    key={feat}
                    className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10 flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-zinc-200"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Sticky Sidebar Summary Card */}
          <aside className="space-y-5 lg:sticky lg:top-28">
            <div className="p-6 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 space-y-4 shadow-sm">
              <div className="text-xs font-bold text-violet-600 dark:text-violet-400 uppercase">
                Quick Summary
              </div>
              <div>
                <div className="text-xs text-slate-500 dark:text-zinc-400">Starting Price</div>
                <div className="text-2xl font-black font-display text-emerald-600 dark:text-emerald-400">
                  {activeItem!.startingPrice}
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-white/10">
                <div className="text-xs font-bold text-slate-800 dark:text-white">Best Suited For:</div>
                <ul className="space-y-2">
                  {(location ? location.keyIndustries : activeItem!.idealFor).map((item) => (
                    <li key={item} className="flex items-center gap-2 text-xs text-slate-700 dark:text-zinc-300">
                      <Building2 className="w-3.5 h-3.5 text-violet-500 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onOpenDemoRequest(location ? `${activeItem!.name} (${location.name})` : activeItem!.name)}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-xs font-bold shadow-md hover:brightness-110 transition-all cursor-pointer"
              >
                Book Free Live Demo
              </button>
              <a
                href="/pricing"
                onClick={(e) => go(e, '/pricing')}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-zinc-200 text-xs font-semibold flex items-center justify-center gap-1.5 hover:text-violet-500"
              >
                <span>Compare All Pricing Plans</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </aside>
        </div>
      )}

      {/* Local Coverage & Nearby Towns */}
      {location && (
        <section className="p-6 rounded-2xl bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/10 space-y-3">
          <h2 className="text-lg font-bold font-display text-slate-900 dark:text-white">
            Service Coverage Across {location.name} &amp; Nearby Towns
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400">
            Setup, data import, and staff training are available in these areas.
          </p>
          <div className="flex flex-wrap gap-2">
            {location.nearbyAreas.map((area) => (
              <span
                key={area}
                className="px-3 py-1 rounded-full bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs text-slate-700 dark:text-zinc-300"
              >
                {area}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Other Products & Services in Same Location */}
      {isCombined && (
        <section className="space-y-3">
          <h2 className="text-lg font-bold font-display text-slate-900 dark:text-white">
            More Guides for {location!.name} Businesses
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {[...locationProducts, ...(location?.priority === 'P2' ? [] : CORE_REGIONAL_SERVICES)]
              .filter((item) => item.slug !== activeItem!.slug)
              .map((other) => (
                <a
                  key={other.slug}
                  href={regionalProductPath(location!.slug, other.slug)}
                  onClick={(e) => go(e, regionalProductPath(location!.slug, other.slug))}
                  className="px-4 py-2 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:border-violet-500 text-xs font-bold text-slate-800 dark:text-zinc-200"
                >
                  {regionalProductLabel(location!, other)}
                </a>
              ))}
          </div>
        </section>
      )}

      {/* FAQs */}
      {activeItem && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold font-display text-slate-900 dark:text-white flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-violet-500" />
            <span>Common Questions</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {localizedFaqs.map((faq) => (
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
      )}

      {/* Regional Cross-Links */}
      <section className="space-y-3 pt-4 border-t border-slate-200 dark:border-white/10">
        <h2 className="text-base font-bold font-display text-slate-900 dark:text-white">
          Explore Puducherry, Karaikal &amp; Tamil Nadu Locations
        </h2>
        <div className="flex flex-wrap gap-2">
          {siblingLocations.map((loc) => {
            const hasLocalGuide = product
              ? CORE_REGIONAL_PRODUCTS.includes(product) || PRIORITY_FOCUS_SLUGS.has(loc.slug)
              : Boolean(service && loc.priority !== 'P2' && CORE_REGIONAL_SERVICES.includes(service));
            const targetUrl = hasLocalGuide && activeItem
              ? regionalProductPath(loc.slug, activeItem.slug)
              : `/locations/${loc.slug}`;
            if (targetUrl === localPage?.path) return null;
            return (
              <a
                key={loc.slug}
                href={targetUrl}
                onClick={(e) => go(e, targetUrl)}
                className="px-3 py-1.5 rounded-lg bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:border-violet-500 text-xs text-slate-700 dark:text-zinc-300"
              >
                {hasLocalGuide && activeItem ? regionalProductLabel(loc, activeItem) : loc.name}
              </a>
            );
          })}
          <a
            href="/locations"
            onClick={(e) => go(e, '/locations')}
            className="px-3 py-1.5 rounded-lg bg-violet-500/10 border border-violet-500/30 text-xs font-bold text-violet-600 dark:text-violet-300"
          >
            All 40+ Locations →
          </a>
        </div>
      </section>
    </div>
  );
};
