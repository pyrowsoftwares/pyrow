import { REGIONAL_CRM_PAGES, LOCATION_BY_SLUG, PRODUCT_BY_SLUG, SERVICE_BY_SLUG, regionalProductPath } from '../data/regionalSeoCatalog';
import { INDUSTRY_BY_SLUG } from '../data/industriesCatalog';

export interface PageSEO {
  title: string;
  description: string;
  canonical: string;
  keywords?: string;
}

export const ROUTE_SEO: Record<string, PageSEO> = {
  '/': {
    title: 'Pyrow — Enterprise Software Engineering & Digital Growth',
    description: 'Pyrow builds industry-defining enterprise software, bespoke cloud ERPs, mobile apps, and scales them with performance digital marketing.',
    canonical: 'https://pyrow.in/',
    keywords: 'Enterprise Software, IT Services, Web Development, Mobile Apps, Cloud ERP, POS, Digital Marketing, Pyrow Technologies',
  },
  '/services': {
    title: 'Enterprise IT & Software Engineering Services | Pyrow',
    description: 'End-to-end digital engineering: full-stack architecture, custom web applications, native mobile apps, cloud infrastructure, and growth marketing.',
    canonical: 'https://pyrow.in/services',
  },
  '/products': {
    title: 'Bespoke Software Suites, POS & Cloud ERP | Pyrow',
    description: 'Explore Pyrow Assist, ContentFlow AI, Pyrow POS, and enterprise-grade cloud ERP platforms engineered for high throughput and sub-second speed.',
    canonical: 'https://pyrow.in/products',
  },
  '/solutions': {
    title: 'Industry-Specific Enterprise Solutions | Pyrow',
    description: 'Custom technology solutions for Logistics, Retail, Healthcare, Fintech, Education, and Manufacturing enterprises.',
    canonical: 'https://pyrow.in/solutions',
  },
  '/industries': {
    title: 'Industries We Serve — Retail, Clinics, Restaurants & More | Pyrow',
    description: 'Explore tailored POS, GST billing, CRM, website, and digital marketing setups for retail shops, clinics, restaurants, schools, salons, gyms, and wholesalers.',
    canonical: 'https://pyrow.in/industries',
    keywords: 'Retail Software, Restaurant POS, Clinic Software, School ERP, Salon Booking, Wholesale ERP, Pyrow',
  },
  '/integrations': {
    title: 'Software & Payment Integrations — WhatsApp, UPI, Tally & Shiprocket | Pyrow',
    description: 'Connect Pyrow POS, CRM, and ERP with Official WhatsApp Business API, Razorpay/UPI, Tally GST exports, Shiprocket couriers, and Google/Meta tracking.',
    canonical: 'https://pyrow.in/integrations',
    keywords: 'WhatsApp API Integration, UPI Payment Gateway, Tally Export, Shiprocket Sync, Pyrow Integrations',
  },
  '/compare': {
    title: 'Compare Pyrow Software vs Manual & Marketplace Alternatives | Pyrow',
    description: 'Side-by-side comparison of Pyrow POS, custom online stores, and Cloud ERP against Excel sheets, marketplaces, and disconnected software.',
    canonical: 'https://pyrow.in/compare',
    keywords: 'Pyrow POS Comparison, Custom Store vs Marketplace, Cloud ERP Comparison, Pyrow',
  },
  '/tools': {
    title: 'Free Indian GST Calculator & Ads ROAS Estimator | Pyrow Tools',
    description: 'Free online GST calculator (5%, 12%, 18%, 28% with CGST/SGST split) and Google & Meta Ads ROAS profit estimator for Indian business owners.',
    canonical: 'https://pyrow.in/tools',
    keywords: 'GST Calculator India, CGST SGST Calculator, ROAS Calculator, Ad Profit Estimator, Pyrow Tools',
  },
  '/templates': {
    title: 'Ready-to-Use GST Invoice, QR Menu & Marketing Templates | Pyrow',
    description: 'Practical GST billing, restaurant QR menu, WhatsApp reminder, and 30-day social media templates built for Indian businesses.',
    canonical: 'https://pyrow.in/templates',
    keywords: 'GST Invoice Template, Restaurant QR Menu, WhatsApp Reminder Template, Pyrow Templates',
  },
  '/platforms': {
    title: 'Platforms We Build On — React, Shopify, WordPress & WhatsApp API | Pyrow',
    description: 'Explore the modern platforms Pyrow uses to build fast websites, online stores, mobile apps, and 24/7 WhatsApp automation.',
    canonical: 'https://pyrow.in/platforms',
    keywords: 'React Development, Shopify India, WordPress Agency, WhatsApp Business API, Pyrow Platforms',
  },
  '/alternatives': {
    title: 'Simpler Alternatives to Complex ERPs & High-Commission Apps | Pyrow',
    description: 'Discover why Indian shops, restaurants, and distributors switch to Pyrow offline POS, Cloud ERP, and commission-free online stores.',
    canonical: 'https://pyrow.in/alternatives',
    keywords: 'ERP Alternative India, Commission Free Online Ordering, Offline POS Alternative, Pyrow',
  },
  '/case-studies': {
    title: 'Enterprise Case Studies & Production Track Record | Pyrow',
    description: 'Explore real production case studies across cloud ERPs, telematics billing, high-frequency POS, and AI automation delivered by Pyrow.',
    canonical: 'https://pyrow.in/case-studies',
  },
  '/portfolio': {
    title: 'Production Portfolio & Client Platforms | Pyrow',
    description: 'A curated showcase of commercial web platforms, mobile applications, and enterprise software engineered and launched by Pyrow.',
    canonical: 'https://pyrow.in/portfolio',
  },
  '/clients': {
    title: 'Production Portfolio & Client Platforms | Pyrow',
    description: 'A curated showcase of commercial web platforms, mobile applications, and enterprise software engineered and launched by Pyrow.',
    canonical: 'https://pyrow.in/portfolio',
  },
  '/about': {
    title: 'About Pyrow — Architecture Standards & Capabilities',
    description: 'Learn about Pyrow Technologies: our engineering standards, our full-stack capabilities, and our mission to build digital titans.',
    canonical: 'https://pyrow.in/about',
  },
  '/founder': {
    title: 'Leadership & Vision — Pyrow Technologies',
    description: 'Meet the leadership behind Pyrow Technologies and discover our philosophy of integrated software engineering and performance marketing.',
    canonical: 'https://pyrow.in/founder',
  },
  '/philosophy': {
    title: 'Engineering Philosophy & Core Standards | Pyrow',
    description: 'Discover how Pyrow approaches zero-debt software engineering, event-driven scalability, and complete intellectual property ownership.',
    canonical: 'https://pyrow.in/philosophy',
  },
  '/team': {
    title: 'Engineering & Marketing Leadership Team | Pyrow',
    description: 'Meet the architects, software engineers, and growth marketing specialists driving transformative results at Pyrow.',
    canonical: 'https://pyrow.in/team',
  },
  '/why-we-exist': {
    title: 'Why We Exist — The Mission of Pyrow Technologies',
    description: 'Why high-growth businesses choose Pyrow over traditional fragmented agency and slow internal hiring models.',
    canonical: 'https://pyrow.in/why-we-exist',
  },
  '/blogs': {
    title: 'Engineering, Architecture & Digital Growth Blog | Pyrow',
    description: 'Actionable insights, architectural blueprints, and engineering guides on cloud scalability, AI integration, and digital customer acquisition.',
    canonical: 'https://pyrow.in/blogs',
  },
  '/contact': {
    title: 'Contact Us — Claim Your Architecture Consultation | Pyrow',
    description: 'Connect with Pyrow solutions architects for a strategic evaluation of your software platform or digital growth campaign.',
    canonical: 'https://pyrow.in/contact',
  },
  '/careers': {
    title: 'Careers & Engineering Opportunities | Pyrow',
    description: 'Join the engineering and performance marketing team at Pyrow Technologies architecting next-generation digital products.',
    canonical: 'https://pyrow.in/careers',
  },
  '/privacy-policy': {
    title: 'Privacy Policy | Pyrow Technologies',
    description: 'Our commitment to data protection, transparency, and enterprise data security standards.',
    canonical: 'https://pyrow.in/privacy-policy',
  },
  '/terms': {
    title: 'Terms of Service | Pyrow Technologies',
    description: 'Terms and conditions governing Pyrow Technologies software development contracts, intellectual property, and service agreements.',
    canonical: 'https://pyrow.in/terms',
  },
  '/pricing': {
    title: 'Software, Website & Marketing Pricing | Pyrow',
    description: 'Simple, transparent pricing for GST Billing, POS Software, CRM, Cloud ERP, Websites, and Digital Marketing across Puducherry, Karaikal & Tamil Nadu.',
    canonical: 'https://pyrow.in/pricing',
    keywords: 'POS Software Price, GST Billing Software Price, Website Development Cost Puducherry Tamil Nadu',
  },
  '/locations': {
    title: 'Software Solutions in Puducherry, Karaikal & Tamil Nadu | Pyrow',
    description:
      'POS Software, GST Billing, CRM & Cloud ERP deployed across Puducherry, Karaikal, and all 38 districts of Tamil Nadu with local support.',
    canonical: 'https://pyrow.in/locations',
    keywords: 'POS Software Puducherry, Billing Software Karaikal, ERP Tamil Nadu, CRM Software Chennai Coimbatore Madurai',
  },
  '/admin': {
    title: 'Executive Operations Intelligence | Pyrow Admin',
    description: 'Pyrow Operations, Invoicing Ledger, and Business Intelligence Portal.',
    canonical: 'https://pyrow.in/admin',
  },
  '/hr': {
    title: 'HR & Team Task Operations Portal | Pyrow',
    description: 'Pyrow Internal HR, Task Assignment, Work Deliverables & Team Operations Portal.',
    canonical: 'https://pyrow.in/hr',
  },
};

