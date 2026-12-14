export interface GuideSection {
  heading: string;
  body: string;
  highlights?: string[];
}

export interface HowItWorksStep {
  step: string;
  title: string;
  detail: string;
}

export interface MainProductInfo {
  slug: string;
  name: string;
  shortName: string;
  readTime: string;
  tagline: string;
  summary: string;
  category: string;
  startingPrice: string;
  idealFor: string[];
  features: string[];
  howItWorks: HowItWorksStep[];
  guideSections: GuideSection[];
  faqs: { q: string; a: string }[];
}

export interface MainServiceInfo {
  slug: string;
  name: string;
  shortName: string;
  readTime: string;
  tagline: string;
  summary: string;
  startingPrice: string;
  idealFor: string[];
  features: string[];
  howItWorks: HowItWorksStep[];
  guideSections: GuideSection[];
  faqs: { q: string; a: string }[];
}

export interface RegionalLocationInfo {
  slug: string;
  name: string;
  region: 'Puducherry UT' | 'Tamil Nadu';
  kind: 'state' | 'city';
  priority: 'P0' | 'P1' | 'P2';
  highlight?: boolean;
  nearbyAreas: string[];
  keyIndustries: string[];
  localContext: string;
}

export const MAIN_PRODUCTS: MainProductInfo[] = [
  {
    slug: 'pos-software',
    name: 'POS Software',
    shortName: 'Pyrow POS',
    readTime: '4 min guide',
    tagline: 'Fast Retail, Supermarket & Restaurant Billing (Works Offline)',
    summary:
      'Easy, GST-ready Point of Sale software built for busy retail shops, supermarkets, bakeries, pharmacies, and restaurants with receipt printing, barcode scanning, UPI QR, and live stock tracking.',
    category: 'BusinessApplication',
    startingPrice: '₹1,499 / month',
    idealFor: [
      'Supermarkets & Departmental Stores',
      'Restaurants, Cafes & Cloud Kitchens',
      'Apparel, Footwear & Lifestyle Showrooms',
      'Pharmacies & Medical Stores',
    ],
    features: [
      'Works offline and auto-syncs to cloud when internet returns',
      '58mm & 80mm thermal printer, barcode & weighing-scale support',
      'Instant UPI dynamic QR, split payments, and GST invoice breakdown',
      'Multi-counter & multi-branch live stock consolidation',
      'Batch/expiry alerts, supplier purchase orders, and shift-close audit',
      'WhatsApp digital bill sharing and customer loyalty points',
    ],
    howItWorks: [
      {
        step: 'Step 01',
        title: 'Import Your Items & Prices',
        detail: 'Upload your existing Excel item list or scan barcodes directly so your shop catalog is ready on Day 1.',
      },
      {
        step: 'Step 02',
        title: 'Connect Printer & UPI QR',
        detail: 'Plug in any standard 58mm/80mm thermal printer, barcode scanner, and your shop UPI ID for instant receipts.',
      },
      {
        step: 'Step 03',
        title: 'Bill Customers in Seconds',
        detail: 'Cashiers search or scan items, accept cash/card/UPI, and print or send a WhatsApp bill—even if Wi-Fi drops.',
      },
      {
        step: 'Step 04',
        title: 'Check Daily Profit From Phone',
        detail: 'View today’s total sales, cash vs. UPI split, top-selling items, and low-stock alerts anytime from your phone.',
      },
    ],
    guideSections: [
      {
        heading: 'Why Busy Shops Switch from Manual Billing to Pyrow POS',
        body: 'During evening rush hours, slow billing or internet disconnections frustrate customers and create long queues. Pyrow POS saves every bill locally on your computer first, so your billing counter never freezes—even during power or network fluctuations.',
        highlights: [
          'Zero billing downtime during internet drops',
          'Automatic stock reduction after every single receipt',
          'Prevents wrong pricing, missed GST slabs, and manual calculation errors',
        ],
      },
      {
        heading: 'Built for Cashiers to Learn in 10 Minutes',
        body: 'You do not need computer experts at your billing counter. Large touch-friendly buttons, keyboard shortcuts, and Tamil/English item names let new staff start billing accurately within minutes.',
      },
      {
        heading: 'Complete Control Over Stock, Expiry & Staff Shifts',
        body: 'Every time a cashier closes their shift, Pyrow POS generates a clean cash-tally report showing opening cash, cash sales, UPI/card totals, discounts given, and returns—helping owners stop pilferage and stock mismatches.',
      },
    ],
    faqs: [
      {
        q: 'Does Pyrow POS work without continuous internet?',
        a: 'Yes. Pyrow POS runs offline-first on your billing terminal and automatically syncs invoices, stock movements, and reports to the cloud once connectivity resumes.',
      },
      {
        q: 'Can we connect barcode scanners and thermal receipt printers?',
        a: 'Yes. All standard USB/Bluetooth barcode scanners, 58mm/80mm thermal receipt printers, and cash drawers are supported out of the box.',
      },
    ],
  },
  {
    slug: 'billing-software',
    name: 'Billing Software',
    shortName: 'GST Billing',
    readTime: '4 min guide',
    tagline: 'Easy GST Invoicing, E-Way Bills & Payment Tracking',
    summary:
      'Simple, accurate GST billing and accounts software built for traders, wholesalers, distributors, and service businesses to make bills fast, track pending payments, and export GST reports.',
    category: 'FinanceApplication',
    startingPrice: '₹999 / month',
    idealFor: [
      'Wholesale Distributors & Traders',
      'Hardware, Electrical & Electronics Dealers',
      'Service Agencies & B2B Suppliers',
      'Multi-Branch Retail & Franchise Networks',
    ],
    features: [
      '1-click GST Tax Invoices, Proforma Quotations & Credit/Debit Notes',
      'HSN/SAC code tax slabs (CGST, SGST, IGST) with GSTR-1/3B export',
      'Automated WhatsApp & email invoice dispatch with UPI payment links',
      'Customer outstanding ledger, due reminders, and partial payment tracking',
      'Purchase entry, vendor payables, and profit-margin analytics',
      'Role-based staff permissions with full audit history',
    ],
    howItWorks: [
      {
        step: 'Step 01',
        title: 'Add Your Company & GST Details',
        detail: 'Set your logo, GSTIN, bank account, UPI QR, and invoice numbering once in under 5 minutes.',
      },
      {
        step: 'Step 02',
        title: 'Create Quotes or GST Bills',
        detail: 'Pick a customer and item—tax slabs (CGST/SGST/IGST) and totals calculate automatically.',
      },
      {
        step: 'Step 03',
        title: 'Send on WhatsApp or Email',
        detail: 'Share clean PDF invoices directly to your customer’s WhatsApp or email with a payment link.',
      },
      {
        step: 'Step 04',
        title: 'Track Dues & Export GSTR',
        detail: 'See exactly which customers owe you money, send polite payment reminders, and download CA-ready GST sheets.',
      },
    ],
    guideSections: [
      {
        heading: 'Stop Chasing Pending Customer Payments Manually',
        body: 'For wholesalers and B2B businesses, knowing who has paid partially, who is overdue by 30 days, and how much GST is payable every month is critical. Pyrow Billing Software puts every customer’s balance and invoice history in one clean screen.',
        highlights: [
          'Instant outstanding balance view per customer and supplier',
          'Convert approved quotations into final GST invoices in 1 click',
          'Track partial payments (Advance + Balance) cleanly',
        ],
      },
      {
        heading: 'Month-End GST Filing Made Stress-Free',
        body: 'Instead of sorting through paper bill books at the end of the month, export clean B2B and B2C GSTR-1 / GSTR-3B Excel summaries ready for your auditor in seconds.',
      },
    ],
    faqs: [
      {
        q: 'Does the billing software generate GST-compliant tax invoices?',
        a: 'Yes. Every invoice includes GSTIN, HSN/SAC codes, CGST/SGST/IGST splits, and exportable GSTR summary sheets.',
      },
      {
        q: 'Can we convert quotations directly into tax invoices?',
        a: 'Yes. Approved quotations convert into GST tax invoices in a single click while preserving line items and client details.',
      },
    ],
  },
  {
    slug: 'crm-software',
    name: 'CRM Software',
    shortName: 'Pyrow CRM',
    readTime: '4 min guide',
    tagline: 'WhatsApp Lead Capture, Follow-Up Reminders & Sales Tracking',
    summary:
      'Simple CRM software to collect all enquiries from your website, Facebook/Instagram Ads, and WhatsApp in one place—with automatic follow-up reminders, quotation tracking, and team reports.',
    category: 'BusinessApplication',
    startingPrice: '₹1,999 / month',
    idealFor: [
      'Real Estate, Construction & Interior Firms',
      'Educational Institutes, Coaching & EdTech',
      'Clinics, Healthcare & Wellness Chains',
      'B2B Sales Teams & Service Companies',
    ],
    features: [
      'Unified lead capture from Website Forms, WhatsApp, and Meta Lead Ads',
      'Stage-wise pipeline with automated follow-up alerts',
      'Built-in quotation builder and proposal status tracking',
      'Staff assignment, call-note logs, and daily target scorecards',
      'Automated WhatsApp & email notifications for prospects',
      'Source-wise ROI and conversion analytics dashboard',
    ],
    howItWorks: [
      {
        step: 'Step 01',
        title: 'Connect Leads Automatically',
        detail: 'Website forms, Facebook/Instagram ads, and WhatsApp enquiries land straight in your CRM list.',
      },
      {
        step: 'Step 02',
        title: 'Assign to Sales Staff',
        detail: 'Each new enquiry is assigned to a team member with an instant notification so no lead goes cold.',
      },
      {
        step: 'Step 03',
        title: 'Log Calls & Set Follow-Ups',
        detail: 'Staff record call notes and schedule next follow-up dates—daily reminders show who to call today.',
      },
      {
        step: 'Step 04',
        title: 'Send Quotes & Close Deals',
        detail: 'Track every deal from New Enquiry → Quoted → Won, and see which ad channel brings real revenue.',
      },
    ],
    guideSections: [
      {
        heading: 'Why Businesses Lose 40% of Enquiries Without a CRM',
        body: 'When leads sit inside personal WhatsApp chats, notebooks, or scattered Excel sheets, staff forget to follow up after the first call. Pyrow CRM keeps every customer conversation, quote, and follow-up date organized so your team closes more sales from the same ad budget.',
        highlights: [
          'Zero lost leads from website, WhatsApp, or social ads',
          'Full visibility into every staff member’s daily calls and follow-ups',
          'Instant automated WhatsApp welcome messages to new enquiries',
        ],
      },
      {
        heading: 'Built for Indian Sales Teams & Owners',
        body: 'No complicated enterprise menus. Owners see a clear daily summary: how many new leads came in today, how many quotes went out, and which deals are closing this week.',
      },
    ],
    faqs: [
      {
        q: 'Can Pyrow CRM connect with WhatsApp and our website forms?',
        a: 'Yes. Every website inquiry and WhatsApp lead lands directly in your CRM pipeline with instant team notifications.',
      },
      {
        q: 'Can managers track individual sales executive follow-ups?',
        a: 'Yes. Role-based dashboards show assigned leads, pending follow-ups, call notes, and conversion rates per executive.',
      },
    ],
  },
  {
    slug: 'erp-software',
    name: 'ERP Software',
    shortName: 'Cloud ERP',
    readTime: '5 min guide',
    tagline: 'All-in-One Software for Stock, Billing, Staff & Accounts',
    summary:
      'Complete cloud business software for retail chains, factories, logistics, and multi-branch companies—connecting stock, purchases, GST billing, staff attendance/payroll, and daily profit reports.',
    category: 'BusinessApplication',
    startingPrice: 'Custom Enterprise Plan',
    idealFor: [
      'Manufacturing Units & Industrial Suppliers',
      'Multi-Location Retail & Warehouse Chains',
      'Distribution, Logistics & Fleet Operators',
      'Schools, Colleges & Multi-Branch Institutions',
    ],
    features: [
      'Centralized multi-warehouse inventory, stock transfers & reorder triggers',
      'Purchase orders, goods received notes (GRN), and vendor bill tracking',
      'Integrated GST billing, branch profit & loss, and payment control',
      'Built-in HR attendance, task tracking, and automated salary slips',
      'Custom approval workflows and real-time owner dashboards',
      'Dedicated cloud hosting with role-based security and daily backups',
    ],
    howItWorks: [
      {
        step: 'Step 01',
        title: 'Map Your Branches & Workflow',
        detail: 'We study your godowns, branches, approval steps, and billing rules to configure the right modules.',
      },
      {
        step: 'Step 02',
        title: 'Migrate Stock & Party Data',
        detail: 'We import your existing items, customer balances, suppliers, and staff records cleanly.',
      },
      {
        step: 'Step 03',
        title: 'Train Each Department',
        detail: 'Separate, simple logins for accounts, warehouse, sales, HR, and management—each seeing only what they need.',
      },
      {
        step: 'Step 04',
        title: 'Run All Branches From One Screen',
        detail: 'Monitor live stock transfers, pending vendor bills, staff tasks, and branch-wise profit in real time.',
      },
    ],
    guideSections: [
      {
        heading: 'Replace 5 Separate Tools With One Connected System',
        body: 'Growing businesses often juggle separate tools for billing, Excel stock sheets, attendance registers, and WhatsApp approvals—leading to mismatched numbers. Pyrow Cloud ERP connects every department so a single purchase or sale updates stock, accounts, and reports automatically.',
        highlights: [
          'Live stock visibility across every shop, branch, and godown',
          'Built-in staff task tracking, attendance, and monthly payslips',
          'Custom reports tailored to how your business actually operates',
        ],
      },
      {
        heading: 'Grows Smoothly as You Add More Branches',
        body: 'Whether you run 2 outlets today or expand to 20 branches across Tamil Nadu and Puducherry, adding a new branch takes minutes without buying new servers.',
      },
    ],
    faqs: [
      {
        q: 'Can the ERP be customized to our specific business workflow?',
        a: 'Yes. Pyrow builds modular ERP workflows tailored to your approval rules, branch hierarchy, inventory units, and custom reports.',
      },
      {
        q: 'How long does implementation and staff onboarding take?',
        a: 'Core ERP modules go live within 2 to 4 weeks, complete with data migration, staff training, and dedicated support.',
      },
    ],
  },
  {
    slug: 'pyrow-assist',
    name: 'Pyrow Assist',
    shortName: '24/7 AI Assistant',
    readTime: '4 min guide',
    tagline: '24/7 WhatsApp & Website Assistant That Replies and Books Customers Automatically',
    summary:
      'Friendly 24/7 smart chat assistant for WhatsApp, your website, and Instagram DMs—answering customer questions, sharing pricing, and booking appointments automatically even after business hours.',
    category: 'BusinessApplication',
    startingPrice: '₹2,499 / month',
    idealFor: [
      'Clinics, Hospitals & Diagnostic Centers',
      'Salons, Spas & Coaching Academies',
      'Showrooms, Real Estate & Service Agencies',
      'E-Commerce & Retail Support Teams',
    ],
    features: [
      'Instant replies on WhatsApp, Website Chat & Instagram DMs 24/7',
      'Automatic appointment booking and calendar reminders',
      'Multilingual support in English, Tamil, Hindi & more',
      'Saves every enquiry directly into your CRM lead list',
      'Official WhatsApp Business API & Green Tick setup support',
      'Hands over complex chats smoothly to your human staff anytime',
    ],
    howItWorks: [
      { step: 'Step 01', title: 'Add Your Business Info', detail: 'Share your services, prices, timings, and common customer questions.' },
      { step: 'Step 02', title: 'Connect WhatsApp & Site', detail: 'Link your official WhatsApp Business number and website chat widget.' },
      { step: 'Step 03', title: 'Auto-Reply & Book 24/7', detail: 'Customers get helpful, natural replies and book slots in seconds.' },
      { step: 'Step 04', title: 'Review Leads & Bookings', detail: 'Your team sees every confirmed booking and hot lead every morning.' },
    ],
    guideSections: [
      {
        heading: 'Never Lose a Night-Time or Busy-Hour Enquiry Again',
        body: 'Most customers message businesses on WhatsApp after 7 PM or during busy weekends. If nobody replies within 10 minutes, they call the next shop. Pyrow Assist replies politely in seconds, answers price questions, and books their visit.',
        highlights: [
          'Replies in under 2 seconds, day or night',
          'Speaks clearly in English and Tamil',
          'Saves staff hours spent answering the same questions repeatedly',
        ],
      },
    ],
    faqs: [
      { q: 'Will the replies sound robotic?', a: 'No. We train the assistant on your real tone, pricing, and polite greetings so customers feel like they are chatting with a helpful staff member.' },
      { q: 'Can a human staff member take over the chat?', a: 'Yes, anytime with a single click from your dashboard.' },
    ],
  },
  {
    slug: 'contentflow-ai',
    name: 'ContentFlow AI',
    shortName: 'Auto Social Marketing',
    readTime: '3 min guide',
    tagline: 'Create & Schedule Social Media Posts, Posters & Blogs From One Idea',
    summary:
      'Turn one simple product note or photo into ready-to-post Instagram, Facebook, LinkedIn, and blog updates—complete with captions, hashtags, and a monthly publishing calendar.',
    category: 'BusinessApplication',
    startingPrice: '₹1,999 / month',
    idealFor: [
      'Retail Brands, Boutiques & Restaurants',
      'Marketing Agencies & Freelancers',
      'B2B Service Companies & Consultants',
      'Multi-Branch Businesses Running Weekly Offers',
    ],
    features: [
      'Writes tailored posts for Instagram, Facebook, LinkedIn & X from one prompt',
      'Remembers your brand colors, tone, and offer style',
      'Monthly visual content calendar with scheduled auto-posting',
      'Built-in creative generation & image resizing for stories/feeds',
      'Tracks published posts and engagement in one place',
    ],
    howItWorks: [
      { step: 'Step 01', title: 'Enter Product or Offer', detail: 'Type a short line about your new product, festival offer, or tip.' },
      { step: 'Step 02', title: 'Generate Posts & Visuals', detail: 'Get platform-ready captions, hashtags, and matching graphics.' },
      { step: 'Step 03', title: 'Approve in One Click', detail: 'Edit any word if needed and approve for your calendar.' },
      { step: 'Step 04', title: 'Auto-Publish on Schedule', detail: 'Posts go live automatically across your social channels.' },
    ],
    guideSections: [
      {
        heading: 'Stay Active on Social Media Every Week Without Hiring a Big Team',
        body: 'Consistency wins attention on Instagram, Facebook, and LinkedIn, but busy owners rarely have time to write captions and design posts daily. ContentFlow AI turns 10 minutes of planning into a full month of professional posts.',
      },
    ],
    faqs: [
      { q: 'Can we edit captions before they publish?', a: 'Yes. Everything goes into a preview calendar where you can edit or reschedule any post.' },
      { q: 'Does it support Tamil and English posts?', a: 'Yes, it generates clean English and Tamil marketing copy.' },
    ],
  },
  {
    slug: 'zaloon-suite',
    name: 'Pyrow Zaloon Suite',
    shortName: 'Salons & Spas',
    readTime: '4 min guide',
    tagline: 'Appointment Booking, Chair Billing & Staff Commissions for Salons & Spas',
    summary:
      'Complete salon and spa management software—handling stylist appointments, WhatsApp reminders to stop no-shows, service packages, GST billing, and automatic staff commission calculation.',
    category: 'BusinessApplication',
    startingPrice: '₹1,499 / month',
    idealFor: [
      'Hair & Beauty Salons',
      'Spas, Wellness & Massage Centers',
      'Nail Studios & Bridal Makeup Artists',
      'Multi-Branch Grooming Chains',
    ],
    features: [
      'Stylist & chair calendar booking for walk-ins and online guests',
      'Automatic WhatsApp booking confirmations & reminder alerts',
      'Prepaid membership cards, bridal packages & wallet balances',
      'Automatic daily stylist commission & tip calculation',
      'Fast counter POS billing with product + service split',
    ],
    howItWorks: [
      { step: 'Step 01', title: 'Add Services & Stylists', detail: 'Load your haircut, facial, spa menu, and stylist commission rules.' },
      { step: 'Step 02', title: 'Book Appointments Easily', detail: 'Schedule walk-ins or phone bookings on a clear chair timeline.' },
      { step: 'Step 03', title: 'Send Auto Reminders', detail: 'Clients get automatic WhatsApp reminders so chairs never sit empty.' },
      { step: 'Step 04', title: 'Bill & Pay Commissions', detail: 'Print clean bills and view exact staff commissions at closing time.' },
    ],
    guideSections: [
      {
        heading: 'Eliminate Missed Appointments & Manual Commission Maths',
        body: 'Empty chairs cost salons money, and calculating stylist percentages at night takes hours. Zaloon Suite sends polite WhatsApp reminders automatically and calculates every stylist’s daily earnings accurately.',
      },
    ],
    faqs: [
      { q: 'Can clients track package sessions remaining?', a: 'Yes. Every package visit automatically deducts sessions and shows remaining balance on the receipt.' },
    ],
  },
  {
    slug: 'zwash-autocare',
    name: 'Pyrow Zwash AutoCare',
    shortName: 'Car Wash & Workshops',
    readTime: '4 min guide',
    tagline: 'Digital Vehicle Job Cards, Bay Tracking & Ready-for-Pickup WhatsApp Alerts',
    summary:
      'Dedicated workshop and detailing software—create tablet job cards with vehicle photos, assign wash/detailing bays, track spare parts, and send automatic "Vehicle Ready" WhatsApp messages.',
    category: 'BusinessApplication',
    startingPrice: '₹1,499 / month',
    idealFor: [
      'Car Wash & Foam Detailing Studios',
      'Ceramic Coating & PPF Workshops',
      'Two-Wheeler & Four-Wheeler Service Centers',
      'Multi-Bay Auto Care Franchises',
    ],
    features: [
      'Digital vehicle check-in job cards with scratch/dent photo proof',
      'Live bay & technician timer tracking',
      'Automatic "Vehicle Ready for Pickup" WhatsApp notifications',
      'Spare parts & chemical consumption tracking linked to bills',
      'Service history by vehicle registration number',
    ],
    howItWorks: [
      { step: 'Step 01', title: 'Snap Vehicle Photos', detail: 'Record vehicle number, customer phone, and pre-existing condition photos in 30 seconds.' },
      { step: 'Step 02', title: 'Assign Bay & Technician', detail: 'Track wash, interior, or coating progress live.' },
      { step: 'Step 03', title: 'Send Ready Alert', detail: 'One click sends a polite WhatsApp pickup message with the bill.' },
      { step: 'Step 04', title: 'Grow Repeat Visits', detail: 'Automatic 6-month service or coating maintenance reminders.' },
    ],
    guideSections: [
      {
        heading: 'Protect Your Workshop With Photo Job Cards & Fast Billing',
        body: 'Recording vehicle condition photos before work starts prevents customer disputes, while live bay tracking lets your front desk handle more cars per day smoothly.',
      },
    ],
    faqs: [
      { q: 'Does it work on Android tablets at the wash bay?', a: 'Yes. Supervisors can create job cards and upload photos right from any Android tablet or phone.' },
    ],
  },
  {
    slug: 'zlms-academy',
    name: 'Pyrow ZLMS Academy',
    shortName: 'Schools & Coaching',
    readTime: '4 min guide',
    tagline: 'Admissions, Digital Fee Billing, Online Tests & Parent Updates in One Place',
    summary:
      'Easy school and coaching institute software—manage student admissions, send automatic fee due reminders with UPI payment links, run online tests, and keep parents updated.',
    category: 'EducationApplication',
    startingPrice: '₹2,499 / month',
    idealFor: [
      'Schools & Matriculation Campuses',
      'NEET / JEE / Competitive Coaching Centers',
      'Skill Training & Computer Institutes',
      'Music, Sports & Tuition Academies',
    ],
    features: [
      'Digital student admissions & ID card generation',
      'Fee installment schedules with automatic WhatsApp fee reminders',
      'Online MCQ & descriptive exams with instant scorecards',
      'Daily attendance & parent progress notifications',
      'Recorded video lessons & study material library',
    ],
    howItWorks: [
      { step: 'Step 01', title: 'Import Student Batches', detail: 'Upload students, classes, and fee plans cleanly.' },
      { step: 'Step 02', title: 'Collect Fees Online/Offline', detail: 'Accept UPI/cash fees and issue instant digital receipts.' },
      { step: 'Step 03', title: 'Run Attendance & Tests', detail: 'Mark daily attendance and publish test marks in minutes.' },
      { step: 'Step 04', title: 'Keep Parents Informed', detail: 'Parents view attendance, marks, and fee receipts anytime.' },
    ],
    guideSections: [
      {
        heading: 'Make Fee Collection & Parent Communication Effortless',
        body: 'Chasing overdue tuition fees and printing paper receipts wastes admin hours. ZLMS Academy automates fee reminders and gives parents a clean portal for receipts, attendance, and exam results.',
      },
    ],
    faqs: [
      { q: 'Can students take online practice tests on their phones?', a: 'Yes. Students can take timed tests from any mobile browser or app and see instant results.' },
    ],
  },
];

