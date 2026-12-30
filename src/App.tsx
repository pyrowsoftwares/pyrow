import React, { Suspense, lazy, useState, useEffect } from 'react';
import { RouterProvider, useRouter } from './context/RouterContext';
import { Navigation } from './components/Navigation';
import { Hero } from './components/Hero';
import { Footer } from './components/Footer';

// Below-the-fold Home Page Sections (Lazy-loaded so Hero & Navigation render immediately)
const HomeInteractiveShowcase = lazy(() => import('./components/home/HomeInteractiveShowcase').then((m) => ({ default: m.HomeInteractiveShowcase })));
const HomeServicesSection = lazy(() => import('./components/home/HomeServicesSection').then((m) => ({ default: m.HomeServicesSection })));
const HomeConnectedSolutions = lazy(() => import('./components/home/HomeConnectedSolutions').then((m) => ({ default: m.HomeConnectedSolutions })));
const CaseStudies = lazy(() => import('./components/CaseStudies').then((m) => ({ default: m.CaseStudies })));
const EssentialMolecules = lazy(() => import('./components/ui/EssentialMolecules').then((m) => ({ default: m.EssentialMolecules })));
const HomeImpactMarquee = lazy(() => import('./components/home/HomeImpactMarquee').then((m) => ({ default: m.HomeImpactMarquee })));
const HomeHowWeWork = lazy(() => import('./components/home/HomeHowWeWork').then((m) => ({ default: m.HomeHowWeWork })));
const HomeIndustries = lazy(() => import('./components/home/HomeIndustries').then((m) => ({ default: m.HomeIndustries })));
const TechRadar = lazy(() => import('./components/TechRadar').then((m) => ({ default: m.TechRadar })));
const ProjectEstimator = lazy(() => import('./components/ProjectEstimator').then((m) => ({ default: m.ProjectEstimator })));
const FaqSection = lazy(() => import('./components/FaqSection').then((m) => ({ default: m.FaqSection })));
const HomeCtaBanner = lazy(() => import('./components/home/HomeCtaBanner').then((m) => ({ default: m.HomeCtaBanner })));

// Interior Sub-Pages (Lazy-loaded for fast initial landing page Core Web Vitals)
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const FounderPage = lazy(() => import('./pages/FounderPage').then((m) => ({ default: m.FounderPage })));
const PhilosophyPage = lazy(() => import('./pages/PhilosophyPage').then((m) => ({ default: m.PhilosophyPage })));
const TeamPage = lazy(() => import('./pages/TeamPage').then((m) => ({ default: m.TeamPage })));
const WhyWeExistPage = lazy(() => import('./pages/WhyWeExistPage').then((m) => ({ default: m.WhyWeExistPage })));
const ProductsPage = lazy(() => import('./pages/ProductsPage').then((m) => ({ default: m.ProductsPage })));
const SolutionsPage = lazy(() => import('./pages/SolutionsPage').then((m) => ({ default: m.SolutionsPage })));
const CaseStudiesPage = lazy(() => import('./pages/CaseStudiesPage').then((m) => ({ default: m.CaseStudiesPage })));
const PortfolioPage = lazy(() => import('./pages/PortfolioPage').then((m) => ({ default: m.PortfolioPage })));
const BlogsPage = lazy(() => import('./pages/BlogsPage').then((m) => ({ default: m.BlogsPage })));
const ContactPage = lazy(() => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })));
const CareersPage = lazy(() => import('./pages/CareersPage').then((m) => ({ default: m.CareersPage })));
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage').then((m) => ({ default: m.PrivacyPolicyPage })));
const TermsPage = lazy(() => import('./pages/TermsPage').then((m) => ({ default: m.TermsPage })));
const AdminPage = lazy(() => import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })));
const HrPage = lazy(() => import('./pages/HrPage').then((m) => ({ default: m.HrPage })));
const ServicesPage = lazy(() => import('./pages/ServicesPage').then((m) => ({ default: m.ServicesPage })));
const LocationsDirectoryPage = lazy(() => import('./pages/LocationsDirectoryPage').then((m) => ({ default: m.LocationsDirectoryPage })));
const RegionalLandingPage = lazy(() => import('./pages/RegionalLandingPage').then((m) => ({ default: m.RegionalLandingPage })));
const PricingPage = lazy(() => import('./pages/PricingPage').then((m) => ({ default: m.PricingPage })));
const IndustriesPage = lazy(() => import('./pages/IndustriesPage').then((m) => ({ default: m.IndustriesPage })));
const ResourceHubsPage = lazy(() => import('./pages/ResourceHubsPage').then((m) => ({ default: m.ResourceHubsPage })));
import { PRODUCT_BY_SLUG, SERVICE_BY_SLUG } from './data/regionalSeoCatalog';