function resolveDynamicSEO(normalized: string): PageSEO | null {
  const segments = normalized.split('/').slice(1);
  if (segments.some((segment) => !segment || segment in Object.prototype)) return null;
  if (normalized.startsWith('/products/')) {
    const prod = segments.length === 2 ? PRODUCT_BY_SLUG[segments[1]] : undefined;
    if (prod) {
      return {
        title: `Best ${prod.name} (${prod.shortName}) for Retail & Enterprises | Pyrow`,
        description: `${prod.summary} Starting ${prod.startingPrice}.`,
        canonical: `https://pyrow.in/products/${prod.slug}`,
        keywords: `${prod.name}, Best ${prod.name}, ${prod.shortName}, ${prod.name} India, ${prod.name} Tamil Nadu, ${prod.name} Puducherry, Pyrow`,
      };
    }
  }

  if (normalized.startsWith('/services/')) {
    const svc = segments.length === 2 ? SERVICE_BY_SLUG[segments[1]] : undefined;
    if (svc) {
      return {
        title: `Best ${svc.name} (${svc.shortName}) — Complete Guide | Pyrow`,
        description: `${svc.summary} Starting ${svc.startingPrice}.`,
        canonical: `https://pyrow.in/services/${svc.slug}`,
        keywords: `${svc.name}, Best ${svc.name}, ${svc.shortName}, ${svc.name} India, ${svc.name} Tamil Nadu, ${svc.name} Puducherry, Pyrow`,
      };
    }
  }

  if (normalized.startsWith('/industries/')) {
    const [, industrySlug, itemSlug] = segments;
    const ind = segments.length <= 3 ? INDUSTRY_BY_SLUG[industrySlug] : undefined;
    const item = PRODUCT_BY_SLUG[itemSlug] || SERVICE_BY_SLUG[itemSlug];
    if (ind && item) {
      return {
        title: `${item.name} for ${ind.name} | Pyrow`,
        description: `${item.summary} Built specifically for ${ind.name.toLowerCase()} across Puducherry, Karaikal, and Tamil Nadu.`,
        canonical: `https://pyrow.in/industries/${ind.slug}/${item.slug}`,
        keywords: `${item.name} for ${ind.name}, ${item.shortName} ${ind.category}, ${ind.name} Software, Pyrow`,
      };
    }
    if (ind && !itemSlug) {
      return {
        title: `Software & Marketing for ${ind.name} | Pyrow`,
        description: ind.summary,
        canonical: `https://pyrow.in/industries/${ind.slug}`,
        keywords: `${ind.name} Software, ${ind.name} POS, ${ind.name} Marketing, ${ind.category} Solutions, Pyrow`,
      };
    }
  }

  if (normalized.startsWith('/locations/')) {
    const [, locationSlug, itemSlug] = segments;
    const loc = segments.length <= 3 ? LOCATION_BY_SLUG[locationSlug] : undefined;
    const prod = PRODUCT_BY_SLUG[itemSlug];
    const svc = SERVICE_BY_SLUG[itemSlug];
    const item = prod || svc;

    if (loc && prod?.slug === 'crm-software') {
      const page = REGIONAL_CRM_PAGES.find(({ path }) => path === regionalProductPath(loc.slug, prod.slug));
      if (page) return { title: `${page.heading} | Pyrow`, description: page.description, canonical: `https://pyrow.in${page.path}` };
    }

    if (loc && item) {
      const isPuducherry = loc.slug === 'puducherry' || loc.slug === 'puducherry-ut';
      const locTitle = isPuducherry ? `${loc.name} (Pondicherry)` : loc.name;
      const regionLabel = (loc.region || '').replace(/\s+UT$/i, '').trim();
      const regionSuffix = regionLabel && regionLabel !== 'Global' && !locTitle.toLowerCase().includes(regionLabel.toLowerCase()) ? `, ${regionLabel}` : '';
      const aliasKw = isPuducherry ? `, ${item.name} in Pondicherry, ${item.shortName} Pondicherry, Pondicherry ${item.name}` : '';
      return {
        title: `${item.name} in ${locTitle}${regionSuffix} | Pyrow`,
        description: `${item.name} for businesses in ${locTitle}${regionSuffix}. ${item.tagline} with phone & WhatsApp support (+91 73581 63590). Serving ${loc.nearbyAreas.slice(0, 4).join(', ')}.`,
        canonical: `https://pyrow.in/locations/${loc.slug}/${item.slug}`,
        keywords: `${item.name} in ${loc.name}, Best ${item.name} ${loc.name}, ${item.shortName} ${loc.name}, ${loc.name} ${item.name}${aliasKw}, ${loc.region}`,
      };
    }

    if (loc && !itemSlug) {
      const isPuducherry = loc.slug === 'puducherry' || loc.slug === 'puducherry-ut';
      const locTitle = isPuducherry ? `${loc.name} (Pondicherry)` : loc.name;
      const aliasKw = isPuducherry ? `, Software Company Pondicherry, POS Software Pondicherry, CRM Pondicherry` : '';
      return {
        title: `POS, Billing, CRM, ERP & Websites in ${locTitle} | Pyrow`,
        description: `${loc.localContext} Serving ${loc.nearbyAreas.slice(0, 4).join(', ')}.`,
        canonical: `https://pyrow.in/locations/${loc.slug}`,
        keywords: `Software Company ${loc.name}, POS Software ${loc.name}, GST Billing Software ${loc.name}, Website ${loc.name}${aliasKw}`,
      };
    }
  }

  return null;
}