export const CORE_REGIONAL_PRODUCTS = MAIN_PRODUCTS.filter((p) =>
  ['pos-software', 'billing-software', 'crm-software', 'erp-software'].includes(p.slug)
);

export const MAIN_SERVICES: MainServiceInfo[] = [
  {
    slug: 'website-development',
    name: 'Website Development',
    shortName: 'Business Websites',
    readTime: '4 min guide',
    tagline: 'Fast, Mobile-Friendly Websites & Online Stores That Bring Enquiries',
    summary:
      'Custom business websites, landing pages, and e-commerce stores designed to load fast on mobile phones, rank on Google Search, and turn visitors into WhatsApp and call enquiries.',
    startingPrice: '₹15,000 onwards',
    idealFor: [
      'Shops, Showrooms & Local Businesses',
      'Hospitals, Clinics & Educational Institutes',
      'Manufacturers, Builders & Service Companies',
      'E-Commerce Brands & D2C Sellers',
    ],
    features: [
      'Mobile-first design that looks great on every phone and laptop',
      'Direct WhatsApp chat, call button, and enquiry form integration',
      'Google-friendly structure with fast loading speed and SSL security',
      'Easy admin panel to update photos, prices, or blogs anytime',
      'Payment gateway integration (UPI, Cards, NetBanking) for online stores',
      '100% ownership of your domain, code, and content',
    ],
    howItWorks: [
      { step: 'Step 01', title: 'Plan Pages & Content', detail: 'We finalize your pages, services, photos, and what customers should see first.' },
      { step: 'Step 02', title: 'Custom Visual Design', detail: 'We craft a clean, modern layout matching your brand colors and logo.' },
      { step: 'Step 03', title: 'Build & Speed Test', detail: 'We develop the site, connect WhatsApp/forms, and optimize for fast mobile loading.' },
      { step: 'Step 04', title: 'Go Live on Google', detail: 'We connect your domain, submit your sitemap to Google Search, and train your team.' },
    ],
    guideSections: [
      {
        heading: 'A Website Should Bring Customers—Not Just Sit Online',
        body: 'Many business websites look outdated or take too long to open on mobile data, causing visitors to leave in 3 seconds. We build clean, fast websites with clear buttons so customers can immediately call you, message on WhatsApp, or request a quote.',
        highlights: [
          'Opens quickly even on 4G mobile connections',
          'Built-in enquiry alerts sent straight to your email & WhatsApp',
          'Structured cleanly so Google Search understands your services and city',
        ],
      },
    ],
    faqs: [
      { q: 'How long does it take to launch a business website?', a: 'Most company websites go live within 10 to 18 days, while full e-commerce stores take 3 to 4 weeks.' },
      { q: 'Do I own my website and domain completely?', a: 'Yes, 100%. Everything is registered and handed over in your company name with zero lock-in.' },
    ],
  },
  {
    slug: 'mobile-app-development',
    name: 'Mobile App Development',
    shortName: 'Android & iOS Apps',
    readTime: '4 min guide',
    tagline: 'Easy-to-Use Android & iOS Apps for Customers, Delivery & Field Staff',
    summary:
      'Custom Android and iOS mobile apps for customer ordering, booking, delivery tracking, field sales staff, and loyalty programs—connected live to your admin panel.',
    startingPrice: '₹45,000 onwards',
    idealFor: [
      'Grocery, Food & Pharmacy Delivery Brands',
      'Clinics, Salons & Appointment Businesses',
      'Field Sales & Service Technician Teams',
      'Schools, Coaching Centers & Communities',
    ],
    features: [
      'Single codebase for both Google Play Store (Android) & Apple App Store (iOS)',
      'Instant OTP login, push notifications, and live order/booking status',
      'Built-in UPI/Razorpay online payments and digital invoices',
      'Real-time web admin dashboard to manage orders, users, and offers',
      'Offline-ready forms for field staff working in low-network areas',
      'Play Store & App Store publishing support included',
    ],
    howItWorks: [
      { step: 'Step 01', title: 'App Flow & Screens', detail: 'We map every screen your customer or staff member will tap through.' },
      { step: 'Step 02', title: 'Interactive Prototype', detail: 'Preview the app screens and design before full development begins.' },
      { step: 'Step 03', title: 'Build App & Admin Panel', detail: 'We develop the mobile app alongside a live web admin dashboard.' },
      { step: 'Step 04', title: 'Store Launch & Updates', detail: 'We handle Play Store & App Store submission and ongoing maintenance.' },
    ],
    guideSections: [
      {
        heading: 'Put Your Business Right Inside Your Customer’s Phone',
        body: 'Whether you want customers to reorder groceries in 2 taps, book clinic slots without calling, or track your delivery boys live—a dedicated mobile app builds repeat business and saves hours of phone coordination.',
        highlights: [
          'Free push notifications for offers and order updates',
          'Seamless UPI checkout with automatic order receipts',
          'Synced in real time with your billing and admin system',
        ],
      },
    ],
    faqs: [
      { q: 'Will the app work on both Android and iPhone?', a: 'Yes. We build cross-platform apps so both Android and iOS users get a smooth, fast experience.' },
      { q: 'Do you help publish on Google Play Store and Apple App Store?', a: 'Yes, we guide account setup and manage the complete app store submission process.' },
    ],
  },
  {
    slug: 'digital-marketing',
    name: 'Digital Marketing',
    shortName: 'Online Growth',
    readTime: '4 min guide',
    tagline: 'Bring Daily Enquiries & Walk-In Customers Through Targeted Campaigns',
    summary:
      'Complete online marketing combining Google Search, Instagram & Facebook Ads, WhatsApp follow-ups, and local visibility to bring steady, measurable customer enquiries.',
    startingPrice: '₹12,000 / month',
    idealFor: [
      'Retail Showrooms & Local Service Businesses',
      'Hospitals, Dental Clinics & Wellness Centers',
      'Real Estate, Builders & Educational Institutes',
      'E-Commerce & Regional Brands',
    ],
    features: [
      'Complete monthly campaign planning across Google, Instagram & Facebook',
      'High-converting ad creatives, reels, and clear local-language copy',
      'Lead-form & WhatsApp click-to-chat tracking so you count real enquiries',
      'Google Business Profile (Maps) optimization for local searches',
      'Monthly ROI report in plain numbers—spend, leads, and cost per enquiry',
      'Zero fake followers or vanity metrics—focused purely on sales & calls',
    ],
    howItWorks: [
      { step: 'Step 01', title: 'Audit & Target Audience', detail: 'We identify your best-selling products and the exact towns/radius to target.' },
      { step: 'Step 02', title: 'Creatives & Offer Setup', detail: 'We design scroll-stopping ad visuals and set up WhatsApp/call landing pages.' },
      { step: 'Step 03', title: 'Launch & Daily Tuning', detail: 'We launch ads and optimize budgets weekly based on which ads bring real calls.' },
      { step: 'Step 04', title: 'Clear Monthly Report', detail: 'Review exact enquiry counts, phone calls, and ad spend return every month.' },
    ],
    guideSections: [
      {
        heading: 'Spend Ad Money Only Where Real Customers Come From',
        body: 'Boosting random posts wastes money. We target people actively searching for your product or living within your service area, sending them straight to your WhatsApp or phone call button with clear offers.',
        highlights: [
          'Clear tracking of every call, form, and WhatsApp enquiry',
          'City & radius targeting for Puducherry, Karaikal & Tamil Nadu',
          'Weekly ad optimization so budget is never wasted on wrong clicks',
        ],
      },
    ],
    faqs: [
      { q: 'How soon can we start getting customer enquiries?', a: 'Google and Meta ad campaigns typically start generating calls and WhatsApp enquiries within the first 3 to 7 days of launch.' },
      { q: 'Do we get clear reports on how our budget is spent?', a: 'Yes. You see exact ad spend, clicks, enquiries, and cost per lead in simple monthly reports.' },
    ],
  },
  {
    slug: 'local-seo',
    name: 'Local SEO',
    shortName: 'Google Maps & Search',
    readTime: '4 min guide',
    tagline: 'Rank Higher on Google Search & Google Maps in Your City',
    summary:
      'Get found at the top when local customers search on Google or Google Maps for your shop, clinic, service, or software—without paying for every single click.',
    startingPrice: '₹8,000 / month',
    idealFor: [
      'Shops, Restaurants & Hotels',
      'Clinics, Labs & Service Centers',
      'B2B Suppliers & Regional Distributors',
      'Multi-Branch Businesses Across Cities',
    ],
    features: [
      'Google Business Profile (Maps) complete optimization & weekly updates',
      'City-specific website pages targeting local search keywords',
      'Review generation workflow to grow authentic 5-star customer ratings',
      'Clean business directory listings with consistent phone & address',
      'Technical speed, mobile usability, and Google Search Console setup',
      'Monthly keyword ranking and Google Maps call/direction reports',
    ],
    howItWorks: [
      { step: 'Step 01', title: 'Keyword & Maps Audit', detail: 'Check what local buyers search in your city and where competitors currently rank.' },
      { step: 'Step 02', title: 'Profile & Page Setup', detail: 'Optimize your Google Business Profile, website titles, and local service pages.' },
      { step: 'Step 03', title: 'Reviews & Local Signals', detail: 'Build steady customer reviews, local citations, and helpful regional guides.' },
      { step: 'Step 04', title: 'Track Calls & Map Clicks', detail: 'Measure growth in Google Search impressions, website visits, and direction taps.' },
    ],
    guideSections: [
      {
        heading: 'Be the First Business Customers See on Google Maps',
        body: 'When someone nearby searches "best supermarket near me" or "billing software in Karaikal", Google shows the top 3 Map results first. Local SEO puts your business in front of ready-to-buy customers every day.',
        highlights: [
          'Free ongoing traffic from Google Search & Maps',
          'Higher trust through verified photos, services & 5-star reviews',
          'More direct phone calls and showroom walk-ins',
        ],
      },
    ],
    faqs: [
      { q: 'How long does Local SEO take to show results?', a: 'Google Maps improvements often appear in 3 to 6 weeks, while organic website rankings build steadily over 2 to 4 months.' },
      { q: 'Can you help us rank in nearby towns too?', a: 'Yes. We create structured city and service pages so customers in neighboring towns also find your business.' },
    ],
  },
  {
    slug: 'google-ads',
    name: 'Google Ads',
    shortName: 'Search & YouTube Ads',
    readTime: '3 min guide',
    tagline: 'Show Up First on Google When Buyers Search for What You Sell',
    summary:
      'High-intent Google Search, Call-Only, and YouTube ad campaigns designed to capture customers the exact moment they search for your product or service.',
    startingPrice: '₹10,000 / month + ad budget',
    idealFor: [
      'B2B Machinery, Software & Service Providers',
      'Hospitals, Clinics & Diagnostic Centers',
      'Coaching, Colleges & Career Institutes',
      'Home Services, Interiors & Real Estate',
    ],
    features: [
      'Keyword research targeting buyers ready to call or book',
      'Negative keyword filtering to block irrelevant, money-wasting searches',
      'Dedicated high-converting landing page or Call-Only campaign setup',
      'Geo-fencing for specific cities, districts, or 10km store radius',
      'Conversion tracking for phone calls, forms, and WhatsApp clicks',
      'Weekly bid optimization to lower your cost per enquiry',
    ],
    howItWorks: [
      { step: 'Step 01', title: 'Buyer Keyword Selection', detail: 'Pick high-intent search phrases people type when ready to buy.' },
      { step: 'Step 02', title: 'Ad Copy & Call Setup', detail: 'Write clear ads showing your offer, city, and direct call/WhatsApp button.' },
      { step: 'Step 03', title: 'Filter Bad Clicks', detail: 'Add negative keywords daily so budget goes only to genuine buyers.' },
      { step: 'Step 04', title: 'Scale Winning Ads', detail: 'Put more budget into the keywords bringing the lowest-cost leads.' },
    ],
    guideSections: [
      {
        heading: 'Reach Customers Who Are Already Looking to Buy',
        body: 'Unlike social feeds where people are just browsing, Google Search captures people actively typing what they need right now. With proper keyword filtering and location targeting, Google Ads delivers fast, high-quality phone enquiries.',
        highlights: [
          'Appear at the top of Google Search on Day 1',
          'Pay only when someone clicks your ad or calls your number',
          'Control exact daily budget and target cities',
        ],
      },
    ],
    faqs: [
      { q: 'Is there a minimum ad budget for Google Ads?', a: 'You control your Google ad spend directly—most local businesses start comfortably with ₹500 to ₹1,500 per day.' },
      { q: 'Do I pay Google directly?', a: 'Yes, your ad budget goes transparently into your own Google Ads account.' },
    ],
  },
  {
    slug: 'social-media-marketing',
    name: 'Social Media Marketing',
    shortName: 'Instagram & Facebook',
    readTime: '3 min guide',
    tagline: 'Professional Reels, Posts & Meta Ads That Build Trust and Sales',
    summary:
      'Consistent Instagram, Facebook, and LinkedIn content creation paired with targeted Meta Lead Ads so your brand stays visible, trusted, and generates daily DM/WhatsApp enquiries.',
    startingPrice: '₹12,000 / month',
    idealFor: [
      'Boutiques, Jewellery & Fashion Brands',
      'Restaurants, Cafes & Hospitality',
      'Clinics, Salons, Gyms & Studios',
      'Growing Regional Brands & Startups',
    ],
    features: [
      'Monthly content calendar with custom posters, carousels & short reels',
      'Consistent posting across Instagram, Facebook & LinkedIn',
      'Meta Lead Ads & Click-to-WhatsApp campaigns for local reach',
      'Clear brand colors, typography & professional visual identity',
      'Festival, seasonal offer & product launch creatives',
      'Monthly reach, engagement & enquiry summary report',
    ],
    howItWorks: [
      { step: 'Step 01', title: 'Brand Style & Calendar', detail: 'Define your visual look and plan 12–20 posts/reels for the month.' },
      { step: 'Step 02', title: 'Design & Captions', detail: 'Our designers create crisp creatives and clear captions with call-to-action.' },
      { step: 'Step 03', title: 'Consistent Publishing', detail: 'Posts go live on schedule and targeted ads boost top offers to local buyers.' },
      { step: 'Step 04', title: 'Enquiry & Growth Review', detail: 'Track DMs, WhatsApp leads, and audience growth each month.' },
    ],
    guideSections: [
      {
        heading: 'Look Professional Every Day Without Spending Hours Designing',
        body: 'Today, customers check your Instagram and Facebook page before calling or visiting your store. Active, well-designed posts build instant credibility and keep your offers top-of-mind across your city.',
        highlights: [
          'Professional designs tailored to your brand',
          'Targeted local ads to reach new customers in your city',
          'Direct WhatsApp & DM lead generation',
        ],
      },
    ],
    faqs: [
      { q: 'Do we get to review designs before they are posted?', a: 'Yes, we share the content batch for your quick approval before scheduling.' },
      { q: 'Can you create Tamil + English creatives?', a: 'Yes! We design clean English, Tamil, or bilingual creatives depending on your audience.' },
    ],
  },
  {
    slug: 'social-media-management',
    name: 'Social Media Management',
    shortName: 'Instagram, FB & LinkedIn',
    readTime: '3 min guide',
    tagline: 'Daily Posts, Reels & Community Replies That Keep Your Brand Active',
    summary:
      'Done-for-you social media management across Instagram, Facebook, LinkedIn, and X—planning monthly calendars, designing creatives, replying to DMs, and growing local followers.',
    startingPrice: '₹12,000 / month',
    idealFor: ['Shops, Restaurants & Cafes', 'Clinics, Salons & Gyms', 'B2B Firms & Consultants', 'Regional D2C Brands'],
    features: [
      'Monthly content calendar planned around festivals and offers',
      'Custom graphic posters, carousels & short video reels',
      'Consistent posting across Instagram, Facebook & LinkedIn',
      'DM & comment response guidance to convert enquiries',
      'Monthly reach, engagement & follower growth report',
    ],
    howItWorks: [
      { step: 'Step 01', title: 'Brand Style Setup', detail: 'Lock your logo, colors, and language preference (English/Tamil).' },
      { step: 'Step 02', title: 'Monthly Content Batch', detail: 'Review and approve your full month of creatives in minutes.' },
      { step: 'Step 03', title: 'Scheduled Publishing', detail: 'Posts go live at peak times when your local customers are active.' },
      { step: 'Step 04', title: 'Monthly Review', detail: 'See which posts brought the most profile visits, calls, and DMs.' },
    ],
    guideSections: [
      {
        heading: 'Stay Consistent Online Without Spending Hours Designing',
        body: 'Customers judge your business by how active and trustworthy your Instagram and Facebook pages look today. We handle the complete creative calendar so you can focus on serving customers.',
      },
    ],
    faqs: [
      { q: 'How many posts per month are included?', a: 'Plans typically include 12 to 24 custom posts/reels per month tailored to your business.' },
    ],
  },
  {
    slug: 'ad-campaign-management',
    name: 'Ad Campaign Management',
    shortName: 'Meta & Multi-Channel Ads',
    readTime: '4 min guide',
    tagline: 'Targeted Instagram, Facebook & Google Ads Built for Real Calls and Sales',
    summary:
      'End-to-end paid ad management across Instagram, Facebook, and Google—creating clear offer ads, filtering audiences by city/radius, and sending ready buyers straight to your WhatsApp or phone.',
    startingPrice: '₹12,000 / month + ad spend',
    idealFor: ['Showrooms & Retail Offers', 'Real Estate & Builders', 'Clinics & Coaching Centers', 'E-Commerce Stores'],
    features: [
      'Offer-focused ad copy and scroll-stopping creatives',
      'City & kilometer radius targeting around your shop or service area',
      'Click-to-WhatsApp, Lead Form & Call-Only ad setups',
      'Weekly budget optimization to drop cost per enquiry',
      'Clear monthly report showing spend, leads, and sales impact',
    ],
    howItWorks: [
      { step: 'Step 01', title: 'Pick Best Offer', detail: 'Choose your highest-demand product or service offer to promote.' },
      { step: 'Step 02', title: 'Build Ads & Tracking', detail: 'Design visuals and connect WhatsApp/call tracking.' },
      { step: 'Step 03', title: 'Launch & Test', detail: 'Run multiple ad variations and keep only the lowest-cost winners.' },
      { step: 'Step 04', title: 'Scale Winning Ads', detail: 'Increase enquiries steadily without wasting daily budget.' },
    ],
    guideSections: [
      {
        heading: 'Stop Boosting Random Posts—Run Targeted Offer Campaigns',
        body: 'Clicking "Boost Post" often shows your ad to people who never buy. Structured ad campaigns target real local buyers and connect directly to your WhatsApp or lead form.',
      },
    ],
    faqs: [
      { q: 'How quickly do enquiries start?', a: 'Most Meta and Google campaigns start generating calls and WhatsApp messages within 3 to 5 days.' },
    ],
  },
  {
    slug: 'content-marketing',
    name: 'Content Marketing',
    shortName: 'Blogs, Guides & Copy',
    readTime: '3 min guide',
    tagline: 'Helpful Articles, Case Studies & Videos That Make Customers Trust You',
    summary:
      'Clear, helpful blogs, product guides, and customer stories that answer buyer questions, rank on Google Search, and build long-term trust in your brand.',
    startingPrice: '₹10,000 / month',
    idealFor: ['B2B Companies & Software', 'Hospitals, Clinics & Wellness', 'Education & Training Brands', 'Home & Commercial Services'],
    features: [
      'SEO-structured product and service guides in plain language',
      'Customer case studies showing real before/after results',
      'Email newsletters and WhatsApp broadcast updates',
      'Easy-to-read landing page copy that boosts conversions',
    ],
    howItWorks: [
      { step: 'Step 01', title: 'Topic Research', detail: 'List the exact questions your customers ask before buying.' },
      { step: 'Step 02', title: 'Write Clear Guides', detail: 'Draft helpful, jargon-free articles with clear examples.' },
      { step: 'Step 03', title: 'Publish & Share', detail: 'Post on your website blog, LinkedIn, and WhatsApp.' },
      { step: 'Step 04', title: 'Track Google Traffic', detail: 'Watch free organic search visits and enquiries grow monthly.' },
    ],
    guideSections: [
      {
        heading: 'Educate Buyers Before They Even Call You',
        body: 'When a prospect reads a clear guide or local case study on your website, they already trust your expertise when they pick up the phone.',
      },
    ],
    faqs: [
      { q: 'Do helpful blogs really bring Google leads?', a: 'Yes. Answering real buyer questions is one of the safest, longest-lasting ways to rank on Google.' },
    ],
  },
  {
    slug: 'ecommerce-web-design',
    name: 'E-commerce & Web Design',
    shortName: 'Online Stores & Websites',
    readTime: '4 min guide',
    tagline: 'Fast Online Stores With Cart, UPI Checkout & Order Tracking',
    summary:
      'Complete online store and business website design—making it effortless for customers to browse your catalog on mobile, pay via UPI/cards, and receive instant WhatsApp order updates.',
    startingPrice: '₹25,000 onwards',
    idealFor: ['Clothing, Jewellery & Boutiques', 'Grocery, Bakery & Food Brands', 'Electronics & Specialty Retail', 'D2C Consumer Brands'],
    features: [
      'Clean product catalog with categories, sizes, and offers',
      'Instant UPI, Card & NetBanking checkout (Razorpay/Cashfree)',
      'Live order dashboard with invoice printing & shipping status',
      'Automatic WhatsApp order confirmation messages',
      'Fast mobile loading so shoppers never drop off at checkout',
    ],
    howItWorks: [
      { step: 'Step 01', title: 'Catalog & Design', detail: 'Upload products, photos, prices, and delivery rules.' },
      { step: 'Step 02', title: 'Payment & Shipping', detail: 'Connect UPI/card gateway and delivery/courier charges.' },
      { step: 'Step 03', title: 'Test Checkout', detail: 'Verify mobile shopping, coupons, and GST order invoices.' },
      { step: 'Step 04', title: 'Launch & Promote', detail: 'Connect Instagram Shop & Google Shopping to drive daily orders.' },
    ],
    guideSections: [
      {
        heading: 'Sell 24/7 Without Paying Marketplace Commissions',
        body: 'Having your own online store lets repeat customers buy directly from you with zero middleman fees, while every order syncs with your billing and WhatsApp.',
      },
    ],
    faqs: [
      { q: 'Can customers pay using Google Pay / PhonePe UPI?', a: 'Yes, instant UPI QR and app-intent checkout are built right in.' },
    ],
  },
  {
    slug: 'seo-search-engine-optimization',
    name: 'Search Engine Optimization (SEO)',
    shortName: 'Google Organic Ranking',
    readTime: '4 min guide',
    tagline: 'Rank Your Website Higher on Google Search for Free Long-Term Leads',
    summary:
      'Complete on-page, technical, and local SEO—fixing site speed, titles, sitemaps, and regional pages so your business appears naturally when buyers search on Google.',
    startingPrice: '₹10,000 / month',
    idealFor: ['Software & B2B Services', 'Multi-City Shops & Clinics', 'E-Commerce Stores', 'Real Estate & Education'],
    features: [
      'Keyword research for high-buying-intent local & national searches',
      'Clean page titles, meta descriptions & Google schema setup',
      'Site speed & mobile usability optimization',
      'Automated XML sitemap & Google Search Console indexing',
      'Monthly keyword ranking & traffic growth reports',
    ],
    howItWorks: [
      { step: 'Step 01', title: 'Site & Speed Audit', detail: 'Find and fix any errors blocking Google from indexing your pages.' },
      { step: 'Step 02', title: 'Page Optimization', detail: 'Refine headings, descriptions, and internal links cleanly.' },
      { step: 'Step 03', title: 'Regional & Topic Pages', detail: 'Build helpful city and product pages matching real searches.' },
      { step: 'Step 04', title: 'Monitor Rankings', detail: 'Track clicks, impressions, and enquiries via Google Search Console.' },
    ],
    guideSections: [
      {
        heading: 'Build Free, Compounding Traffic Month After Month',
        body: 'Ads stop bringing leads the day you pause spending. Proper SEO turns your website into a permanent lead-generation asset on Google.',
      },
    ],
    faqs: [
      { q: 'Do you follow safe Google guidelines?', a: 'Yes—100% clean, helpful content and proper technical structure with zero spam shortcuts.' },
    ],
  },
  {
    slug: 'linkedin-ads',
    name: 'LinkedIn Ads',
    shortName: 'B2B Decision Makers',
    readTime: '3 min guide',
    tagline: 'Reach Business Owners, Founders & Corporate Buyers Directly on LinkedIn',
    summary:
      'Precision B2B LinkedIn ad campaigns targeting company founders, HR heads, procurement managers, and decision makers by job title, industry, and city.',
    startingPrice: '₹15,000 / month + ad spend',
    idealFor: ['B2B Software & SaaS Companies', 'Industrial Manufacturers & Suppliers', 'Corporate Training & HR Services', 'Commercial Real Estate'],
    features: [
      'Exact targeting by job title, company size, and industry',
      'One-tap LinkedIn Lead Gen Forms with verified work emails',
      'Thought-leadership & case-study sponsored posts',
      'Retargeting website visitors with demo offers',
    ],
    howItWorks: [
      { step: 'Step 01', title: 'Define Ideal Buyer', detail: 'Select target industries, company sizes, and decision-maker roles.' },
      { step: 'Step 02', title: 'Craft B2B Offer', detail: 'Create a strong demo, audit, or case-study ad.' },
      { step: 'Step 03', title: 'Capture Verified Leads', detail: 'Prospects submit pre-filled work details in 2 taps.' },
      { step: 'Step 04', title: 'Sync to CRM', detail: 'Leads land directly in your CRM for fast sales follow-up.' },
    ],
    guideSections: [
      {
        heading: 'Get in Front of Corporate Buyers Without Cold Calling',
        body: 'When your product is built for companies, LinkedIn lets you show your solution directly to the exact manager or director who approves budgets.',
      },
    ],
    faqs: [
      { q: 'Is LinkedIn Ads good for local B2B in India?', a: 'Yes—especially for reaching HR, IT, and procurement heads in Chennai, Bengaluru, Coimbatore, and metro hubs.' },
    ],
  },
  {
    slug: 'chatgpt-ads-ai-advertising',
    name: 'ChatGPT Ads & AI Advertising',
    shortName: 'AI Search Visibility',
    readTime: '3 min guide',
    tagline: 'Get Your Brand Recommended Inside AI Assistants & Next-Gen Search',
    summary:
      'Prepare your website, structured data, and brand authority so AI assistants (ChatGPT, Gemini, Perplexity, Google AI Overviews) accurately recommend your business when buyers ask for solutions.',
    startingPrice: '₹12,000 / month',
    idealFor: ['Software & SaaS Brands', 'D2C & E-Commerce Stores', 'Multi-City Service Providers', 'Forward-Thinking Agencies'],
    features: [
      'Structured JSON-LD business & product data for AI crawlers',
      'Clear FAQ & comparison guides AI models cite directly',
      'Readiness for emerging sponsored placements in AI search',
      'Brand authority & verified directory citations',
    ],
    howItWorks: [
      { step: 'Step 01', title: 'AI Visibility Check', detail: 'Test what ChatGPT & Google AI currently say about your category.' },
      { step: 'Step 02', title: 'Structure Your Data', detail: 'Add clear schema markup, FAQs, and factual product guides.' },
      { step: 'Step 03', title: 'Publish Authority Guides', detail: 'Create clear answers that AI engines trust and cite.' },
      { step: 'Step 04', title: 'Track AI Referrals', detail: 'Monitor growing traffic arriving from AI search links.' },
    ],
    guideSections: [
      {
        heading: 'Be Ready as Customers Shift From Links to AI Answers',
        body: 'More buyers now ask ChatGPT or Google AI "which is the best billing software in Tamil Nadu?". Clear structured pages make sure your brand shows up in those answers.',
      },
    ],
    faqs: [
      { q: 'How does my website get cited by AI tools?', a: 'AI tools favor well-structured pages with clear headings, factual pricing/features, FAQs, and clean schema markup.' },
    ],
  },
  {
    slug: 'youtube-ads',
    name: 'YouTube Ads',
    shortName: 'Video & Local Reach',
    readTime: '3 min guide',
    tagline: 'Show Your Product Video to Local Buyers Before & During YouTube Videos',
    summary:
      'Targeted YouTube video ads reaching customers in your city or state—building strong local brand recall and driving clicks straight to your website or WhatsApp.',
    startingPrice: '₹10,000 / month + ad spend',
    idealFor: ['Showrooms, Jewellery & Furniture', 'Hospitals, Clinics & Colleges', 'Real Estate Projects', 'Consumer Apps & Launches'],
    features: [
      'Skippable & non-skippable video ad campaign setup',
      'Pinpoint city, district, language, and interest targeting',
      'Clear clickable call-to-action overlay on every video view',
      'Pay-per-view optimization so your budget stretches further',
    ],
    howItWorks: [
      { step: 'Step 01', title: 'Prep 15–30s Video', detail: 'Use your product demo or customer testimonial video with a clear hook.' },
      { step: 'Step 02', title: 'Target City & Language', detail: 'Show ads specifically to viewers in Puducherry, Karaikal, or Tamil Nadu.' },
      { step: 'Step 03', title: 'Add Action Button', detail: 'Link viewers directly to your WhatsApp, website, or booking form.' },
      { step: 'Step 04', title: 'Measure Views & Clicks', detail: 'Review views, click rate, and enquiries in plain numbers.' },
    ],
    guideSections: [
      {
        heading: 'TV-Like Reach in Your City at a Fraction of the Cost',
        body: 'Video builds instant trust—customers see your actual shop, team, or software in action, and you only pay when people watch or click.',
      },
    ],
    faqs: [
      { q: 'Can we run YouTube ads only in one district or city?', a: 'Yes, you can target a single town, district, or all of Tamil Nadu and Puducherry.' },
    ],
  },
  {
    slug: 'influencer-marketing',
    name: 'Influencer Marketing',
    shortName: 'Local Creators & Reels',
    readTime: '3 min guide',
    tagline: 'Partner With Trusted Tamil & Regional Creators to Drive Real Walk-Ins',
    summary:
      'End-to-end creator collaborations—matching your brand with genuine local Tamil and English Instagram/YouTube creators to showcase your store, restaurant, or product authentically.',
    startingPrice: 'Custom Campaign Budget',
    idealFor: ['Restaurants, Cafes & Bakeries', 'Fashion, Jewellery & Salons', 'New Store Launches', 'Consumer Products & Apps'],
    features: [
      'Vetted creator shortlist checked for real local audience (no fake followers)',
      'Clear script/talking-points brief so your offer stands out',
      'Coordination of shoot dates, deliverables & promo codes',
      'Rights to reuse top creator reels inside your own Meta ads',
    ],
    howItWorks: [
      { step: 'Step 01', title: 'Shortlist Real Creators', detail: 'Pick local food, lifestyle, or tech creators whose followers live in your city.' },
      { step: 'Step 02', title: 'Plan Hook & Offer', detail: 'Give creators a clear promo code or visit invite to track results.' },
      { step: 'Step 03', title: 'Publish Reels & Shorts', detail: 'Launch coordinated reels across Instagram and YouTube Shorts.' },
      { step: 'Step 04', title: 'Boost Top Reels', detail: 'Turn the best creator video into a paid local ad for extra reach.' },
    ],
    guideSections: [
      {
        heading: 'Word-of-Mouth Trust at City-Wide Scale',
        body: 'When a trusted local creator visits your showroom or demonstrates your app, thousands of nearby buyers immediately pay attention.',
      },
    ],
    faqs: [
      { q: 'How do you make sure creators have real local followers?', a: 'We check engagement quality, comment authenticity, and audience city/age insights before recommending any creator.' },
    ],
  },
  {
    slug: 'website-redesign',
    name: 'Website Redesign',
    shortName: 'Website Upgrade',
    readTime: '4 min guide',
    tagline: 'Turn Your Old, Slow Website Into a Fast, Modern Lead-Generating Machine',
    summary:
      'Complete visual refresh, mobile speed optimization, and cleaner navigation for outdated websites—without losing your existing Google rankings or domain authority.',
    startingPrice: '₹12,000 onwards',
    idealFor: [
      'Businesses With Old Desktop-Only Websites',
      'Companies Rebranding Their Logo & Look',
      'Slow Sites Losing Mobile Visitors',
      'Firms Getting Traffic But Few Enquiries',
    ],
    features: [
      'Modern, mobile-first layout that works smoothly on every phone',
      'Sub-second page speed & Core Web Vitals cleanup',
      'Safe URL redirect mapping so your old Google links never break',
      'Clear WhatsApp, call, and quote buttons placed where buyers look',
      'Updated SSL security, clean code, and easy content editing',
      'Fresh product/service showcase with real customer trust badges',
    ],
    howItWorks: [
      { step: 'Step 01', title: 'Audit Current Site', detail: 'We check what pages bring traffic today and what is slowing your site down.' },
      { step: 'Step 02', title: 'Modern UI Mockup', detail: 'We design a clean, trustworthy layout tailored to your brand and buyers.' },
      { step: 'Step 03', title: 'Build & Speed Tune', detail: 'We rebuild the pages cleanly and test loading speed on mobile networks.' },
      { step: 'Step 04', title: 'Safe Launch & Redirects', detail: 'We launch with 301 redirects so every existing Google link keeps working.' },
    ],
    guideSections: [
      {
        heading: 'Why Upgrading an Old Website Pays for Itself Quickly',
        body: 'Customers judge your business in the first 3 seconds of opening your website. If text is tiny on mobile, buttons are hard to tap, or pages take 8 seconds to load, buyers leave and call a competitor.',
        highlights: [
          'Keeps your existing Google rankings safe during the switch',
          'Higher WhatsApp & enquiry conversion from the same traffic',
          'Clean structure ready for Google Ads and Meta Ads',
        ],
      },
    ],
    faqs: [
      { q: 'Will redesigning my website hurt my current Google rankings?', a: 'No. We preserve your important URLs and set up proper redirects so Google transfers your existing ranking smoothly.' },
      { q: 'Can you keep my same domain and business emails?', a: 'Yes, your domain name and existing email accounts stay untouched.' },
    ],
  },
  {
    slug: 'website-maintenance',
    name: 'Website Maintenance',
    shortName: 'Site Care & Security',
    readTime: '3 min guide',
    tagline: 'Keep Your Website Fast, Backed Up, Secure & Always Up to Date',
    summary:
      'Monthly website care including automated daily backups, uptime monitoring, security patches, speed checks, and quick text/photo updates whenever your business needs them.',
    startingPrice: '₹2,500 / month',
    idealFor: [
      'Growing Businesses Without an In-House IT Team',
      'E-Commerce Stores That Cannot Afford Downtime',
      'Clinics, Schools & Service Firms Updating Offers Regularly',
      'WordPress, React & Custom Business Websites',
    ],
    features: [
      '24/7 uptime monitoring with instant alert & recovery',
      'Automated daily cloud backups stored safely off-server',
      'SSL certificate renewal, malware scanning & security patching',
      'Regular content, banner, price & product updates on request',
      'Broken link, form delivery & speed health checks every month',
      'Priority WhatsApp support from our engineering team',
    ],
    howItWorks: [
      { step: 'Step 01', title: 'Full Health Check', detail: 'We inspect hosting, SSL, backups, forms, and security vulnerabilities.' },
      { step: 'Step 02', title: 'Set Auto-Backups', detail: 'Daily backups and 24/7 uptime alerts are turned on immediately.' },
      { step: 'Step 03', title: 'Ongoing Care', detail: 'We apply security updates and fix small issues before they cause downtime.' },
      { step: 'Step 04', title: 'Quick Content Edits', detail: 'Send us new photos, offers, or text on WhatsApp and we update your site.' },
    ],
    guideSections: [
      {
        heading: 'Never Wake Up to a Hacked or Broken Website',
        body: 'Outdated plugins, expired SSL certificates, or broken enquiry forms silently cost businesses enquiries for weeks. Monthly maintenance keeps your site healthy, fast, and backed up every single day.',
      },
    ],
    faqs: [
      { q: 'Do you maintain websites built by another agency?', a: 'Yes. After a quick initial audit, we can take over maintenance for React, Next.js, WordPress, or Shopify sites.' },
    ],
  },
  {
    slug: 'landing-page-development',
    name: 'Landing Page Development',
    shortName: 'High-Converting Pages',
    readTime: '3 min guide',
    tagline: 'Focused Single-Page Sites Built Specifically to Convert Ad Clicks Into Leads',
    summary:
      'Fast, distraction-free campaign landing pages crafted for Google Ads, Meta Ads, product launches, and event registrations—built to maximize enquiries per rupee spent.',
    startingPrice: '₹8,000 onwards',
    idealFor: [
      'Businesses Running Google Ads or Instagram Ads',
      'Real Estate Projects & New Product Launches',
      'Coaching Batches, Workshops & Medical Camps',
      'B2B Lead Generation Campaigns',
    ],
    features: [
      'Single clear goal: call, WhatsApp chat, or lead form submission',
      'Ultra-fast load time so paid ad clicks do not bounce',
      'Conversion tracking ready (GTM, GA4, Meta Pixel, Google Ads)',
      'Persuasive headline, benefits, social proof & FAQ layout',
      'Mobile-thumb-friendly sticky CTA button',
      'Delivered ready to launch in 3 to 5 days',
    ],
    howItWorks: [
      { step: 'Step 01', title: 'Define Offer & Audience', detail: 'We sharpen your headline, offer, and key selling points for ad visitors.' },
      { step: 'Step 02', title: 'Design for Conversion', detail: 'We remove navigation clutter and guide visitors straight to your enquiry form.' },
      { step: 'Step 03', title: 'Connect Tracking', detail: 'We wire up Google Tag Manager, Meta Pixel, and WhatsApp lead alerts.' },
      { step: 'Step 04', title: 'Launch & Test', detail: 'We publish on your domain or subdomain and verify every button on mobile.' },
    ],
    guideSections: [
      {
        heading: 'Stop Sending Paid Ad Traffic to a Cluttered Homepage',
        body: 'When someone clicks an ad for a specific offer, sending them to a general homepage lowers conversions. A dedicated landing page matches the ad promise directly and often doubles your enquiry rate.',
      },
    ],
    faqs: [
      { q: 'How fast can you build a campaign landing page?', a: 'Most dedicated landing pages are designed, connected to tracking, and live within 3 to 5 working days.' },
    ],
  },
  {
    slug: 'ecommerce-website-development',
    name: 'Ecommerce Website Development',
    shortName: 'Online Store',
    readTime: '5 min guide',
    tagline: 'Sell Your Products Online 24/7 With UPI Checkout, Shipping & Inventory Control',
    summary:
      'Complete e-commerce websites with product variants, cart, Razorpay/UPI checkout, GST invoicing, order tracking, and mobile-first shopping built for Indian buyers.',
    startingPrice: '₹28,000 onwards',
    idealFor: [
      'Clothing, Jewellery & Lifestyle Brands',
      'Grocery, Organic Food & D2C Makers',
      'Electronics, Hardware & Wholesale Sellers',
      'Retailers Moving Beyond Instagram DMs',
    ],
    features: [
      'Clean product catalog with sizes, colors, variants & zoom photos',
      '1-click UPI, Cards, NetBanking & Cash-on-Delivery (COD) options',
      'Automated order confirmation on WhatsApp & Email',
      'Shipping partner integration (Shiprocket / Delhivery) & live tracking',
      'Easy admin panel to add products, discounts & coupon codes',
      'GST-ready invoices and daily sales reports',
    ],
    howItWorks: [
      { step: 'Step 01', title: 'Catalog & Structure', detail: 'We organize your categories, product attributes, and shipping rules.' },
      { step: 'Step 02', title: 'Storefront Design', detail: 'We design a fast, trustworthy shopping experience for mobile buyers.' },
      { step: 'Step 03', title: 'Payments & Shipping', detail: 'We integrate UPI/Razorpay checkout and courier label automation.' },
      { step: 'Step 04', title: 'Launch & Training', detail: 'We test live orders end-to-end and train your team to manage stock.' },
    ],
    guideSections: [
      {
        heading: 'Own Your Customer Base Instead of Paying Heavy Marketplace Commissions',
        body: 'Marketplaces take 15%–30% on every sale and hide your repeat buyers. Your own online store lets you collect orders directly via UPI, build customer loyalty, and run profitable Meta & Google Shopping ads.',
      },
    ],
    faqs: [
      { q: 'Can customers pay using Google Pay, PhonePe, or Paytm?', a: 'Yes. We integrate Razorpay, Cashfree, or PhonePe so customers can pay seamlessly via any UPI app, card, or COD.' },
    ],
  },
  {
    slug: 'shopify-development',
    name: 'Shopify Development',
    shortName: 'Shopify Stores',
    readTime: '4 min guide',
    tagline: 'High-Converting Shopify Stores Tailored for Fast-Growing D2C Brands',
    summary:
      'Custom Shopify store setup, theme customization, Indian payment & shipping app integration, and conversion optimization so you can launch and scale your online brand quickly.',
    startingPrice: '₹22,000 onwards',
    idealFor: [
      'D2C Fashion, Beauty & Wellness Brands',
      'Food, Beverage & Gourmet Sellers',
      'Brands Scaling Through Instagram & Meta Ads',
      'Businesses Upgrading From Basic Templates',
    ],
    features: [
      'Custom-branded Shopify storefront with fast mobile checkout',
      'UPI, COD verification & Indian shipping integration (Shiprocket)',
      'Clean product pages with size charts, reviews & upsell bundles',
      'WhatsApp abandoned-cart & order-update automation',
      'Google Analytics, Meta Pixel & Conversion API setup',
      'Zero-code dashboard so your team can manage products easily',
    ],
    howItWorks: [
      { step: 'Step 01', title: 'Theme & Brand Setup', detail: 'We configure Shopify with your domain, colors, fonts, and brand identity.' },
      { step: 'Step 02', title: 'Products & Collections', detail: 'We structure collections, variants, filters, and high-converting product pages.' },
      { step: 'Step 03', title: 'Indian Checkout & Apps', detail: 'We connect UPI gateways, COD controls, WhatsApp alerts, and courier sync.' },
      { step: 'Step 04', title: 'Speed & Ad Readiness', detail: 'We test checkout flows and verify Pixel & Google Shopping feeds.' },
    ],
    guideSections: [
      {
        heading: 'Why Top D2C Brands Choose Shopify',
        body: 'Shopify handles hosting, security, and checkout reliability automatically, letting you focus on products and marketing. We customize the storefront so it looks unique—not like a generic template.',
      },
    ],
    faqs: [
      { q: 'Does Shopify work well with Indian UPI and Cash on Delivery?', a: 'Yes. With Razorpay/Cashfree and Indian COD apps, your Shopify store supports seamless UPI and COD verification.' },
    ],
  },
  {
    slug: 'wordpress-development',
    name: 'WordPress Development',
    shortName: 'WordPress Sites',
    readTime: '4 min guide',
    tagline: 'Easy-to-Manage WordPress Business Websites & Blogs Built for Speed and SEO',
    summary:
      'Clean, lightweight WordPress websites and WooCommerce stores engineered without bloated plugins—giving your team full freedom to publish blogs and edit pages anytime.',
    startingPrice: '₹14,000 onwards',
    idealFor: [
      'Service Companies, Consultants & Agencies',
      'Content-Heavy Blogs, News & Magazine Sites',
      'Educational Institutes & Healthcare Clinics',
      'Businesses Preferring Easy Self-Editing',
    ],
    features: [
      'Clean custom theme without heavy, slow third-party bloat',
      'Easy visual editor to update text, photos, and blog posts yourself',
      'SEO-ready URLs, schema markup & XML sitemap configuration',
      'Hardened WordPress security, firewall & automated backups',
      'WhatsApp chat, enquiry forms & Google Maps integration',
      'Optional WooCommerce setup for selling products or bookings',
    ],
    howItWorks: [
      { step: 'Step 01', title: 'Plan Sitemap & Pages', detail: 'We map your Home, Services, About, Blog, and Contact pages cleanly.' },
      { step: 'Step 02', title: 'Lightweight Build', detail: 'We build using clean templates and minimal, trusted plugins for top speed.' },
      { step: 'Step 03', title: 'Security & SEO Setup', detail: 'We lock down login security, enable caching, and set up Yoast/RankMath SEO.' },
      { step: 'Step 04', title: 'Team Walkthrough', detail: 'We show you how to add new blogs, offers, and photos in minutes.' },
    ],
    guideSections: [
      {
        heading: 'WordPress Done Right: Fast, Clean & Secure',
        body: 'Many WordPress sites become slow because of 30+ unnecessary plugins. We keep your setup lean, fast-loading, and properly secured so you get easy editing without sacrificing Google speed scores.',
      },
    ],
    faqs: [
      { q: 'Will I be able to edit text and post blogs myself?', a: 'Yes. WordPress is famous for easy editing, and we give your team a quick walkthrough after launch.' },
    ],
  },
  {
    slug: 'seo',
    name: 'Search Engine Optimization (SEO)',
    shortName: 'Google SEO',
    readTime: '5 min guide',
    tagline: 'Rank Higher on Google Search & Bring Free, High-Intent Customers Every Month',
    summary:
      'Complete technical SEO, keyword research, on-page optimization, and helpful content strategy designed to put your business on Page 1 of Google when buyers search for what you sell.',
    startingPrice: '₹12,000 / month',
    idealFor: [
      'B2B & Service Companies Wanting Organic Leads',
      'Software, SaaS & E-Commerce Brands',
      'Clinics, Colleges & Multi-City Businesses',
      'Companies Tired of Paying Only for Ads',
    ],
    features: [
      'Buyer-intent keyword research tailored to your products & regions',
      'Technical fixes: page speed, mobile usability, crawlability & schema',
      'Clean page titles, headings, internal links & meta descriptions',
      'Helpful service/product landing pages & SEO blog content',
      'Google Search Console & Analytics monthly growth reporting',
      'White-hat, Google-compliant practices for long-term stability',
    ],
    howItWorks: [
      { step: 'Step 01', title: 'Technical & Keyword Audit', detail: 'We find what customers search and fix technical issues blocking Google.' },
      { step: 'Step 02', title: 'On-Page Optimization', detail: 'We optimize your titles, headings, speed, and internal page structure.' },
      { step: 'Step 03', title: 'Content & Authority', detail: 'We publish helpful pages and articles targeting high-value search terms.' },
      { step: 'Step 04', title: 'Track & Grow', detail: 'You get clear monthly reports showing ranking jumps and organic enquiries.' },
    ],
    guideSections: [
      {
        heading: 'Build an Asset That Brings Enquiries Even When You Pause Ads',
        body: 'Unlike paid ads that stop the moment your budget ends, strong Google SEO compounds month after month—bringing steady calls and enquiries from people actively searching for your solution.',
      },
    ],
    faqs: [
      { q: 'How long does SEO take to show visible results?', a: 'Technical fixes and local terms often improve within 4–8 weeks, while competitive national keywords build strong momentum over 3–6 months.' },
    ],
  },
  {
    slug: 'google-business-profile-management',
    name: 'Google Business Profile Management',
    shortName: 'Google Maps SEO',
    readTime: '4 min guide',
    tagline: 'Appear in the Top 3 Google Map Results When Nearby Customers Search for You',
    summary:
      'Complete setup, verification guidance, category tuning, weekly updates, and review growth strategies for your Google Business Profile to drive more local phone calls and store visits.',
    startingPrice: '₹6,000 / month',
    idealFor: [
      'Retail Shops, Restaurants & Cafes',
      'Clinics, Dental Practices & Diagnostic Labs',
      'Salons, Gyms, Schools & Coaching Centers',
      'Showrooms & Local Service Providers',
    ],
    features: [
      'Primary & secondary category optimization for maximum local reach',
      'Accurate business hours, service areas, products & services catalog',
      'Weekly Google Posts, offer updates & geo-tagged real business photos',
      'Customer review generation system & professional review replies',
      'Spam/duplicate listing monitoring & Q&A management',
      'Monthly call, direction-request & website-click tracking report',
    ],
    howItWorks: [
      { step: 'Step 01', title: 'Profile Audit & Cleanup', detail: 'We fix categories, descriptions, service areas, and NAP consistency.' },
      { step: 'Step 02', title: 'Catalog & Photos', detail: 'We upload your real products, services, and storefront/team photos.' },
      { step: 'Step 03', title: 'Weekly Activity & Reviews', detail: 'We post weekly updates and help you collect genuine 5-star reviews.' },
      { step: 'Step 04', title: 'Track Calls & Visits', detail: 'We monitor Google Maps insights to grow phone calls and direction clicks.' },
    ],
    guideSections: [
      {
        heading: 'Win "Near Me" Searches Without Paying Per Click',
        body: 'Over half of local buyers call directly from the Google Map Pack without even opening a website. A complete, active profile with steady customer reviews puts your business right at the top.',
      },
    ],
    faqs: [
      { q: 'Can you help if my Google Business Profile is suspended or unverified?', a: 'Yes, we guide you through the proper verification documents and policy compliance fixes to get your profile active.' },
    ],
  },
  {
    slug: 'ecommerce-seo',
    name: 'Ecommerce SEO',
    shortName: 'Online Store SEO',
    readTime: '4 min guide',
    tagline: 'Rank Your Product & Category Pages on Google to Drive Free Online Store Sales',
    summary:
      'Specialized SEO for Shopify, WooCommerce, and custom online stores—optimizing category pages, product descriptions, schema markup, and internal linking for buyer-ready searches.',
    startingPrice: '₹15,000 / month',
    idealFor: [
      'D2C Brands & Online Retail Stores',
      'Stores With 50 to 5,000+ Products',
      'Shopify & WooCommerce Store Owners',
      'Brands Wanting Lower Customer Acquisition Cost',
    ],
    features: [
      'Category & collection page optimization for high-volume buyer terms',
      'Product schema markup (price, stock, star ratings in Google results)',
      'Clean canonical tags to prevent duplicate filter/variant URL issues',
      'Persuasive, search-friendly product titles and descriptions',
      'Internal linking & buying-guide blogs that drive shoppers to checkout',
      'Google Merchant Center & organic Shopping feed alignment',
    ],
    howItWorks: [
      { step: 'Step 01', title: 'Store Crawl & Index Audit', detail: 'We fix duplicate variant URLs, out-of-stock pages, and slow templates.' },
      { step: 'Step 02', title: 'Category Architecture', detail: 'We structure collections around how real shoppers search and filter.' },
      { step: 'Step 03', title: 'Product & Schema Polish', detail: 'We add structured product data so prices and ratings show on Google.' },
      { step: 'Step 04', title: 'Buying Guides & Growth', detail: 'We build comparison and gift-guide pages that convert organic readers.' },
    ],
    guideSections: [
      {
        heading: 'Turn Google Searchers Into Repeat Online Store Buyers',
        body: 'Paid ad costs rise every festival season. Ranking your category and product pages organically gives your store a steady stream of zero-ad-cost buyers all year round.',
      },
    ],
    faqs: [
      { q: 'Do you optimize product pages on Shopify and WooCommerce?', a: 'Yes. We work directly inside Shopify, WooCommerce, or custom React/Next.js storefronts.' },
    ],
  },
  {
    slug: 'performance-marketing',
    name: 'Performance Marketing',
    shortName: 'ROI Growth Ads',
    readTime: '5 min guide',
    tagline: 'Data-Driven Google & Meta Ad Campaigns Focused Strictly on Leads, Sales & ROAS',
    summary:
      'Full-funnel paid advertising across Google Search, YouTube, Instagram, and Facebook—paired with conversion tracking and landing page optimization so every ad rupee is measurable.',
    startingPrice: '₹15,000 / month + Ad Spend',
    idealFor: [
      'E-Commerce Brands Scaling Revenue',
      'B2B & High-Ticket Service Businesses',
      'Real Estate, Education & Healthcare Brands',
      'Companies Requiring Clear Cost-Per-Lead Tracking',
    ],
    features: [
      'Multi-channel strategy across Google Search, Shopping & Meta Ads',
      'Full tracking setup: GTM, GA4, Meta Conversion API & Offline CRM sync',
      'Continuous A/B testing of ad creatives, hooks, and audiences',
      'Smart retargeting funnels to convert visitors who did not buy on Day 1',
      'Landing page conversion review to reduce cost per lead',
      'Transparent weekly ROAS, CPL, and revenue dashboards',
    ],
    howItWorks: [
      { step: 'Step 01', title: 'Funnel & Tracking Setup', detail: 'We verify every form, call, WhatsApp click, and purchase event fires accurately.' },
      { step: 'Step 02', title: 'Creative & Audience Launch', detail: 'We launch structured test campaigns across high-intent search and social.' },
      { step: 'Step 03', title: 'Weekly Optimization', detail: 'We cut wasted spend and shift budget into winning ads and keywords.' },
      { step: 'Step 04', title: 'Scale Profitable Winners', detail: 'We scale winning audiences while protecting your target ROAS or CPL.' },
    ],
    guideSections: [
      {
        heading: 'Stop Boosting Posts—Start Tracking Real Cost Per Customer',
        body: 'Likes and impressions do not pay bills. Performance marketing connects your ad spend directly to phone calls, qualified leads, and online sales so you always know your exact return.',
      },
    ],
    faqs: [
      { q: 'How much ad budget do I need to start?', a: 'Most local businesses start comfortably with ₹15,000–₹30,000/month in ad spend, while e-commerce brands scale based on ROAS.' },
    ],
  },
  {
    slug: 'meta-ads',
    name: 'Meta Ads Management',
    shortName: 'FB & Insta Ads',
    readTime: '4 min guide',
    tagline: 'Reach Your Ideal Buyers Across Instagram & Facebook With High-Converting Ads',
    summary:
      'End-to-end Meta Ads management including audience targeting, Pixel & Conversion API setup, scroll-stopping ad creatives, WhatsApp click-to-chat ads, and daily optimization.',
    startingPrice: '₹10,000 / month + Ad Spend',
    idealFor: [
      'Retail Showrooms, Fashion & D2C Brands',
      'Clinics, Salons, Gyms & Coaching Institutes',
      'Real Estate & Local Service Businesses',
      'Businesses Wanting Direct WhatsApp Leads',
    ],
    features: [
      'Click-to-WhatsApp, Instant Lead Form & Website Purchase campaigns',
      'Hyper-local radius targeting or pan-India lookalike audiences',
      'Meta Pixel + Conversions API (CAPI) setup for accurate tracking',
      'Creative direction & copywriting for Reels, Stories, and Carousels',
      'Retargeting warm video viewers, page engagers & cart abandoners',
      'Weekly cost-per-lead and creative performance reporting',
    ],
    howItWorks: [
      { step: 'Step 01', title: 'Pixel & Ad Account Audit', detail: 'We connect your Business Manager, Pixel, and WhatsApp Business cleanly.' },
      { step: 'Step 02', title: 'Creative & Offer Setup', detail: 'We craft clear offers and ad copy tailored to your target buyers.' },
      { step: 'Step 03', title: 'Launch & Test', detail: 'We test multiple hooks and audience segments to find the lowest lead cost.' },
      { step: 'Step 04', title: 'Retarget & Scale', detail: 'We follow up with interested viewers and scale the best-performing ads.' },
    ],
    guideSections: [
      {
        heading: 'Turn Daily Scrollers Into WhatsApp Enquiries & Store Orders',
        body: 'With proper targeting and strong creatives, Meta Ads puts your offer directly in front of buyers in your exact city or niche—whether you want WhatsApp enquiries, walk-ins, or online orders.',
      },
    ],
    faqs: [
      { q: 'Do I pay the ad spend directly to Meta?', a: 'Yes. Your card/UPI is linked directly to your own Meta Ad Account for 100% billing transparency.' },
    ],
  },
  {
    slug: 'instagram-ads',
    name: 'Instagram Ads Management',
    shortName: 'Instagram Growth Ads',
    readTime: '4 min guide',
    tagline: 'Scroll-Stopping Reels & Story Ads Built to Capture Younger & Mobile-First Buyers',
    summary:
      'Targeted Instagram Reels, Stories, and Feed ad campaigns designed to generate profile visits, direct WhatsApp/DM enquiries, and e-commerce sales without wasting budget on fake clicks.',
    startingPrice: '₹9,000 / month + Ad Spend',
    idealFor: [
      'Fashion, Jewellery, Beauty & Lifestyle Brands',
      'Cafes, Restaurants, Salons & Fitness Studios',
      'D2C Stores & Course Creators',
      'Local Brands Targeting Ages 18–45',
    ],
    features: [
      'Vertical 9:16 Reels & Story ad formatting built for mobile screens',
      'Direct-to-WhatsApp, Instagram DM & Website Checkout funnels',
      'City, pin-code, interest & lookalike audience targeting',
      'High-retention hooks in the first 3 seconds of your ad',
      'Dynamic retargeting for profile visitors and cart abandoners',
      'Clear weekly tracking of enquiries, clicks & cost per result',
    ],
    howItWorks: [
      { step: 'Step 01', title: 'Offer & Reel Strategy', detail: 'We pick your highest-converting product/offer and plan crisp 9:16 creatives.' },
      { step: 'Step 02', title: 'Audience & Funnel Setup', detail: 'We set up clean Instagram-focused placements and conversion tracking.' },
      { step: 'Step 03', title: 'A/B Creative Testing', detail: 'We test different hooks and CTAs to keep cost per enquiry low.' },
      { step: 'Step 04', title: 'Scale Winning Reels', detail: 'We put more budget behind creatives bringing real DMs, calls, or sales.' },
    ],
    guideSections: [
      {
        heading: 'Why Dedicated Instagram Ads Beat Clicking "Boost Post"',
        body: 'The "Boost Post" button optimizes for cheap likes instead of real buyers. Running campaigns through Meta Ads Manager lets us optimize for actual WhatsApp enquiries, leads, and website purchases.',
      },
    ],
    faqs: [
      { q: 'Can you run ads straight to my WhatsApp or Instagram DM?', a: 'Yes! Click-to-WhatsApp and Click-to-DM ads are among the fastest ways to start conversations with buyers.' },
    ],
  },
  {
    slug: 'facebook-ads',
    name: 'Facebook Ads Management',
    shortName: 'Facebook Lead Ads',
    readTime: '4 min guide',
    tagline: 'Reliable Facebook Lead Generation & Local Reach Ads for Families and Decision-Makers',
    summary:
      'Precision Facebook Feed and Marketplace ad campaigns engineered for local lead generation, B2B enquiries, real estate, education, healthcare, and family-oriented retail.',
    startingPrice: '₹9,000 / month + Ad Spend',
    idealFor: [
      'Real Estate Builders & Property Consultants',
      'Hospitals, Clinics, Schools & Colleges',
      'Home Services, Interiors & Solar Companies',
      'Local Showrooms & B2B Suppliers',
    ],
    features: [
      'Instant Facebook Lead Forms with qualifying questions for higher quality',
      'Click-to-Call and Click-to-WhatsApp local awareness ads',
      'Pin-code & radius targeting around your business location',
      'CRM / Google Sheet lead sync so your sales team calls within minutes',
      'Carousel & video ads showcasing real projects, testimonials & offers',
      'Weekly lead quality review and cost-per-lead optimization',
    ],
    howItWorks: [
      { step: 'Step 01', title: 'Define Ideal Buyer', detail: 'We lock in age group, location radius, and qualifying lead questions.' },
      { step: 'Step 02', title: 'Build Lead Funnel', detail: 'We set up Instant Forms or landing-page tracking with instant alerts.' },
      { step: 'Step 03', title: 'Launch & Filter Quality', detail: 'We monitor lead quality closely and refine targeting to cut junk leads.' },
      { step: 'Step 04', title: 'Optimize & Scale', detail: 'We lower your cost per qualified enquiry week by week.' },
    ],
    guideSections: [
      {
        heading: 'Still One of the Strongest Channels for Local & Family Buyers',
        body: 'For real estate, healthcare, education, home interiors, and local retail across Tamil Nadu and Puducherry, Facebook remains a top source of serious enquiries when paired with qualifying lead forms.',
      },
    ],
    faqs: [
      { q: 'How do I receive leads from Facebook Lead Ads?', a: 'Leads can be sent automatically to your CRM, Google Sheet, email, or WhatsApp so your team can follow up immediately.' },
    ],
  },
];

