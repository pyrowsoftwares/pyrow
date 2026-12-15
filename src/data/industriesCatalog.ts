export interface IndustryInfo {
  slug: string;
  name: string;
  category: string;
  tagline: string;
  summary: string;
  recommendedProducts: string[];
  recommendedServices: string[];
  painPoints: string[];
  solutions: string[];
  faqs: { q: string; a: string }[];
}

export const INDUSTRIES_CATALOG: IndustryInfo[] = [
  {
    slug: 'retail-shops',
    name: 'Retail Shops & Supermarkets',
    category: 'Retail',
    tagline: 'Fast GST Billing, Offline POS, Barcode Stock & Local Google Visibility',
    summary:
      'Complete billing, multi-branch inventory, loyalty points, and Google Maps growth built for supermarkets, kirana stores, textile showrooms, electronics, and jewellery shops.',
    recommendedProducts: ['pos-software', 'billing-software', 'crm-software', 'erp-software'],
    recommendedServices: ['google-business-profile-management', 'local-seo', 'meta-ads', 'ecommerce-website-development'],
    painPoints: [
      'Slow billing queues during evening and weekend rush hours',
      'Internet outages stopping checkout counters',
      'Missing stock counts, expiry losses, and unverified supplier bills',
      'Low walk-ins from nearby Google Maps shoppers',
    ],
    solutions: [
      '0.8-second barcode billing that works offline and syncs automatically',
      'Real-time stock alerts, batch/expiry tracking, and barcode printing',
      'WhatsApp digital receipts & festival offer broadcasts to repeat shoppers',
      'Top-3 Google Maps ranking to bring nearby walk-in customers daily',
    ],
    faqs: [
      { q: 'Does Pyrow POS work if our shop Wi-Fi goes down?', a: 'Yes. Billing continues smoothly offline and syncs all invoices and stock automatically once internet returns.' },
      { q: 'Can I monitor multiple store branches from my phone?', a: 'Yes. Owners get live daily sales, cash/UPI totals, and stock reports from any mobile or laptop.' },
    ],
  },
  {
    slug: 'restaurants-cafes',
    name: 'Restaurants, Cafes & Cloud Kitchens',
    category: 'Food',
    tagline: 'Table Billing, KOT Kitchen Printing, QR Menus & Direct Online Ordering',
    summary:
      'Speed up dine-in table turnover, eliminate kitchen order mistakes, and capture direct WhatsApp and website orders without losing 25%–30% to third-party aggregator commissions.',
    recommendedProducts: ['pos-software', 'pyrow-assist', 'billing-software'],
    recommendedServices: ['instagram-ads', 'google-business-profile-management', 'website-development', 'social-media-marketing'],
    painPoints: [
      'Heavy commission fees on online food delivery platforms',
      'Manual KOT slips getting lost between waiters and kitchen',
      'Customers waiting too long for bills during peak dinner hours',
      'Hard to bring first-time diners back for repeat visits',
    ],
    solutions: [
      'Instant dine-in, takeaway, and delivery billing with auto KOT print',
      'QR code table menu + direct WhatsApp ordering with zero commission',
      '24/7 AI WhatsApp table reservation & party enquiry assistant',
      'Instagram Reels & local Google Maps campaigns to fill weekday tables',
    ],
    faqs: [
      { q: 'Can we print separate KOTs for kitchen, bar, or juice counter?', a: 'Yes. Orders automatically route to the right kitchen or counter printer based on the dish category.' },
    ],
  },
  {
    slug: 'clinics-hospitals',
    name: 'Clinics, Dental & Diagnostic Centers',
    category: 'Healthcare',
    tagline: '24/7 WhatsApp Appointment Booking, Patient Records & Local Patient Trust',
    summary:
      'Help patients book appointments anytime on WhatsApp or your website, manage doctor schedules and lab/pharmacy billing cleanly, and rank #1 when nearby families search for specialists.',
    recommendedProducts: ['pyrow-assist', 'crm-software', 'billing-software'],
    recommendedServices: ['google-business-profile-management', 'local-seo', 'website-development', 'facebook-ads'],
    painPoints: [
      'Front desk overwhelmed by repetitive appointment & timing phone calls',
      'Missed patient enquiries after clinic closing hours',
      'No-shows when patients forget their scheduled follow-up date',
      'Outdated clinic website that does not build patient confidence',
    ],
    solutions: [
      '24/7 WhatsApp booking bot synced with doctor slots and reminders',
      'Fast OP/pharmacy/lab billing with clean patient visit history',
      'Trustworthy, mobile-friendly clinic website with doctor profiles',
      'Google Business Profile & review growth for nearby patient searches',
    ],
    faqs: [
      { q: 'Can patients book and reschedule appointments automatically on WhatsApp?', a: 'Yes. Pyrow Assist checks available doctor slots and sends instant confirmation and reminder messages.' },
    ],
  },
  {
    slug: 'education-academies',
    name: 'Schools, Colleges & Coaching Institutes',
    category: 'Education',
    tagline: 'Admissions CRM, Online Fee Collection, LMS Portal & Admission Lead Ads',
    summary:
      'Convert more student admission enquiries, automate monthly/term fee reminders with online UPI receipts, and run smooth digital classrooms with attendance and parent updates.',
    recommendedProducts: ['zoho-lms', 'crm-software', 'pyrow-assist'],
    recommendedServices: ['facebook-ads', 'instagram-ads', 'landing-page-development', 'seo'],
    painPoints: [
      'Admission leads lost in Excel sheets or unreturned phone calls',
      'Manual fee follow-ups and handwritten paper receipts',
      'Parents constantly calling for attendance and exam updates',
      'High cost per admission from untargeted advertising',
    ],
    solutions: [
      'Student admissions CRM tracking every enquiry from ad click to enrollment',
      'Automated fee reminders with 1-click UPI payment & GST/trust receipts',
      'Online tests, study material sharing & parent attendance portal',
      'Targeted Facebook & Instagram admission campaigns for your district',
    ],
    faqs: [
      { q: 'Can parents pay fees online and download receipts immediately?', a: 'Yes. Parents receive automated WhatsApp/SMS reminders with a direct UPI payment link and instant receipt.' },
    ],
  },
  {
    slug: 'beauty-salons',
    name: 'Salons, Spas & Wellness Studios',
    category: 'Beauty',
    tagline: 'Smart Appointment Scheduling, Membership Packages & Instagram Booking Ads',
    summary:
      'Keep every stylist chair booked with automated WhatsApp appointment reminders, track membership/package balances, and attract local clients with scroll-stopping Instagram Reels ads.',
    recommendedProducts: ['pyrow-assist', 'pos-software', 'crm-software'],
    recommendedServices: ['instagram-ads', 'social-media-marketing', 'google-business-profile-management', 'website-development'],
    painPoints: [
      'Last-minute appointment cancellations and empty weekday slots',
      'Confusion tracking prepaid bridal or grooming package sessions',
      'Difficulty calculating stylist commissions accurately each month',
      'Spending money boosting Instagram posts without real bookings',
    ],
    solutions: [
      'Quick salon POS billing with package tracking & stylist commission logs',
      'Automated WhatsApp booking confirmation and reminder messages',
      'Instagram Reels & local radius ads driving direct WhatsApp bookings',
      'Google Maps optimization with real before/after portfolio photos',
    ],
    faqs: [
      { q: 'Can the software track remaining sessions in a customer package?', a: 'Yes. Every visit automatically deducts from the client’s active package and shows remaining balance on the bill.' },
    ],
  },
  {
    slug: 'fitness-gyms',
    name: 'Gyms, Fitness & Yoga Studios',
    category: 'Fitness',
    tagline: 'Membership Renewals, Auto WhatsApp Reminders & Local Transformation Ads',
    summary:
      'Automate monthly and annual membership renewals, track trainer batches, stop overdue member leakage, and fill new transformation batches consistently through Meta Ads.',
    recommendedProducts: ['crm-software', 'pyrow-assist', 'billing-software'],
    recommendedServices: ['instagram-ads', 'meta-ads', 'landing-page-development', 'google-business-profile-management'],
    painPoints: [
      'Members forgetting renewal dates and dropping out silently',
      'Manual WhatsApp follow-ups eating up front-desk staff time',
      'Leads enquiring about fees and never visiting for a trial',
      'Seasonal dips in new sign-ups',
    ],
    solutions: [
      'Automated renewal alerts sent 7 days & 1 day before expiry on WhatsApp',
      'Lead pipeline tracking every walk-in trial and membership conversion',
      'Dedicated trial-pass landing pages connected to Instagram & Facebook Ads',
      'Fast GST membership billing & trainer batch tracking',
    ],
    faqs: [
      { q: 'Will members get automatic expiry reminders before their plan ends?', a: 'Yes. WhatsApp and SMS renewal reminders go out automatically with an easy renewal link.' },
    ],
  },
  {
    slug: 'ecommerce-d2c',
    name: 'E-Commerce & D2C Brands',
    category: 'Ecommerce',
    tagline: 'Fast Online Stores, UPI/COD Checkout, Product SEO & High-ROAS Scaling',
    summary:
      'Launch or upgrade your Shopify, WooCommerce, or custom online store with seamless UPI checkout, Shiprocket delivery sync, WhatsApp cart recovery, and profitable Meta & Google ads.',
    recommendedProducts: ['pyrow-assist', 'contentflow-ai', 'crm-software'],
    recommendedServices: ['ecommerce-website-development', 'shopify-development', 'ecommerce-seo', 'performance-marketing'],
    painPoints: [
      'Paying 20%–30% commission on third-party marketplaces',
      'High cart abandonment on slow mobile checkout pages',
      'Fake COD orders increasing return-to-origin (RTO) losses',
      'Rising Meta/Google ad costs without clear ROAS tracking',
    ],
    solutions: [
      'High-speed mobile storefront with 1-click UPI & verified COD checkout',
      'WhatsApp automated order updates & abandoned-cart recovery messages',
      'Category & product schema SEO for free organic Google shoppers',
      'Meta Pixel + Conversion API + Google Shopping full-funnel scaling',
    ],
    faqs: [
      { q: 'Can you migrate our existing catalog from Instagram DMs or marketplaces to our own store?', a: 'Yes. We set up your complete product catalog, payment gateway, and courier partner in 2–3 weeks.' },
    ],
  },
  {
    slug: 'hospitality-hotels',
    name: 'Hotels, Resorts & Homestays',
    category: 'Hospitality',
    tagline: 'Direct Commission-Free Room Bookings, AI Concierge & Local Search Visibility',
    summary:
      'Capture more direct room and banquet bookings through your own fast website and 24/7 WhatsApp concierge—reducing dependence on high-commission OTA portals.',
    recommendedProducts: ['pyrow-assist', 'billing-software', 'crm-software'],
    recommendedServices: ['website-development', 'google-business-profile-management', 'google-ads', 'instagram-ads'],
    painPoints: [
      'OTAs taking heavy commissions on repeat and weekend guests',
      'Guests messaging late at night for room availability and tariffs',
      'Slow hotel website that makes direct booking frustrating on mobile',
      'Low corporate & wedding banquet enquiries during off-season',
    ],
    solutions: [
      'Direct booking website with room galleries, tariffs & UPI advance pay',
      '24/7 AI WhatsApp desk answering availability & location queries instantly',
      'Google Business Profile & Google Search Ads for high-intent travelers',
      'Banquet & weekend getaway campaigns on Instagram & Facebook',
    ],
    faqs: [
      { q: 'Can guests pay a booking advance directly on our website?', a: 'Yes. We integrate UPI and card gateways so guests can confirm rooms directly with instant confirmation.' },
    ],
  },
  {
    slug: 'real-estate-construction',
    name: 'Real Estate, Builders & Interiors',
    category: 'Professional',
    tagline: 'High-Intent Site Visit Leads, Project Landing Pages & Sales Team CRM',
    summary:
      'Generate verified buyer enquiries for plots, apartments, villas, and interior projects using dedicated project landing pages, Facebook/Google Ads, and automated WhatsApp follow-ups.',
    recommendedProducts: ['crm-software', 'pyrow-assist', 'contentflow-ai'],
    recommendedServices: ['landing-page-development', 'facebook-ads', 'google-ads', 'seo'],
    painPoints: [
      'Junk leads from generic ads with wrong numbers or no budget',
      'Sales executives forgetting to follow up after site visits',
      'Brochures and floor plans scattered across personal phones',
      'High cost per booked site visit',
    ],
    solutions: [
      'Dedicated project microsites & landing pages with floor plans & location map',
      'Qualifying lead forms + instant WhatsApp brochure delivery bot',
      'Sales CRM tracking every call, site visit, and booking stage',
      'Targeted Google Search & Facebook Lead Ads for serious homebuyers',
    ],
    faqs: [
      { q: 'Can brochures be sent automatically on WhatsApp when a buyer fills a form?', a: 'Yes. As soon as a buyer submits an enquiry, Pyrow Assist sends your project PDF and location pin instantly.' },
    ],
  },
  {
    slug: 'wholesale-distributors',
    name: 'Wholesale, Distributors & Manufacturers',
    category: 'Wholesale',
    tagline: 'Multi-Godown Cloud ERP, GST/E-Way Billing, Dealer Portals & Staff Payroll',
    summary:
      'Replace messy Excel sheets and disconnected software with unified GST/E-Way billing, multi-godown stock control, dealer credit-limit tracking, and staff attendance & payroll.',
    recommendedProducts: ['erp-software', 'billing-software', 'crm-software'],
    recommendedServices: ['website-development', 'seo', 'google-ads', 'website-maintenance'],
    painPoints: [
      'Pending dealer payments and overdue credit limits going unnoticed',
      'Stock mismatches between main godown, branches, and dispatch',
      'Manual attendance, overtime, and salary calculation at month-end',
      'No professional B2B website for new distributor enquiries',
    ],
    solutions: [
      'Cloud ERP tracking purchases, godown stock, sales & profit margins',
      'Fast GST invoices, E-Way bills & automated dealer payment reminders',
      'Built-in staff attendance, leave & 1-click monthly salary slips',
      'B2B catalog website + Google Search SEO for pan-India dealer leads',
    ],
    faqs: [
      { q: 'Can we track pending payments and credit limits for each dealer?', a: 'Yes. The system alerts your billing team automatically if a dealer exceeds their credit limit or due days.' },
    ],
  },
];