// Interactive UI and Modals (Lazy-loaded on demand)
const StrategyCallModal = lazy(() => import('./components/Modals/StrategyCallModal').then((m) => ({ default: m.StrategyCallModal })));
const DemoRequestModal = lazy(() => import('./components/Modals/DemoRequestModal').then((m) => ({ default: m.DemoRequestModal })));
const CommandPalette = lazy(() => import('./components/ui/CommandPalette').then((m) => ({ default: m.CommandPalette })));
import { QuantumSnapSection } from './components/ui/QuantumSnapSection';
import { KineticCursorGlow } from './components/ui/KineticCursorGlow';
import { CustomCursor } from './components/ui/CustomCursor';
import { AnimatedGlobalBackground } from './components/ui/AnimatedGlobalBackground';
import { TooltipProvider } from './components/ui/tooltip';
import { FloatingWhatsAppCta } from './components/common/FloatingWhatsAppCta';
import { ArrowUp, PhoneCall } from 'lucide-react';
import { soundFX } from './components/ui/sound-effects';
import { recordPageView } from './lib/supabase';
import { isPrivatePath, resolvePageSEO } from './lib/seo';
import { trackMarketingEvent } from './lib/marketingAnalytics';

function AppContent() {
  const { currentPath } = useRouter();
  const privateRoute = isPrivatePath(currentPath);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('pyrow-theme') || sessionStorage.getItem('pyrow-theme');
      if (saved === 'light') {
        return 'light';
      }
      return 'dark'; // Default as Dark theme
    }
    return 'dark';
  });

  const [strategyCallModalOpen, setStrategyCallModalOpen] = useState(false);
  const [selectedStrategyTopic, setSelectedStrategyTopic] = useState<string | undefined>();
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [demoSoftwareName, setDemoSoftwareName] = useState('Enterprise ERP Software');
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Track page views in Supabase Analytics
  useEffect(() => {
    if (privateRoute) return;
    const seo = resolvePageSEO(currentPath);
    if (seo) recordPageView(new URL(seo.canonical).pathname);
  }, [currentPath, privateRoute]);

  // Sync theme to document element
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    localStorage.setItem('pyrow-theme', newTheme);
    sessionStorage.setItem('pyrow-theme', newTheme);
    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  // Scroll top visibility & keyboard shortcuts
  useEffect(() => {
    let lastShow = false;
    const handleScroll = () => {
      const show = window.scrollY > 400;
      if (show !== lastShow) {
        lastShow = show;
        setShowScrollTop(show);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    // Keyboard shortcut (⌘K or Ctrl+K)
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleOpenStrategyCall = (topic?: string) => {
    soundFX.playClick();
    setSelectedStrategyTopic(topic);
    setStrategyCallModalOpen(true);
  };

  const handleOpenDemoRequest = (softwareTitle?: string) => {
    soundFX.playClick();
    if (softwareTitle) setDemoSoftwareName(softwareTitle);
    setDemoModalOpen(true);
  };

  const scrollToTop = () => {
    soundFX.playClick();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Router View Resolver
  const renderCurrentRoute = () => {
    // Normalize path (strip trailing slashes if present)
    const normalized = currentPath.length > 1 && currentPath.endsWith('/')
      ? currentPath.slice(0, -1)
      : currentPath;

    // Route any /admin or /admin/* to AdminPage
    if (privateRoute && normalized.startsWith('/admin')) {
      return <AdminPage />;
    }

    // Route any /hr or /hr/* to HrPage
    if (privateRoute && normalized.startsWith('/hr')) {
      return <HrPage />;
    }

    if (!resolvePageSEO(normalized)) {
      return (
        <section className="mx-auto max-w-4xl px-4 pt-32 pb-24 text-center space-y-4">
          <h1 className="text-3xl font-bold">Page not found</h1>
          <p><a href="/" className="underline">Return to Pyrow</a> or <a href="/locations" className="underline">browse locations</a>.</p>
        </section>
      );
    }

    if (normalized === '/pricing') {
      return (
        <PricingPage
          onOpenStrategyCall={(topic) => handleOpenStrategyCall(topic)}
          onOpenDemoRequest={handleOpenDemoRequest}
        />
      );
    }

    if (normalized === '/locations') {
      return (
        <LocationsDirectoryPage
          onOpenStrategyCall={(topic) => handleOpenStrategyCall(topic)}
          onOpenDemoRequest={handleOpenDemoRequest}
        />
      );
    }

    if (normalized.startsWith('/locations/')) {
      const parts = normalized.slice('/locations/'.length).split('/').filter(Boolean);
      const itemSlug = parts[1];
      const isProduct = Boolean(itemSlug && PRODUCT_BY_SLUG[itemSlug]);
      const isService = Boolean(itemSlug && SERVICE_BY_SLUG[itemSlug]);
      return (
        <RegionalLandingPage
          locationSlug={parts[0]}
          productSlug={isProduct ? itemSlug : isService ? undefined : itemSlug}
          serviceSlug={isService ? itemSlug : undefined}
          onOpenStrategyCall={(topic) => handleOpenStrategyCall(topic)}
          onOpenDemoRequest={handleOpenDemoRequest}
        />
      );
    }

    if (normalized.startsWith('/products/')) {
      const prodSlug = normalized.slice('/products/'.length).split('/')[0];
      return (
        <RegionalLandingPage
          productSlug={prodSlug}
          onOpenStrategyCall={(topic) => handleOpenStrategyCall(topic)}
          onOpenDemoRequest={handleOpenDemoRequest}
        />
      );
    }

    if (normalized.startsWith('/services/')) {
      const svcSlug = normalized.slice('/services/'.length).split('/')[0];
      return (
        <RegionalLandingPage
          serviceSlug={svcSlug}
          onOpenStrategyCall={(topic) => handleOpenStrategyCall(topic)}
          onOpenDemoRequest={handleOpenDemoRequest}
        />
      );
    }

    if (normalized === '/industries' || normalized.startsWith('/industries/')) {
      const parts = normalized === '/industries' ? [] : normalized.slice('/industries/'.length).split('/').filter(Boolean);
      return (
        <IndustriesPage
          industrySlug={parts[0]}
          solutionSlug={parts[1]}
          onOpenStrategyCall={(topic) => handleOpenStrategyCall(topic)}
          onOpenDemoRequest={handleOpenDemoRequest}
        />
      );
    }

    switch (normalized) {
      case '/about':
        return <AboutPage onOpenStrategyCall={() => handleOpenStrategyCall()} />;
      case '/founder':
        return <FounderPage onOpenStrategyCall={() => handleOpenStrategyCall()} />;
      case '/philosophy':
        return <PhilosophyPage onOpenStrategyCall={() => handleOpenStrategyCall()} />;
      case '/team':
        return <TeamPage onOpenStrategyCall={() => handleOpenStrategyCall()} />;
      case '/why-we-exist':
        return <WhyWeExistPage onOpenStrategyCall={() => handleOpenStrategyCall()} />;
      case '/services':
        return <ServicesPage onOpenStrategyCall={(topic) => handleOpenStrategyCall(topic)} />;
      case '/products':
        return (
          <ProductsPage
            onOpenDemoRequest={handleOpenDemoRequest}
            onOpenStrategyCall={() => handleOpenStrategyCall()}
          />
        );
      case '/solutions':
        return (
          <SolutionsPage
            onOpenDemoRequest={handleOpenDemoRequest}
            onOpenStrategyCall={() => handleOpenStrategyCall()}
          />
        );
      case '/case-studies':
        return <CaseStudiesPage onOpenStrategyCall={() => handleOpenStrategyCall()} />;
      case '/portfolio':
      case '/clients':
        return <PortfolioPage onOpenStrategyCall={() => handleOpenStrategyCall()} />;
      case '/blogs':
        return <BlogsPage onOpenStrategyCall={() => handleOpenStrategyCall()} />;
      case '/contact':
        return <ContactPage />;
      case '/careers':
        return <CareersPage onOpenStrategyCall={() => handleOpenStrategyCall()} />;
      case '/privacy-policy':
        return <PrivacyPolicyPage />;
      case '/terms':
        return <TermsPage />;
      case '/integrations':
        return (
          <ResourceHubsPage
            hub="integrations"
            onOpenStrategyCall={(topic) => handleOpenStrategyCall(topic)}
            onOpenDemoRequest={handleOpenDemoRequest}
          />
        );
      case '/compare':
        return (
          <ResourceHubsPage
            hub="compare"
            onOpenStrategyCall={(topic) => handleOpenStrategyCall(topic)}
            onOpenDemoRequest={handleOpenDemoRequest}
          />
        );
      case '/tools':
        return (
          <ResourceHubsPage
            hub="tools"
            onOpenStrategyCall={(topic) => handleOpenStrategyCall(topic)}
            onOpenDemoRequest={handleOpenDemoRequest}
          />
        );
      case '/templates':
        return (
          <ResourceHubsPage
            hub="templates"
            onOpenStrategyCall={(topic) => handleOpenStrategyCall(topic)}
            onOpenDemoRequest={handleOpenDemoRequest}
          />
        );
      case '/platforms':
        return (
          <ResourceHubsPage
            hub="platforms"
            onOpenStrategyCall={(topic) => handleOpenStrategyCall(topic)}
            onOpenDemoRequest={handleOpenDemoRequest}
          />
        );
      case '/alternatives':
        return (
          <ResourceHubsPage
            hub="alternatives"
            onOpenStrategyCall={(topic) => handleOpenStrategyCall(topic)}
            onOpenDemoRequest={handleOpenDemoRequest}
          />
        );
      case '/admin':
        return <AdminPage />;
      case '/':
      default:
        return (
          <>
            {/* 1. Cinematic Ambient Hero with 3D Perspective Tilt & Editorial Serif */}
            <Hero onOpenStrategyCall={() => handleOpenStrategyCall()} />

            {/* Below-the-fold sections stream in cleanly without blocking Hero paint */}
            <Suspense fallback={null}>
              {/* 2. Interactive Product Showcase (Signature Live Software Consoles) */}
              <QuantumSnapSection id="products-showcase">
                <HomeInteractiveShowcase onOpenDemoRequest={handleOpenDemoRequest} />
              </QuantumSnapSection>

              {/* 3. Digital Marketing & Creative Growth Suite (Full 10-Service Navigator) */}
              <QuantumSnapSection id="digital-services">
                <HomeServicesSection onOpenStrategyCall={handleOpenStrategyCall} />
              </QuantumSnapSection>

              {/* 4. Connected Full-Stack Solutions & Revenue Alignment (Sticky Editorial Split) */}
              <QuantumSnapSection id="connected-solutions">
                <HomeConnectedSolutions onOpenStrategyCall={() => handleOpenStrategyCall()} />
              </QuantumSnapSection>

              {/* 4. Production Track Record & Enterprise Case Studies */}
              <QuantumSnapSection id="track-record">
                <CaseStudies onOpenStrategyCall={handleOpenStrategyCall} />
              </QuantumSnapSection>

              {/* 5. Architecture Standards: Core Molecules Alignment */}
              <QuantumSnapSection id="architecture-section">
                <EssentialMolecules />
              </QuantumSnapSection>

              {/* 5. Live Impact Numbers & Verified Client Testimonials */}
              <QuantumSnapSection id="client-impact">
                <HomeImpactMarquee />
              </QuantumSnapSection>

              {/* 6. How We Work: From idea to launch — and beyond */}
              <QuantumSnapSection id="how-it-works-section">
                <HomeHowWeWork />
              </QuantumSnapSection>

              {/* 7. Industries: We've worked across them all */}
              <QuantumSnapSection id="solutions-section">
                <HomeIndustries />
              </QuantumSnapSection>

              {/* 8. Production Engineering: Built to Scale Stack Radar */}
              <QuantumSnapSection id="tech-radar-section">
                <TechRadar />
              </QuantumSnapSection>

              {/* 9. Interactive Scope Estimator Desk */}
              <QuantumSnapSection id="estimator">
                <ProjectEstimator onOpenStrategyCall={() => handleOpenStrategyCall()} />
              </QuantumSnapSection>

              {/* 10. Frequently Asked Questions */}
              <QuantumSnapSection id="faq-section">
                <FaqSection />
              </QuantumSnapSection>

              {/* 11. Final Cinematic Bottom CTA Banner */}
              <QuantumSnapSection id="cta-banner-section">
                <HomeCtaBanner onOpenStrategyCall={() => handleOpenStrategyCall()} />
              </QuantumSnapSection>
            </Suspense>
          </>
        );
    }
  };

  return (
    <TooltipProvider>
      <div
        onClickCapture={(event) => {
          if (privateRoute || !(event.target instanceof Element)) return;
          const link = event.target.closest<HTMLAnchorElement>('a[href]');
          if (link?.hostname === 'wa.me' || link?.hostname === 'api.whatsapp.com') {
            trackMarketingEvent('whatsapp_click', currentPath);
          }
        }}
        className="relative min-h-screen w-full max-w-[100vw] overflow-x-clip bg-transparent text-slate-900 dark:text-zinc-100 selection:bg-violet-600 selection:text-white font-sans transition-colors duration-300"
      >
        {/* Executive Ambient Aurora Mesh & Portal Gradients */}
        <AnimatedGlobalBackground />

        {/* Isolated Kinetic Ambient Glow */}
        <KineticCursorGlow theme={theme} />

        {/* Unique Pyrow Cyber-Kinetic Cursor */}
        <CustomCursor theme={theme} />

        {/* Global Navigation Bar */}
        {!privateRoute && (
          <Navigation
            onOpenStrategyCall={() => handleOpenStrategyCall()}
            onOpenDemoRequest={handleOpenDemoRequest}
            onOpenCommandPalette={() => setCommandPaletteOpen(true)}
            theme={theme}
            onToggleTheme={toggleTheme}
          />
        )}

        {/* Active Page View (Unified Stacking Context & Full Accessibility) */}
        <main className="relative z-10 w-full max-w-[100vw] overflow-x-clip min-h-screen">
          <Suspense fallback={<div className="min-h-screen" />}>
            {renderCurrentRoute()}
          </Suspense>
        </main>

        {/* Section 11: Global Footer */}
        {!privateRoute && (
          <Footer
            onOpenStrategyCall={() => handleOpenStrategyCall()}
            onOpenDemoRequest={handleOpenDemoRequest}
          />
        )}

        {/* Context-Aware Floating WhatsApp CTA (public pages only) */}
        <FloatingWhatsAppCta currentPath={currentPath} />

        {/* Floating Scroll-To-Top & Quick Action Pill */}
        {showScrollTop && !privateRoute && (
          <div className="fixed bottom-6 right-6 z-40 flex items-center gap-2 animate-in fade-in slide-in-from-bottom-4 duration-200">
            <button
              onClick={() => {
                soundFX.playClick();
                handleOpenStrategyCall();
              }}
              className="hidden sm:flex items-center gap-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 text-white font-bold text-xs shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40 hover:brightness-110 hover:scale-105 active:scale-95 transition-all cursor-pointer"
            >
              <PhoneCall className="w-3.5 h-3.5 text-white" />
              <span>Book a Call</span>
            </button>

            <button
              onClick={scrollToTop}
              className="p-3 rounded-full bg-white dark:bg-obsidian-850 border border-slate-200 dark:border-white/10 text-slate-800 dark:text-white shadow-xl hover:scale-110 hover:border-violet-500 transition-all"
              aria-label="Scroll to top"
            >
              <ArrowUp className="w-4 h-4 text-violet-600 dark:text-purple-400" />
            </button>
          </div>
        )}

        {/* Global Interactive Modals (loaded on demand when opened) */}
        <Suspense fallback={null}>
          {strategyCallModalOpen && (
            <StrategyCallModal
              isOpen={strategyCallModalOpen}
              onClose={() => setStrategyCallModalOpen(false)}
              initialTopic={selectedStrategyTopic}
            />
          )}

          {demoModalOpen && (
            <DemoRequestModal
              isOpen={demoModalOpen}
              onClose={() => setDemoModalOpen(false)}
              softwareName={demoSoftwareName}
            />
          )}

          {commandPaletteOpen && (
            <CommandPalette
              isOpen={commandPaletteOpen}
              onClose={() => setCommandPaletteOpen(false)}
              onOpenStrategyCall={() => handleOpenStrategyCall()}
              onOpenDemoRequest={handleOpenDemoRequest}
            />
          )}
        </Suspense>
      </div>
    </TooltipProvider>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <AppContent />
    </RouterProvider>
  );
}