export const CORE_REGIONAL_SERVICES = MAIN_SERVICES.filter((s) =>
  [
    'website-development',
    'mobile-app-development',
    'digital-marketing',
    'local-seo',
    'google-ads',
    'social-media-marketing',
  ].includes(s.slug)
);

export const REGIONAL_LOCATIONS: RegionalLocationInfo[] = [
  // State / UT Hubs
  {
    slug: 'puducherry-ut',
    name: 'Puducherry (Union Territory)',
    region: 'Puducherry UT',
    kind: 'state',
    priority: 'P0',
    highlight: true,
    nearbyAreas: ['Puducherry', 'Karaikal', 'Oulgaret', 'Villianur', 'Ariyankuppam', 'Mahe', 'Yanam'],
    keyIndustries: ['Hospitality & Resorts', 'Retail & Supermarkets', 'Healthcare Clinics', 'Wholesale Distribution', 'Education'],
    localContext:
      'Dedicated software and digital growth support across Puducherry, Karaikal, and surrounding Union Territory business hubs with quick onboarding.',
  },
  {
    slug: 'tamil-nadu',
    name: 'Tamil Nadu',
    region: 'Tamil Nadu',
    kind: 'state',
    priority: 'P0',
    highlight: true,
    nearbyAreas: ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem', 'Nagercoil', 'Tirunelveli', 'Erode', 'Vellore', 'Thanjavur'],
    keyIndustries: ['Manufacturing & Textiles', 'Retail & Supermarkets', 'Wholesale & FMCG', 'Healthcare & Diagnostics', 'Education & Logistics'],
    localContext:
      'Complete POS, GST Billing, CRM, Cloud ERP, Website & Marketing support across all 38 districts of Tamil Nadu in English and Tamil.',
  },

  // Priority 1: Puducherry & Karaikal
  {
    slug: 'puducherry',
    name: 'Puducherry',
    region: 'Puducherry UT',
    kind: 'city',
    priority: 'P1',
    highlight: true,
    nearbyAreas: ['White Town', 'Mission Street', 'Lawspet', 'Muthialpet', 'Oulgaret', 'Villianur', 'Ariyankuppam', 'Auroville'],
    keyIndustries: ['Boutique Retail & Showrooms', 'Cafes, Restaurants & Resorts', 'Pharmacies & Clinics', 'Wholesale Traders'],
    localContext:
      'Built for Puducherry retail stores, Mission Street showrooms, White Town cafes & hotels, and growing service businesses.',
  },
  {
    slug: 'karaikal',
    name: 'Karaikal',
    region: 'Puducherry UT',
    kind: 'city',
    priority: 'P1',
    highlight: true,
    nearbyAreas: ['Karaikal Town', 'Thirunallar', 'Kottucherry', 'Neravy', 'Nedungadu', 'T.R. Pattinam'],
    keyIndustries: ['Port & Logistics', 'Supermarkets & Grocery Chains', 'Restaurants & Bakeries', 'Wholesale & Agro Traders'],
    localContext:
      'Built for Karaikal supermarkets, port-linked traders, Thirunallar hospitality businesses, and GST wholesale distributors.',
  },
  {
    slug: 'mahe',
    name: 'Mahe',
    region: 'Puducherry UT',
    kind: 'city',
    priority: 'P2',
    nearbyAreas: ['Mahe Town', 'Palloor', 'Pandakkal', 'Chalakkara'],
    keyIndustries: ['Retail & Electronics', 'Pharmacies', 'Hospitality', 'Distribution'],
    localContext: 'Cloud billing, POS, and multi-branch stock systems tailored for Mahe retail and commercial traders.',
  },
  {
    slug: 'yanam',
    name: 'Yanam',
    region: 'Puducherry UT',
    kind: 'city',
    priority: 'P2',
    nearbyAreas: ['Yanam Town', 'Mettakur', 'Farampeta', 'Kanakalapeta'],
    keyIndustries: ['Agro & Aqua Traders', 'Retail Stores', 'Industrial Suppliers', 'Transport'],
    localContext: 'Reliable GST invoicing, POS counters, and ERP stock control for Yanam industrial and retail businesses.',
  },

  // Priority Tamil Nadu Hubs + All 38 Districts
  {
    slug: 'chennai',
    name: 'Chennai',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P1',
    highlight: true,
    nearbyAreas: ['T. Nagar', 'Anna Nagar', 'Velachery', 'OMR', 'Tambaram', 'Ambattur', 'Guindy', 'Porur'],
    keyIndustries: ['Enterprise Services', 'Retail & Jewellery Chains', 'Logistics & Warehousing', 'Healthcare & Clinics'],
    localContext: 'Fast POS, multi-branch Cloud ERP, websites, and lead-generation CRM for Chennai retail hubs and industrial estates.',
  },
  {
    slug: 'coimbatore',
    name: 'Coimbatore',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P1',
    highlight: true,
    nearbyAreas: ['RS Puram', 'Gandhipuram', 'Peelamedu', 'Saravanampatti', 'Pollachi', 'Mettupalayam'],
    keyIndustries: ['Manufacturing & Pumps', 'Textiles & Foundry', 'Supermarkets & Showrooms', 'B2B Engineering'],
    localContext: 'Factory ERP, GST distribution billing, and retail POS built for Coimbatore manufacturing and commercial clusters.',
  },
  {
    slug: 'madurai',
    name: 'Madurai',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P1',
    highlight: true,
    nearbyAreas: ['KK Nagar', 'Anna Nagar', 'Mattuthavani', 'Simmakkal', 'Thirumangalam', 'Melur'],
    keyIndustries: ['Wholesale Textiles & FMCG', 'Supermarkets & Restaurants', 'Hospitals & Pharmacies', 'Educational Institutes'],
    localContext: 'Fast GST billing, wholesale credit tracking, and POS software for Madurai trade hubs and retail chains.',
  },
  {
    slug: 'tiruchirappalli',
    name: 'Tiruchirappalli (Trichy)',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P1',
    highlight: true,
    nearbyAreas: ['Thillai Nagar', 'Cantonment', 'Srirangam', 'Chathiram', 'Manapparai', 'Lalgudi'],
    keyIndustries: ['Fabrication & Engineering', 'Retail & Jewellery', 'Coaching & Colleges', 'Wholesale Distribution'],
    localContext: 'Central Tamil Nadu business software for Trichy engineering suppliers, retail outlets, and educational institutions.',
  },
  {
    slug: 'salem',
    name: 'Salem',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P1',
    highlight: true,
    nearbyAreas: ['Fairlands', 'Hasthampatti', 'Five Roads', 'Attur', 'Mettur', 'Omalur'],
    keyIndustries: ['Steel & Sago Processing', 'Textiles & Garments', 'Wholesale Markets', 'Retail & Clinics'],
    localContext: 'Stock, factory ERP, and wholesale GST billing solutions for Salem industrial and trading enterprises.',
  },
  {
    slug: 'nagercoil',
    name: 'Nagercoil & Kanyakumari',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P1',
    highlight: true,
    nearbyAreas: ['Vadasery', 'Kottar', 'Marthandam', 'Thuckalay', 'Colachel', 'Kanyakumari'],
    keyIndustries: ['Retail & Supermarkets', 'Healthcare & Hospitals', 'Hospitality & Resorts', 'Wholesale & Cashew/Rubber Trade'],
    localContext: 'Built from our Nagercoil hub with direct on-ground support across Kanyakumari district.',
  },
  {
    slug: 'tirunelveli',
    name: 'Tirunelveli',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P1',
    highlight: true,
    nearbyAreas: ['Palayamkottai', 'Vannarpettai', 'Town', 'Ambasamudram', 'Valliyoor'],
    keyIndustries: ['Wholesale & FMCG', 'Supermarkets & Bakeries', 'Educational Trusts', 'Healthcare Clinics'],
    localContext: 'Fast billing, branch stock tracking, and CRM solutions for Tirunelveli retail and wholesale networks.',
  },
  {
    slug: 'erode',
    name: 'Erode',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P1',
    highlight: true,
    nearbyAreas: ['Perundurai', 'Bhavani', 'Gobichettipalayam', 'Sathyamangalam', 'Modakurichi'],
    keyIndustries: ['Textile & Powerloom Units', 'Turmeric & Agro Trading', 'Supermarkets', 'Industrial Suppliers'],
    localContext: 'Specialized GST billing and ERP software for Erode textile merchants, Perundurai SIPCOT units, and agro traders.',
  },
  {
    slug: 'vellore',
    name: 'Vellore',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P1',
    highlight: true,
    nearbyAreas: ['Katpadi', 'Sathuvachari', 'Gandhi Nagar', 'Gudiyatham', 'Vaniyambadi'],
    keyIndustries: ['Healthcare & Medical Clinics', 'Leather & Export Units', 'Retail & Restaurants', 'Education'],
    localContext: 'Clinic CRM, retail POS, and export-ready ERP platforms across Vellore and Katpadi.',
  },
  {
    slug: 'thoothukudi',
    name: 'Thoothukudi',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P1',
    highlight: true,
    nearbyAreas: ['Bryant Nagar', 'Millerpuram', 'Kovilpatti', 'Tiruchendur', 'Kayalpattinam'],
    keyIndustries: ['Port Logistics & Shipping', 'Salt & Agro Industries', 'Wholesale Distributors', 'Retail Chains'],
    localContext: 'Logistics ERP, multi-godown stock control, and GST billing for Thoothukudi port and Kovilpatti businesses.',
  },
  {
    slug: 'thanjavur',
    name: 'Thanjavur',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P1',
    highlight: true,
    nearbyAreas: ['Medical College Road', 'Kumbakonam', 'Pattukkottai', 'Orathanadu'],
    keyIndustries: ['Agro & Rice Mills', 'Retail & Silk Showrooms', 'Hospitality', 'Healthcare'],
    localContext: 'Delta-region POS, rice-mill ERP, and GST billing for Thanjavur, Kumbakonam, and Pattukkottai enterprises.',
  },
  {
    slug: 'tiruppur',
    name: 'Tiruppur',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P1',
    highlight: true,
    nearbyAreas: ['Avinashi', 'Palladam', 'Dharapuram', 'Kangeyam', 'Udumalaipettai'],
    keyIndustries: ['Knitwear & Garment Exports', 'Dyeing & Job-Work Units', 'Retail Showrooms', 'B2B Apparel Wholesale'],
    localContext: 'Apparel ERP, job-work tracking, and GST wholesale billing built for Tiruppur garment hubs.',
  },
  {
    slug: 'krishnagiri',
    name: 'Krishnagiri & Hosur',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P1',
    highlight: true,
    nearbyAreas: ['Hosur', 'SIPCOT Industrial Complex', 'Krishnagiri Town', 'Denkanikottai', 'Pochampalli'],
    keyIndustries: ['Auto & Precision Manufacturing', 'Electronics Assembly', 'Supermarkets', 'B2B Distributors'],
    localContext: 'Industrial ERP, vendor billing, and fast retail POS for Hosur manufacturing corridors and Krishnagiri.',
  },
  {
    slug: 'cuddalore',
    name: 'Cuddalore',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P1',
    highlight: true,
    nearbyAreas: ['Manjakuppam', 'Neyveli', 'Chidambaram', 'Panruti', 'Vriddhachalam'],
    keyIndustries: ['Chemical & Port Units', 'Cashew & Agro Wholesale', 'Retail Stores', 'Restaurants'],
    localContext: 'Seamless connectivity with Puducherry operations—delivering POS, GST billing, and ERP across Cuddalore, Neyveli & Chidambaram.',
  },
  {
    slug: 'dindigul',
    name: 'Dindigul',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P2',
    nearbyAreas: ['Palani', 'Oddanchatram', 'Kodaikanal', 'Batlagundu'],
    keyIndustries: ['Lock & Leather Manufacturing', 'Agro Markets', 'Hospitality', 'Retail'],
    localContext: 'Cloud billing, POS, and hospitality management software for Dindigul, Palani, and Kodaikanal.',
  },
  {
    slug: 'karur',
    name: 'Karur',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P2',
    nearbyAreas: ['Kulithalai', 'Aravakurichi', 'Krishnarayapuram'],
    keyIndustries: ['Home Textiles & Exports', 'Bus Body Building', 'Paper & Wholesale', 'Retail'],
    localContext: 'Export-ready ERP, stock, and GST billing for Karur textile and manufacturing businesses.',
  },
  {
    slug: 'virudhunagar',
    name: 'Virudhunagar & Sivakasi',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P2',
    nearbyAreas: ['Sivakasi', 'Rajapalayam', 'Aruppukkottai', 'Sattur'],
    keyIndustries: ['Printing & Packaging', 'Wholesale & Fireworks Trade', 'Spinning Mills', 'Retail'],
    localContext: 'Batch-tracked stock, wholesale billing, and ERP for Sivakasi printing/packaging and Virudhunagar traders.',
  },
  {
    slug: 'villupuram',
    name: 'Villupuram',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P2',
    nearbyAreas: ['Tindivanam', 'Gingee', 'Vikravandi', 'Marakkanam'],
    keyIndustries: ['Agro & Sugar Processing', 'Highway Hospitality', 'Retail & Hardware', 'Wholesale'],
    localContext: 'Fast GST billing, POS, and CRM solutions serving Villupuram and Tindivanam along the Puducherry-Chennai corridor.',
  },
  {
    slug: 'nagapattinam',
    name: 'Nagapattinam',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P2',
    nearbyAreas: ['Velankanni', 'Vedaranyam', 'Kilvelur'],
    keyIndustries: ['Fisheries & Cold Storage', 'Pilgrim Hospitality', 'Retail Supermarkets', 'Wholesale'],
    localContext: 'POS billing and multi-location stock tailored for Nagapattinam and Velankanni hospitality and trade, next to Karaikal.',
  },
  {
    slug: 'pudukkottai',
    name: 'Pudukkottai',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P2',
    nearbyAreas: ['Aranthangi', 'Alangudi', 'Ponnamaravathi', 'Illuppur'],
    keyIndustries: ['Retail & Textiles', 'Agro Processing', 'Clinics & Pharmacies', 'Construction Supply'],
    localContext: 'GST billing, retail POS, and CRM tools for Pudukkottai commercial centers.',
  },
  {
    slug: 'kanchipuram',
    name: 'Kanchipuram',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P2',
    nearbyAreas: ['Sriperumbudur', 'Walajabad', 'Uthiramerur'],
    keyIndustries: ['Silk Weaving & Showrooms', 'Automotive Suppliers', 'Retail', 'Hospitality'],
    localContext: 'Showroom POS, barcode stock, and industrial ERP for Kanchipuram and Sriperumbudur.',
  },
  {
    slug: 'chengalpattu',
    name: 'Chengalpattu',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P2',
    nearbyAreas: ['Tambaram South', 'Maraimalai Nagar', 'Mahabalipuram', 'Madurantakam'],
    keyIndustries: ['IT Parks & Services', 'Auto Manufacturing', 'Coastal Resorts', 'Retail'],
    localContext: 'CRM, POS, and Cloud ERP for Chengalpattu, Maraimalai Nagar, and ECR hospitality.',
  },
  {
    slug: 'tiruvallur',
    name: 'Tiruvallur',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P2',
    nearbyAreas: ['Avadi', 'Poonamallee', 'Gummidipoondi', 'Tiruttani'],
    keyIndustries: ['Industrial Estates', 'Logistics & Warehousing', 'Retail Chains', 'Wholesale'],
    localContext: 'Godown ERP and GST billing for Gummidipoondi, Avadi, and Tiruvallur industrial clusters.',
  },
  {
    slug: 'ranipet',
    name: 'Ranipet',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P2',
    nearbyAreas: ['Arcot', 'Walajapet', 'Arakkonam', 'Sholinghur'],
    keyIndustries: ['Leather & Footwear', 'Engineering Units', 'Retail', 'Distribution'],
    localContext: 'Manufacturing ERP and GST billing for Ranipet SIPCOT and Arakkonam commercial hubs.',
  },
  {
    slug: 'tirupattur',
    name: 'Tirupattur',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P2',
    nearbyAreas: ['Vaniyambadi', 'Ambur', 'Natrampalli', 'Yelagiri'],
    keyIndustries: ['Footwear & Leather', 'Resorts & Hospitality', 'Retail Stores', 'Wholesale'],
    localContext: 'Cloud billing, POS, and CRM solutions for Ambur, Vaniyambadi, and Tirupattur businesses.',
  },
  {
    slug: 'tiruvannamalai',
    name: 'Tiruvannamalai',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P2',
    nearbyAreas: ['Polur', 'Arni', 'Cheyyar', 'Vandavasi'],
    keyIndustries: ['Silk & Agro Trade', 'Pilgrim Hospitality', 'Retail Supermarkets', 'Healthcare'],
    localContext: 'Hotel/restaurant POS, silk showroom billing, and CRM for Tiruvannamalai and Arni.',
  },
  {
    slug: 'kallakurichi',
    name: 'Kallakurichi',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P2',
    nearbyAreas: ['Ulundurpet', 'Sankarapuram', 'Tirukoilur', 'Chinnasalem'],
    keyIndustries: ['Agro & Maize Trade', 'Retail & Hardware', 'Wholesale Distributors', 'Clinics'],
    localContext: 'GST billing and stock POS software for Kallakurichi and Ulundurpet trading centers.',
  },
  {
    slug: 'ariyalur',
    name: 'Ariyalur',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P2',
    nearbyAreas: ['Jayankondam', 'Sendurai', 'Udayarpalayam'],
    keyIndustries: ['Cement & Construction Supply', 'Hardware Dealers', 'Retail Stores', 'Transport'],
    localContext: 'B2B GST billing, dispatch tracking, and POS for Ariyalur industrial and retail traders.',
  },
  {
    slug: 'perambalur',
    name: 'Perambalur',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P2',
    nearbyAreas: ['Veppanthattai', 'Kunnam', 'Alathur'],
    keyIndustries: ['Agro & Cotton Trade', 'Retail Supermarkets', 'Educational Institutions', 'Clinics'],
    localContext: 'Cloud billing, POS, and institution ERP for Perambalur businesses.',
  },
  {
    slug: 'mayiladuthurai',
    name: 'Mayiladuthurai',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P2',
    nearbyAreas: ['Sirkazhi', 'Kuthalam', 'Tharangambadi'],
    keyIndustries: ['Retail & Jewellery', 'Hospitality', 'Agro Trade', 'Pharmacies'],
    localContext: 'Retail POS and GST billing serving Mayiladuthurai, Sirkazhi, and neighboring Karaikal corridors.',
  },
  {
    slug: 'tiruvarur',
    name: 'Tiruvarur',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P2',
    nearbyAreas: ['Mannargudi', 'Nannilam', 'Thiruthuraipoondi', 'Koothanallur'],
    keyIndustries: ['Agro & Rice Mills', 'Retail Stores', 'Healthcare Clinics', 'Wholesale'],
    localContext: 'Stock, GST invoicing, and POS software for Tiruvarur, Mannargudi, and adjacent Karaikal markets.',
  },
  {
    slug: 'namakkal',
    name: 'Namakkal',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P2',
    nearbyAreas: ['Rasipuram', 'Tiruchengode', 'Paramathi Velur', 'Komarapalayam'],
    keyIndustries: ['Poultry & Feed Mills', 'Transport & Lorry Body', 'Rig & Borewell', 'Textiles'],
    localContext: 'Fleet/ERP billing, feed stock, and GST accounting for Namakkal and Tiruchengode enterprises.',
  },
  {
    slug: 'dharmapuri',
    name: 'Dharmapuri',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P2',
    nearbyAreas: ['Harur', 'Palacode', 'Pennagaram', 'Pappireddipatti'],
    keyIndustries: ['Agro & Mango Pulp', 'Retail Supermarkets', 'Hardware & Agri Inputs', 'Clinics'],
    localContext: 'POS billing and wholesale stock control for Dharmapuri commercial hubs.',
  },
  {
    slug: 'nilgiris',
    name: 'The Nilgiris (Ooty)',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P2',
    nearbyAreas: ['Ooty (Udhagamandalam)', 'Coonoor', 'Kotagiri', 'Gudalur'],
    keyIndustries: ['Resorts & Homestays', 'Tea Estates & Retail', 'Cafes & Restaurants', 'Tourism Services'],
    localContext: 'Offline-ready POS, resort CRM, and GST billing for Ooty, Coonoor, and Nilgiris businesses.',
  },
  {
    slug: 'theni',
    name: 'Theni',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P2',
    nearbyAreas: ['Bodinayakanur', 'Periyakulam', 'Cumbum', 'Chinnamanur'],
    keyIndustries: ['Spices & Cardamom Trade', 'Agro Exports', 'Retail Supermarkets', 'Hospitality'],
    localContext: 'Batch/lot stock, GST wholesale billing, and POS for Theni and Bodinayakanur spice traders.',
  },
  {
    slug: 'tenkasi',
    name: 'Tenkasi',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P2',
    nearbyAreas: ['Sankarankovil', 'Shencottai', 'Courtallam', 'Kadayanallur'],
    keyIndustries: ['Hospitality & Resorts', 'Textiles & Retail', 'Agro Markets', 'Clinics'],
    localContext: 'POS, GST billing, and resort CRM tailored for Tenkasi, Sankarankovil, and Courtallam.',
  },
  {
    slug: 'ramanathapuram',
    name: 'Ramanathapuram',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P2',
    nearbyAreas: ['Rameswaram', 'Paramakudi', 'Kilakarai', 'Mudukulathur'],
    keyIndustries: ['Marine & Seafood Trade', 'Pilgrim Hospitality', 'Retail & Hardware', 'Wholesale'],
    localContext: 'Hotel/restaurant POS, cold-chain stock, and GST billing for Ramanathapuram and Rameswaram.',
  },
  {
    slug: 'sivaganga',
    name: 'Sivaganga & Karaikudi',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P2',
    nearbyAreas: ['Karaikudi', 'Devakottai', 'Manamadurai', 'Tiruppuvanam'],
    keyIndustries: ['Heritage Hospitality', 'Tile & Construction Trade', 'Retail & Jewellery', 'Education'],
    localContext: 'POS, GST invoicing, and CRM software for Karaikudi, Devakottai, and Sivaganga businesses.',
  },
  // Priority P1 Towns — Chennai Corridor & Puducherry/Cuddalore/Villupuram Belt
  {
    slug: 'tambaram',
    name: 'Tambaram',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P1',
    nearbyAreas: ['Chromepet', 'Pallavaram', 'Selaiyur', 'Perungalathur'],
    keyIndustries: ['Retail Showrooms', 'Clinics & Diagnostics', 'Coaching & Colleges', 'Restaurants'],
    localContext: 'Offline POS billing, clinic booking bots, and local SEO for Tambaram, Chromepet, and Pallavaram businesses.',
  },
  {
    slug: 'kelambakkam',
    name: 'Kelambakkam',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P1',
    nearbyAreas: ['Siruseri', 'Padur', 'Thaiyur', 'Navalur'],
    keyIndustries: ['IT Corridor Cafes', 'Supermarkets', 'Clinics & Pharmacies', 'Real Estate'],
    localContext: 'Fast cloud POS, WhatsApp ordering, and lead CRM for Kelambakkam and OMR IT corridor businesses.',
  },
  {
    slug: 'guduvanchery',
    name: 'Guduvanchery',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P1',
    nearbyAreas: ['Potheri', 'Urapakkam', 'Maraimalai Nagar', 'Kattankulathur'],
    keyIndustries: ['Student Hostels & Cafes', 'Retail Shops', 'Auto Workshops', 'Real Estate'],
    localContext: 'POS, GST billing, and Meta Ads lead generation for Guduvanchery, Potheri, and Urapakkam.',
  },
  {
    slug: 'mahabalipuram',
    name: 'Mahabalipuram',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P1',
    nearbyAreas: ['Thiruporur', 'Kovalam', 'Kalpakkam', 'Poonjeri'],
    keyIndustries: ['Resorts & Homestays', 'Restaurants & Cafes', 'Art & Craft Showrooms', 'Tourism'],
    localContext: 'Direct hotel booking websites, restaurant KOT POS, and Google Maps growth along ECR & Mahabalipuram.',
  },
  {
    slug: 'avadi',
    name: 'Avadi',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P1',
    nearbyAreas: ['Pattabiram', 'Thiruninravur', 'Poonamallee', 'Paruthipattu'],
    keyIndustries: ['Manufacturing & Hardware', 'Supermarkets', 'Schools & Academies', 'Clinics'],
    localContext: 'GST billing, inventory ERP, and local digital marketing for Avadi and Thiruninravur businesses.',
  },
  {
    slug: 'ambattur',
    name: 'Ambattur',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P1',
    nearbyAreas: ['Korattur', 'Padi', 'Mogappair', 'Anna Nagar West'],
    keyIndustries: ['Industrial Manufacturing', 'Engineering Suppliers', 'Wholesale Trade', 'Retail & Clinics'],
    localContext: 'Multi-godown Cloud ERP, GST/E-Way billing, and B2B websites for Ambattur Industrial Estate firms.',
  },
  {
    slug: 'villianur',
    name: 'Villianur',
    region: 'Puducherry UT',
    kind: 'city',
    priority: 'P1',
    nearbyAreas: ['Oulgaret', 'Ariyur', 'Thirukanur', 'Mettupalayam'],
    keyIndustries: ['Supermarkets & Kirana', 'Manufacturing Units', 'Hardware & Timber', 'Clinics'],
    localContext: 'Fast offline POS, GST billing, and local Google visibility for Villianur and West Puducherry.',
  },
  {
    slug: 'ariyankuppam',
    name: 'Ariyankuppam',
    region: 'Puducherry UT',
    kind: 'city',
    priority: 'P1',
    nearbyAreas: ['Thavalakuppam', 'Chunnambar', 'Mudaliarpet', 'Kirumampakkam'],
    keyIndustries: ['Resorts & Beach Cafes', 'Retail Shops', 'Medical Clinics', 'Wholesale'],
    localContext: 'Restaurant POS, WhatsApp booking bots, and business websites for Ariyankuppam and South Puducherry.',
  },
  {
    slug: 'tindivanam',
    name: 'Tindivanam',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P1',
    nearbyAreas: ['Mailam', 'Marakkanam', 'Gingee', 'Vikravandi'],
    keyIndustries: ['Highway Restaurants', 'Agro & Grain Trade', 'Textiles & Jewellery', 'Clinics'],
    localContext: 'Sub-second POS billing, wholesale GST invoicing, and Google Maps growth for Tindivanam.',
  },
  {
    slug: 'neyveli',
    name: 'Neyveli',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P1',
    nearbyAreas: ['Vadalur', 'Kurinjipadi', 'Mandarakuppam', 'Vriddhachalam'],
    keyIndustries: ['Retail & Supermarkets', 'Educational Institutes', 'Clinics & Pharmacies', 'Contractors'],
    localContext: 'POS billing, school/coaching LMS, and GST accounting software for Neyveli and Vadalur.',
  },
  {
    slug: 'panruti',
    name: 'Panruti',
    region: 'Tamil Nadu',
    kind: 'city',
    priority: 'P1',
    nearbyAreas: ['Nellikuppam', 'Cuddalore', 'Kurinjipadi', 'Ulundurpet'],
    keyIndustries: ['Cashew & Agro Processing', 'Wholesale Distributors', 'Retail Shops', 'Jewellery'],
    localContext: 'Batch-tracked Cloud ERP, GST/E-Way billing, and export websites for Panruti agro & retail businesses.',
  },
];

export const PRIORITY_FOCUS_SLUGS = new Set([
  'puducherry-ut',
  'tamil-nadu',
  'puducherry',
  'karaikal',
  'chennai',
  'coimbatore',
  'tiruchirappalli',
  'madurai',
  'tirunelveli',
]);

export const LOCATION_BY_SLUG: Record<string, RegionalLocationInfo> = Object.fromEntries(
  REGIONAL_LOCATIONS.map((loc) => [loc.slug, loc])
);

// Common regional spelling aliases
if (LOCATION_BY_SLUG['tiruchirappalli']) {
  LOCATION_BY_SLUG['trichy'] = LOCATION_BY_SLUG['tiruchirappalli'];
}
if (LOCATION_BY_SLUG['tirunelveli']) {
  LOCATION_BY_SLUG['thirunelveli'] = LOCATION_BY_SLUG['tirunelveli'];
}

export const PRODUCT_BY_SLUG: Record<string, MainProductInfo> = Object.fromEntries(
  MAIN_PRODUCTS.map((prod) => [prod.slug, prod])
);

export const SERVICE_BY_SLUG: Record<string, MainServiceInfo> = Object.fromEntries(
  MAIN_SERVICES.map((svc) => [svc.slug, svc])
);