export const INDEX_ROBOTS = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

export function isPrivatePath(path: string) {
  return /^\/(?:admin|hr)(?:\/|$)/.test(path);
}

export function resolvePageSEO(path: string): PageSEO | null {
  const normalized = path.replace(/\/+$/, '') || '/';
  if (isPrivatePath(normalized)) return ROUTE_SEO[normalized.startsWith('/admin') ? '/admin' : '/hr'];
  return ROUTE_SEO[normalized] ?? resolveDynamicSEO(normalized);
}

/**
 * Dynamically synchronizes document title, description, canonical link,
 * OpenGraph, and Twitter tags on route navigation for search engine indexing.
 */
export function updatePageSEO(path: string) {
  if (typeof document === 'undefined') return;

  const seo = resolvePageSEO(path);
  let robots = document.querySelector('meta[name="robots"]');
  if (!robots) {
    robots = document.createElement('meta');
    robots.setAttribute('name', 'robots');
    document.head.appendChild(robots);
  }
  robots.setAttribute('content', !seo || isPrivatePath(path) ? 'noindex, follow' : INDEX_ROBOTS);

  if (!seo) {
    document.title = 'Page Not Found | Pyrow';
    document.querySelector('link[rel="canonical"]')?.remove();
    document.getElementById('pyrow-route-jsonld')?.remove();
    const prerendered = document.getElementById('pyrow-prerendered-jsonld');
    prerendered?.setAttribute('type', 'application/json');
    return;
  }

  // 1. Update Title
  document.title = seo.title;

  // 2. Update Meta Description
  let metaDesc = document.querySelector('meta[name="description"]');
  if (!metaDesc) {
    metaDesc = document.createElement('meta');
    metaDesc.setAttribute('name', 'description');
    document.head.appendChild(metaDesc);
  }
  metaDesc.setAttribute('content', seo.description);

  const prerenderedSchema = document.querySelector<HTMLScriptElement>('#pyrow-prerendered-jsonld');
  if (prerenderedSchema) {
    prerenderedSchema.type = prerenderedSchema.dataset.canonical === seo.canonical
      ? 'application/ld+json'
      : 'application/json';
  }

  // 3. Update Canonical URL
  let canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', seo.canonical);

  // 4. Update OpenGraph Tags
  const updateMetaProperty = (property: string, content: string) => {
    let el = document.querySelector(`meta[property="${property}"]`);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute('property', property);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  updateMetaProperty('og:title', seo.title);
  updateMetaProperty('og:description', seo.description);
  updateMetaProperty('og:url', seo.canonical);

  // 5. Update Twitter Tags
  const updateMetaName = (name: string, content: string) => {
    let el = document.querySelector(`meta[name="${name}"]`);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute('name', name);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  };

  updateMetaName('twitter:title', seo.title);
  updateMetaName('twitter:description', seo.description);

  // 6. Update Structured Data JSON-LD for search engines
  const ldId = 'pyrow-route-jsonld';
  let ldScript = document.getElementById(ldId) as HTMLScriptElement | null;
  if (prerenderedSchema?.type === 'application/ld+json') {
    ldScript?.remove();
    return;
  }
  if (!ldScript) {
    ldScript = document.createElement('script');
    ldScript.id = ldId;
    ldScript.type = 'application/ld+json';
    document.head.appendChild(ldScript);
  }
  ldScript.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: seo.title,
    description: seo.description,
    url: seo.canonical,
    isPartOf: {
      '@type': 'WebSite',
      name: 'Pyrow Technologies',
      url: 'https://pyrow.in',
    },
  });
}
