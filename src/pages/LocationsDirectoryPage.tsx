import React, { useMemo, useState } from 'react';
import { MapPin, Search, ArrowRight, Layers, CheckCircle2, Globe2, Building2 } from 'lucide-react';
import { useRouter } from '../context/RouterContext';
import { MAIN_PRODUCTS, MAIN_SERVICES, REGIONAL_LOCATIONS, PRIORITY_FOCUS_SLUGS, regionalProductPath } from '../data/regionalSeoCatalog';

interface LocationsDirectoryPageProps {
  onOpenStrategyCall: (topic?: string) => void;
  onOpenDemoRequest: (softwareTitle?: string) => void;
}

export const LocationsDirectoryPage: React.FC<LocationsDirectoryPageProps> = ({
  onOpenStrategyCall,
  onOpenDemoRequest,
}) => {
  const { navigate } = useRouter();
  const [regionFilter, setRegionFilter] = useState<'all' | 'Puducherry UT' | 'Tamil Nadu' | 'India' | 'Global'>('all');
  const [query, setQuery] = useState('');

  const go = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    navigate(path);
  };

  const filteredLocations = useMemo(() => {
    const q = query.trim().toLowerCase();
    return REGIONAL_LOCATIONS.filter((loc) => {
      if (regionFilter !== 'all' && loc.region !== regionFilter) return false;
      if (!q) return true;
      return (
        loc.name.toLowerCase().includes(q) ||
        loc.slug.toLowerCase().includes(q) ||
        loc.nearbyAreas.some((a) => a.toLowerCase().includes(q)) ||
        loc.keyIndustries.some((i) => i.toLowerCase().includes(q))
      );
    });
  }, [regionFilter, query]);

  const prioritySpotlight = useMemo(
    () =>
      REGIONAL_LOCATIONS.filter((l) => PRIORITY_FOCUS_SLUGS.has(l.slug) && l.slug !== 'puducherry-ut'),
    []
  );

  const globalCountries = useMemo(
    () => REGIONAL_LOCATIONS.filter((l) => l.region === 'Global'),
    []
  );

  const indiaStates = useMemo(
    () => REGIONAL_LOCATIONS.filter((l) => l.region === 'India' && l.kind === 'state'),
    []
  );

  const indiaCities = useMemo(
    () => REGIONAL_LOCATIONS.filter((l) => l.region === 'India' && l.kind === 'city'),
    []
  );

  return (
    <div className="min-h-screen pt-28 pb-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-14">
      {/* Hero */}
      <section className="text-center max-w-4xl mx-auto space-y-5">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/25 text-violet-600 dark:text-violet-300 text-xs font-mono font-bold uppercase tracking-wider">
          <Globe2 className="w-3.5 h-3.5" />
          <span>Puducherry, Tamil Nadu &amp; Global Countries</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-black font-display tracking-tight text-slate-900 dark:text-white leading-[1.1]">
          Enterprise POS, GST Billing, CRM &amp; ERP Across{' '}
          <span className="bg-gradient-to-r from-violet-600 via-purple-500 to-indigo-500 bg-clip-text text-transparent">
            India &amp; Global Markets
          </span>
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed">
          Explore dedicated regional software pages built for retail counters, supermarkets, restaurants, distributors, clinics, and manufacturing units with direct local implementation.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => onOpenDemoRequest('Pyrow POS & Cloud ERP')}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-sm font-bold shadow-lg shadow-violet-600/25 hover:brightness-110 transition-all cursor-pointer"
          >
            Book Live Product Demo
          </button>
          <button
            type="button"
            onClick={() => onOpenStrategyCall('Regional Software Deployment')}
            className="px-6 py-3 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-800 dark:text-white text-sm font-bold hover:border-violet-500/40 transition-all cursor-pointer"
          >
            Schedule Consultation
          </button>
        </div>
      </section>

      {/* Main Products Strip */}
      <section className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-900 dark:text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-violet-500" />
            <span>Core Main Products</span>
          </h2>
          <span className="text-xs font-mono text-slate-500 dark:text-zinc-400">
            Deployed across Puducherry, Karaikal &amp; Tamil Nadu
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {MAIN_PRODUCTS.map((prod) => (
            <a
              key={prod.slug}
              href={`/products/${prod.slug}`}
              onClick={(e) => go(e, `/products/${prod.slug}`)}
              className="group relative overflow-hidden p-5 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 hover:border-violet-500/60 hover:shadow-[0_20px_45px_-12px_rgba(124,58,237,0.28)] dark:hover:shadow-[0_0_35px_-10px_rgba(139,92,246,0.35)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between gap-4 shadow-sm"
            >
              <div className="absolute -top-10 -right-10 w-36 h-36 bg-gradient-to-bl from-violet-500/25 via-indigo-500/10 to-transparent blur-2xl pointer-events-none rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono font-bold text-violet-600 dark:text-violet-400 uppercase">
                    {prod.shortName}
                  </span>
                  <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
                    {prod.startingPrice}
                  </span>
                </div>
                <h3 className="text-lg font-bold font-display text-slate-900 dark:text-white group-hover:text-violet-500 transition-colors">
                  {prod.name}
                </h3>
                <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                  {prod.tagline}
                </p>
              </div>
              <div className="flex items-center justify-end">
                <ArrowRight className="w-4 h-4 text-violet-500 group-hover:translate-x-1 transition-transform" />
              </div>
            </a>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-4">
          {MAIN_SERVICES.map((svc) => (
            <a
              key={svc.slug}
              href={`/services/${svc.slug}`}
              onClick={(e) => go(e, `/services/${svc.slug}`)}
              className="group p-4 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 hover:border-violet-500/60 hover:shadow-[0_15px_35px_-10px_rgba(124,58,237,0.22)] dark:hover:shadow-[0_0_28px_-8px_rgba(139,92,246,0.3)] hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-between gap-3 shadow-sm"
            >
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-violet-500 transition-colors">
                  {svc.name}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-zinc-400">
                  {svc.shortName} • {svc.startingPrice}
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-violet-500 shrink-0 group-hover:translate-x-1 transition-transform" />
            </a>
          ))}
        </div>
      </section>

      {/* Priority Spotlight: Puducherry, Karaikal & Key TN Hubs */}
      <section className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-900 dark:text-white flex items-center gap-2">
          <MapPin className="w-5 h-5 text-violet-500" />
          <span>Priority Launch Hubs (Puducherry, Karaikal &amp; Major Cities)</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {prioritySpotlight.map((loc) => (
            <div
              key={loc.slug}
              className="p-5 rounded-2xl bg-gradient-to-br from-violet-500/[0.06] to-indigo-500/[0.03] border border-violet-500/25 space-y-3"
            >
              <div className="flex items-center justify-between">
                <a
                  href={`/locations/${loc.slug}`}
                  onClick={(e) => go(e, `/locations/${loc.slug}`)}
                  className="text-lg font-bold font-display text-slate-900 dark:text-white hover:text-violet-500 transition-colors"
                >
                  {loc.name}
                </a>
                <span className="px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-600 dark:text-violet-300 text-[10px] font-mono font-bold">
                  {loc.region}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                {loc.localContext}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {MAIN_PRODUCTS.map((prod) => (
                  <a
                    key={prod.slug}
                    href={regionalProductPath(loc.slug, prod.slug)}
                    onClick={(e) => go(e, regionalProductPath(loc.slug, prod.slug))}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:border-violet-500 text-[11px] font-mono font-semibold text-slate-700 dark:text-zinc-200 transition-colors"
                  >
                    {prod.name}
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Top Indian States & Metro Cities */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-900 dark:text-white flex items-center gap-2">
            <Building2 className="w-5 h-5 text-violet-500" />
            <span>Major Indian States &amp; Metro Cities ({indiaStates.length + indiaCities.length})</span>
          </h2>
          <span className="text-xs font-mono text-slate-500 dark:text-zinc-400">
            Pan-India POS, GST Billing, ERP, Websites &amp; Digital Growth
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {indiaStates.map((st) => (
            <a
              key={st.slug}
              href={`/locations/${st.slug}`}
              onClick={(e) => go(e, `/locations/${st.slug}`)}
              className="px-3 py-1.5 rounded-xl bg-violet-500/10 border border-violet-500/25 text-xs font-mono font-bold text-violet-700 dark:text-violet-300 hover:bg-violet-500/20 hover:border-violet-500/50 transition-colors"
            >
              {st.name}
            </a>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {indiaCities.map((city) => (
            <a
              key={city.slug}
              href={`/locations/${city.slug}`}
              onClick={(e) => go(e, `/locations/${city.slug}`)}
              className="px-3 py-1.5 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-mono font-semibold text-slate-700 dark:text-zinc-200 hover:border-violet-500/50 hover:text-violet-600 dark:hover:text-violet-300 transition-colors"
            >
              {city.name}
            </a>
          ))}
        </div>
      </section>

      {/* Global Countries We Serve */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-900 dark:text-white flex items-center gap-2">
            <Globe2 className="w-5 h-5 text-emerald-500" />
            <span>Global Countries We Serve ({globalCountries.length})</span>
          </h2>
          <span className="text-xs font-mono text-slate-500 dark:text-zinc-400">
            Dedicated remote engineering, POS/ERP &amp; growth marketing
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {globalCountries.map((country) => (
            <a
              key={country.slug}
              href={`/locations/${country.slug}`}
              onClick={(e) => go(e, `/locations/${country.slug}`)}
              className="group p-5 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 hover:border-emerald-500/60 hover:shadow-[0_18px_40px_-12px_rgba(16,185,129,0.22)] dark:hover:shadow-[0_0_32px_-10px_rgba(16,185,129,0.3)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold font-display text-slate-900 dark:text-white group-hover:text-emerald-500 transition-colors">
                    {country.name}
                  </h3>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-mono font-bold">
                    GLOBAL
                  </span>
                </div>
                <p className="text-[11px] font-mono text-violet-600 dark:text-violet-400">
                  {country.nearbyAreas.slice(0, 3).join(' • ')}
                </p>
                <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                  {country.localContext}
                </p>
              </div>
              <div className="pt-2 border-t border-slate-100 dark:border-white/10 flex items-center justify-between text-xs font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                <span>View Solutions</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Full Searchable Directory */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold font-display text-slate-900 dark:text-white flex items-center gap-2">
              <Building2 className="w-5 h-5 text-violet-500" />
              <span>All Regional Locations ({filteredLocations.length})</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Select any district or city to view localized POS, Billing, CRM, and ERP solutions.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search city, district, area..."
                className="pl-8 pr-3 py-2 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs focus:outline-none focus:border-violet-500 w-56"
              />
            </div>

            {(['all', 'Puducherry UT', 'Tamil Nadu', 'India', 'Global'] as const).map((rf) => (
              <button
                key={rf}
                type="button"
                onClick={() => setRegionFilter(rf)}
                className={`px-3 py-2 rounded-xl text-xs font-mono font-bold cursor-pointer border transition-colors ${regionFilter === rf
                  ? 'bg-violet-600 text-white border-violet-500'
                  : 'bg-white dark:bg-white/5 text-slate-600 dark:text-zinc-300 border-slate-200 dark:border-white/10 hover:border-violet-500/40'
                  }`}
              >
                {rf === 'all' ? 'All Regions' : rf}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredLocations.map((loc) => (
            <div
              key={loc.slug}
              className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0c091a] border border-slate-200 dark:border-white/10 hover:border-violet-500/35 transition-all space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <a
                    href={`/locations/${loc.slug}`}
                    onClick={(e) => go(e, `/locations/${loc.slug}`)}
                    className="text-base font-bold font-display text-slate-900 dark:text-white hover:text-violet-500 transition-colors"
                  >
                    {loc.name}
                  </a>
                  <div className="text-[11px] font-mono text-slate-500 dark:text-zinc-400">
                    {loc.region} • {loc.nearbyAreas.slice(0, 3).join(', ')}
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/5 text-[10px] font-mono font-bold text-slate-600 dark:text-zinc-300">
                  {loc.priority}
                </span>
              </div>

              <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                {loc.localContext}
              </p>

              <div className="flex flex-wrap gap-1.5">
                {loc.keyIndustries.slice(0, 3).map((ind) => (
                  <span
                    key={ind}
                    className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-medium"
                  >
                    <CheckCircle2 className="w-2.5 h-2.5" />
                    <span>{ind}</span>
                  </span>
                ))}
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-white/10 flex flex-wrap gap-1.5">
                {MAIN_PRODUCTS.map((prod) => (
                  <a
                    key={prod.slug}
                    href={regionalProductPath(loc.slug, prod.slug)}
                    onClick={(e) => go(e, regionalProductPath(loc.slug, prod.slug))}
                    className="px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-white/[0.04] hover:bg-violet-500/15 text-[11px] font-mono font-semibold text-slate-700 dark:text-zinc-200 hover:text-violet-600 dark:hover:text-violet-300 transition-colors"
                  >
                    {prod.name}
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
