export interface SoftwarePackagePreset {
  name: string;
  category: string;
  deliverables: { description: string; rate: number }[];
  defaultTerms: string;
}

export const SOFTWARE_PRESETS: Record<string, SoftwarePackagePreset> = {
  // --- SOFTWARE & AI PRODUCTS ---
  'pyrow-assist': {
    name: 'Pyrow Assist (AI Assistant & Autonomous Workflow)',
    category: 'Software & AI',
    deliverables: [
      { description: '24/7 Autonomous WhatsApp Business Cloud API Integration', rate: 45000 },
      { description: 'Website AI Conversational Chat Widget with Multilingual NLP Routing', rate: 35000 },
      { description: 'Automated Calendar Booking Engine & WhatsApp Meeting Reminders', rate: 25000 },
      { description: 'CRM Automated Lead Extraction & Contact Pipeline Sync', rate: 20000 },
    ],
    defaultTerms: 'Includes 99.98% cloud uptime SLA, Meta Cloud API verification assistance, and 60 days dedicated warranty.',
  },
  'pyrow-pos': {
    name: 'Pyrow POS (Offline-First Retail & Billing Suite)',
    category: 'Software & AI',
    deliverables: [
      { description: 'Sub-Second 0.8s Offline-First POS Engine (Works without Internet)', rate: 55000 },
      { description: 'Barcode Scanner Integration & Multi-Store Inventory Auto-Sync', rate: 35000 },
      { description: 'GST Compliant Thermal (80mm) & A4 PDF Invoicing Engine', rate: 20000 },
      { description: 'Customer Khata / Credit Ledger & WhatsApp Digital Bill Dispatch', rate: 25000 },
    ],
    defaultTerms: 'Includes thermal printer driver configuration, offline SQLite sync engine, and lifetime data ownership.',
  },
  'contentflow-ai': {
    name: 'ContentFlow AI (Autonomous Marketing Engine)',
    category: 'Software & AI',
    deliverables: [
      { description: 'Multi-Platform One-Prompt AI Content Generator (LinkedIn, IG, X, Blogs)', rate: 40000 },
      { description: 'Custom Brand Voice Fine-Tuned LLM Model Integration', rate: 35000 },
      { description: 'Visual Social Media Scheduling & Auto-Publishing Calendar', rate: 30000 },
      { description: 'High-ROAS Meta & Google Ad Creative Generation Suite', rate: 25000 },
    ],
    defaultTerms: 'Includes custom model prompt engineering, unlimited channel connectors, and staff video training.',
  },
  'pyrow-flow-erp': {
    name: 'Pyrow Flow ERP (Enterprise Resource Planning)',
    category: 'Software & AI',
    deliverables: [
      { description: 'Multi-Warehouse Inventory & Automated Low-Stock Reorder Engine', rate: 85000 },
      { description: 'Biometric Attendance Integration & Automated Payroll Engine', rate: 65000 },
      { description: 'Purchase Orders, Vendor Invoicing & Expense Reconciliation System', rate: 50000 },
      { description: 'Double-Entry Accounting Ledger & Executive Real-Time P&L Dashboard', rate: 60000 },
    ],
    defaultTerms: 'Includes multi-tenant schema isolation, automated daily cloud snapshots, and SOC2 compliant encryption.',
  },
  'pyrow-zaloon': {
    name: 'Pyrow Zaloon Suite (Salon, Spa & Clinic Operating System)',
    category: 'Software & AI',
    deliverables: [
      { description: 'Multi-Stylist / Doctor Appointment Slot Booking Calendar', rate: 35000 },
      { description: 'Automated WhatsApp & SMS Reminders (Zero No-Show Guarantee)', rate: 25000 },
      { description: 'Client History, Service Packages & Digital Loyalty Wallet', rate: 25000 },
      { description: 'Daily Revenue Reconciliation & Staff Commission Calculation', rate: 25000 },
    ],
    defaultTerms: 'Includes staff mobile portal, instant WhatsApp booking notifications, and client retention analytics.',
  },
  'custom-platform': {
    name: 'Custom Web & Mobile Architecture (High-Performance Bespoke)',
    category: 'Web & E-Commerce',
    deliverables: [
      { description: 'Ultra-Fast React / Vite / Next.js Web Application (99+ Core Web Vitals)', rate: 85000 },
      { description: 'Cross-Platform Mobile Application (iOS & Android)', rate: 95000 },
      { description: 'Secure Microservices Backend API & High-Availability PostgreSQL Database', rate: 65000 },
      { description: 'Enterprise Cyber Security Hardening & Zero-Downtime Deployment Pipeline', rate: 45000 },
    ],
    defaultTerms: '100% intellectual property ownership transferred on Day 1. Full source code, Figma design files & documentation.',
  },

  // --- DIGITAL MARKETING & CREATIVE SERVICES ---
  'social-media-management': {
    name: 'Social Media Management (Make Your Brand Impossible to Ignore)',
    category: 'Marketing & Ads',
    deliverables: [
      { description: 'Social Media Strategy & Multi-Channel Content Planning', rate: 25000 },
      { description: 'Creative Post & High-Engagement Reel Design (20 Posts + 10 Reels/mo)', rate: 35000 },
      { description: 'Content Scheduling, Publishing & Community Management', rate: 20000 },
      { description: 'Audience Growth, Engagement & Performance Tracking Analytics', rate: 15000 },
    ],
    defaultTerms: 'Monthly growth retainer. Includes dedicated designer, 2 revisions per post, and bi-weekly performance reporting.',
  },
  'ad-campaign-management': {
    name: 'Ad Campaign Management (Turn Clicks Into Customers)',
    category: 'Marketing & Ads',
    deliverables: [
      { description: 'Campaign Strategy, Audience Research & Full-Funnel Targeting Architecture', rate: 30000 },
      { description: 'High-Converting Ad Creative Production, Copywriting & Dynamic Hooks', rate: 25000 },
      { description: 'Lead Generation & Conversion Funnel Tracking (Pixel / CAPI / GTM)', rate: 20000 },
      { description: 'Budget Optimization, Weekly A/B Testing & ROAS Maximization', rate: 25000 },
    ],
    defaultTerms: 'Management fee excludes direct ad media spend paid to ad networks. Includes weekly performance check-ins.',
  },
  'google-ads': {
    name: 'Google Ads (Be There When Your Customers Are Searching)',
    category: 'Marketing & Ads',
    deliverables: [
      { description: 'Google Search & Performance Max Campaign Architecture', rate: 30000 },
      { description: 'High-Intent Keyword Research, Negative Match Lists & Match Type Engineering', rate: 20000 },
      { description: 'Conversion Tracking Setup (GA4, GTM, Enhanced Conversions)', rate: 20000 },
      { description: 'Weekly Bid Optimization, Quality Score Lift & Click-Through CRO', rate: 25000 },
    ],
    defaultTerms: 'Google Premier Partner best practices applied. Direct ad spend billed directly to client card.',
  },
  'youtube-ads': {
    name: 'YouTube Ads (Turn Every View Into an Opportunity)',
    category: 'Marketing & Ads',
    deliverables: [
      { description: 'YouTube Video Ad Campaign Strategy & Storyboard Scripting', rate: 25000 },
      { description: 'High-Impact Video Ad Editing (15s & 30s Skippable / Bumper Ads)', rate: 35000 },
      { description: 'In-Market Audience Targeting with Negative Placement Exclusions', rate: 20000 },
      { description: 'Brand Awareness, View-Through Attribution & Conversion Remarketing', rate: 20000 },
    ],
    defaultTerms: 'Videos delivered in 1080p/4K 60fps format with commercial licensing for all music & visual assets.',
  },
  'linkedin-ads': {
    name: 'LinkedIn Ads (Reach Decision-Makers & B2B Opportunities)',
    category: 'Marketing & Ads',
    deliverables: [
      { description: 'B2B Account-Based Marketing (ABM) Strategy & C-Suite Targeting', rate: 35000 },
      { description: 'Sponsored Content & Native LinkedIn Lead Form Campaigns', rate: 30000 },
      { description: 'High-Value Decision-Maker Retargeting & Matched Audiences', rate: 20000 },
      { description: 'Performance Analytics & Cost-Per-Qualified-Lead (CPL) Optimization', rate: 25000 },
    ],
    defaultTerms: 'Targets verified executives, directors, and purchasing managers. Fortnightly pipeline sync meetings.',
  },
  'content-marketing': {
    name: 'Content Marketing (Content That Connects. Stories That Convert)',
    category: 'Marketing & Ads',
    deliverables: [
      { description: 'Content Strategy, Editorial Calendar & Audience Persona Blueprint', rate: 25000 },
      { description: 'Brand Storytelling, Promotional Creatives & Ad Copywriting', rate: 30000 },
      { description: 'Short-Form Reels, Motion Graphics & Visual Production (15 Assets/mo)', rate: 35000 },
      { description: 'Creative Campaign Development & Cross-Platform Distribution', rate: 20000 },
    ],
    defaultTerms: '100% intellectual property handover. Includes audio licensing, branded font hierarchies, and raw source assets.',
  },
  'ecommerce-web-design': {
    name: 'E-commerce & Web Design (Your Digital Storefront. Designed to Perform)',
    category: 'Web & E-Commerce',
    deliverables: [
      { description: 'Custom Business / E-Commerce Website Development (Next.js / Shopify Plus)', rate: 65000 },
      { description: 'Bespoke UI/UX Design Engineered for Sub-Second Page Load Speeds', rate: 40000 },
      { description: 'Frictionless 1-Click Payment Gateway Integration (UPI, Cards, NetBanking)', rate: 20000 },
      { description: 'Mobile-First Responsive Layout, SEO Schema & 90 Days Maintenance', rate: 25000 },
    ],
    defaultTerms: 'Includes 100% full source code handover, production deployment, SSL setup, and 90-day warranty.',
  },
  'seo-search-engine-optimization': {
    name: 'Search Engine Optimization (Get Found. Get Noticed. Grow Organically)',
    category: 'Marketing & Ads',
    deliverables: [
      { description: 'Full Technical SEO Audit, Core Web Vitals Optimization & Schema Markup', rate: 30000 },
      { description: 'High-Intent Keyword Research, Search Intent Mapping & Content Plan', rate: 25000 },
      { description: 'On-Page Content Optimization for 10 High-Priority Commercial Pages', rate: 25000 },
      { description: 'White-Hat Authority Backlink Building & Monthly Keyword Rank Tracking', rate: 30000 },
    ],
    defaultTerms: '100% Google Search Essentials compliant. Monthly keyword ranking progress report and Google Search Console audits.',
  },
  'chatgpt-ads-ai-advertising': {
    name: 'ChatGPT Ads & AI Advertising (Be Ready for the Next Era of Advertising)',
    category: 'Marketing & Ads',
    deliverables: [
      { description: 'AI Advertising Strategy & Emerging AI Search Visibility Blueprint', rate: 35000 },
      { description: 'Brand Discovery Optimization (ChatGPT, Perplexity & Gemini)', rate: 30000 },
      { description: 'AI-Assisted Content Strategy & Knowledge Graph Injection Plan', rate: 25000 },
      { description: 'Campaign Research, Early Adopter Access & Strategic Advisory', rate: 20000 },
    ],
    defaultTerms: 'ChatGPT advertising availability depends on OpenAI advertising platform rollouts. Strategic advisory & execution.',
  },
  'influencer-marketing': {
    name: 'Influencer Marketing (Real People. Real Influence. Real Brand Impact)',
    category: 'Marketing & Ads',
    deliverables: [
      { description: 'Influencer Discovery, Credibility Verification & Demographics Audit', rate: 25000 },
      { description: 'Creator Outreach, Contract Negotiations & Product Seeding Logistics', rate: 30000 },
      { description: 'Campaign Creative Direction & Co-Branded Content Approval Engine', rate: 25000 },
      { description: 'Custom UTM Link Tracking, Influencer Performance & ROI Reporting', rate: 20000 },
    ],
    defaultTerms: 'Creator fee payouts billed at actuals. Agency management fee covers curation, negotiations, and tracking.',
  },
  'pyrow-360-growth-partner': {
    name: 'PYROW 360° Growth Partner (Full Marketing + Web + Ads Retainer)',
    category: 'All-in-One Growth',
    deliverables: [
      { description: 'Omnichannel Paid Ads Management (Google + Meta + LinkedIn)', rate: 55000 },
      { description: 'Daily Social Media Management, Post Creatives & 12 Reels/mo', rate: 45000 },
      { description: 'Continuous Technical SEO, Core Web Vitals & Weekly Link Building', rate: 35000 },
      { description: 'Landing Page CRO & Continuous High-Performance Web Optimizations', rate: 25000 },
    ],
    defaultTerms: 'Dedicated growth manager, bi-weekly strategic sprint calls, 24/7 Slack support, and live executive dashboard.',
  },
};
