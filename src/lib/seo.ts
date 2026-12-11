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
  '/privacy': {
    title: 'Privacy Policy | Pyrow Technologies',
    description: 'Our commitment to data protection, transparency, and enterprise data security standards.',
    canonical: 'https://pyrow.in/privacy',
  },
  '/terms': {
    title: 'Terms of Service | Pyrow Technologies',
    description: 'Terms and conditions governing Pyrow Technologies software development contracts, intellectual property, and service agreements.',
    canonical: 'https://pyrow.in/terms',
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

/**
 * Dynamically synchronizes document title, description, canonical link,
 * OpenGraph, and Twitter tags on route navigation for search engine indexing.
 */
export function updatePageSEO(path: string) {
  if (typeof document === 'undefined') return;

  const normalized = path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path;
  const seo =
    ROUTE_SEO[normalized] ||
    (normalized.startsWith('/admin')
      ? ROUTE_SEO['/admin']
      : normalized.startsWith('/hr')
        ? ROUTE_SEO['/hr']
        : ROUTE_SEO['/']);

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
}