export const INDUSTRY_BY_SLUG: Record<string, IndustryInfo> = Object.fromEntries(
  INDUSTRIES_CATALOG.map((ind) => [ind.slug, ind])
);

export interface PriorityIndustrySolution {
  industrySlug: string;
  solutionSlug: string;
  kind: 'product' | 'service';
}

export const PRIORITY_INDUSTRY_SOLUTIONS: PriorityIndustrySolution[] = [
  { industrySlug: 'retail-shops', solutionSlug: 'pos-software', kind: 'product' },
  { industrySlug: 'retail-shops', solutionSlug: 'ecommerce-website-development', kind: 'service' },
  { industrySlug: 'retail-shops', solutionSlug: 'google-business-profile-management', kind: 'service' },
  { industrySlug: 'restaurants-cafes', solutionSlug: 'pos-software', kind: 'product' },
  { industrySlug: 'restaurants-cafes', solutionSlug: 'instagram-ads', kind: 'service' },
  { industrySlug: 'clinics-hospitals', solutionSlug: 'website-development', kind: 'service' },
  { industrySlug: 'clinics-hospitals', solutionSlug: 'google-business-profile-management', kind: 'service' },
  { industrySlug: 'clinics-hospitals', solutionSlug: 'pyrow-assist', kind: 'product' },
  { industrySlug: 'education-academies', solutionSlug: 'facebook-ads', kind: 'service' },
  { industrySlug: 'education-academies', solutionSlug: 'crm-software', kind: 'product' },
  { industrySlug: 'beauty-salons', solutionSlug: 'instagram-ads', kind: 'service' },
  { industrySlug: 'beauty-salons', solutionSlug: 'pos-software', kind: 'product' },
  { industrySlug: 'real-estate-construction', solutionSlug: 'google-ads', kind: 'service' },
  { industrySlug: 'real-estate-construction', solutionSlug: 'landing-page-development', kind: 'service' },
  { industrySlug: 'wholesale-distributors', solutionSlug: 'erp-software', kind: 'product' },
  { industrySlug: 'wholesale-distributors', solutionSlug: 'billing-software', kind: 'product' },
];

export const PRIORITY_INDUSTRY_SOLUTION_KEYS = new Set(
  PRIORITY_INDUSTRY_SOLUTIONS.map((item) => `${item.industrySlug}/${item.solutionSlug}`)
);
