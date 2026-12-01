import fs from 'fs';

const SUPABASE_PAT = process.env.SUPABASE_PAT || '';
const PROJECT_REF = process.env.SUPABASE_PROJECT_REF || 'dgpkfrkhmkvywsgezhxh';

// 12 Mingled Pillars: Blending Engineering, Development, Marketing, Lead Generation & Business Growth
const PILLARS = [
  {
    theme: "Conversion-Driven Web & Funnels",
    category: "Development & Growth",
    ad_style: "executive_strategy",
    templates: [
      {
        main: "Why Spend ₹5 Lakhs on Ads If Your",
        highlight: "Website Takes 4 Seconds to Load? ⏳",
        slogan: "Every 1-second delay drops ad conversions by 20%. Build ultra-fast custom web apps.",
        cta: "TURN TRAFFIC INTO PAYING CLIENTS WITH PyRow",
        concept: "Paid ads bring visitors, but slow and clunky websites lose them. PyRow builds sub-second, conversion-optimized web platforms that turn clicks into qualified leads.",
        ad_prompt: "Modern executive laptop displaying sleek conversion dashboard, rising green revenue graph, subtle sunlit office setting, PyRow branding, crisp typography."
      },
      {
        main: "Your Corporate Website Shouldn't Be a",
        highlight: "Digital Brochure. It Should Sell. 💼",
        slogan: "High-converting landing pages engineered with frictionless lead funnels.",
        cta: "ENGINEER INBOUND LEAD FUNNELS WITH PyRow",
        concept: "Static brochures don't convert modern buyers. Interactive calculators, 1-click booking, and instant quotes turn casual visitors into closed deals.",
        ad_prompt: "Isometric floating website mockup with high conversion badges, lead capture forms, glowing purple accents, PyRow official logo."
      },
      {
        main: "Double Your Inbound Leads Without",
        highlight: "Increasing Ad Spend 📈",
        slogan: "Eliminate form friction, speed up page loads, and guide users to buy.",
        cta: "MAXIMIZE YOUR CONVERSION RATE WITH PyRow",
        concept: "The highest ROI in digital marketing comes from conversion rate optimization. Custom software tailored to your sales funnel doubles leads with zero extra ad spend.",
        ad_prompt: "Split analytics view showing conversion jumping from 1.2% to 3.8%, bright green upward trend line, clean glassmorphic card."
      }
    ]
  },
  {
    theme: "The Spreadsheet & Manual Trap",
    category: "Operations & Automation",
    ad_style: "split_comparison",
    templates: [
      {
        main: "Stop Running a Growing Business on",
        highlight: "Broken Spreadsheets ❌",
        slogan: "Replace 12 disjointed Excel sheets with 1 custom PyRow software engine.",
        cta: "TURN SPREADSHEET CHAOS INTO SCALABLE CODE",
        concept: "Manual data entry leaks revenue, creates customer friction, and causes costly billing errors. Centralize your entire business into one custom source of truth.",
        ad_prompt: "Side-by-side comparison: chaotic red spreadsheets with formula errors vs clean purple PyRow cloud dashboard."
      },
      {
        main: "One Mistyped Formula Just Cost You",
        highlight: "A Client Relationship 📉",
        slogan: "Automated business rules and database validations prevent human errors.",
        cta: "ELIMINATE MANUAL ERRORS WITH PyRow",
        concept: "Formulas break when teams scale. Database constraints and automated pipelines enforce perfection on every order, invoice, and quotation.",
        ad_prompt: "Minimalist high-contrast card highlighting manual risk vs automated software protection, glowing purple indicators."
      },
      {
        main: "Is Your Team Spending 15 Hours Weekly",
        highlight: "Copy-Pasting Data Across Apps? ⏳",
        slogan: "Automate sync between billing, inventory, and CRM with zero human touch.",
        cta: "RECLAIM 60+ HOURS EVERY MONTH WITH PyRow",
        concept: "High-value employees shouldn't be copy-pasting numbers. Automate routine data sync and free your team to focus on sales and client happiness.",
        ad_prompt: "Productivity bar chart showing 60+ hours reclaimed, clean modern typography, sleek brand pill CTA."
      }
    ]
  },
  {
    theme: "WhatsApp & Omnichannel Marketing",
    category: "Marketing Automation",
    ad_style: "cyber_glassmorphic",
    templates: [
      {
        main: "Respond to Inbound Leads in 30 Seconds,",
        highlight: "Not 3 Hours ⚡",
        slogan: "Connect WhatsApp Business API directly to your sales pipeline and CRM.",
        cta: "CLOSE LEADS 3X FASTER WITH PyRow",
        concept: "Leads contacted within 5 minutes are 21x more likely to convert. Automated WhatsApp workflows instantly qualify leads and book appointments while interest is hot.",
        ad_prompt: "Dark cyber phone mockup with glowing purple WhatsApp notification, 98% open rate badge, sleek glassmorphic card."
      },
      {
        main: "Recover 25% of Lost Sales With",
        highlight: "Smart WhatsApp Retargeting 💬",
        slogan: "Automated abandoned checkout reminders, payment links, and order updates.",
        cta: "RECOVER ABANDONED SALES WITH PyRow",
        concept: "Email open rates hover at 15%; WhatsApp open rates exceed 98%. Deliver automated personalized payment links that recover lost revenue automatically.",
        ad_prompt: "Floating glass metrics showing 25% recovered checkout rate, WhatsApp icon, glowing neon purple border."
      },
      {
        main: "Instant Quotations & PDF Invoices Sent",
        highlight: "Straight to WhatsApp 📄",
        slogan: "Generate GST invoices and payment links automatically upon order close.",
        cta: "AUTOMATE BILLING & DELIVERY WITH PyRow",
        concept: "Stop drafting manual PDF quotes in Canva or Word. PyRow generates and dispatches branded invoices and tracking links directly to clients in real-time.",
        ad_prompt: "Sleek document icon morphing into WhatsApp checkmarks, fast execution badge, official PyRow wordmark."
      }
    ]
  },
  {
    theme: "Rapid Execution & High Velocity",
    category: "Product Engineering",
    ad_style: "executive_strategy",
    templates: [
      {
        main: "From an Idea to a",
        highlight: "Growing Business 🚀",
        slogan: "Launch production-grade software in weeks, not endless agency quarters.",
        cta: "TURN YOUR BUSINESS IDEA INTO REALITY WITH PyRow",
        concept: "Great businesses aren't built on 12-month roadmaps. They launch an MVP in 3 weeks, test in front of real customers, and scale iteratively.",
        ad_prompt: "Sunlit executive office desk with glass whiteboard roadmap, laptop showing rising revenue, coffee mug with PyRow logo, book stack."
      },
      {
        main: "Don't Spend 9 Months Building What",
        highlight: "Could Launch in 30 Days ⚡",
        slogan: "High-velocity MVP engineering built on enterprise-ready cloud foundations.",
        cta: "ACCELERATE TIME-TO-MARKET WITH PyRow",
        concept: "Speed wins markets. Test your value proposition in front of real paying clients before your competitors even finish their wireframes.",
        ad_prompt: "Velocity timeline comparison: 30 days sprint vs 9 months agency delay, bright purple progress bar."
      },
      {
        main: "Validate Your Product Idea",
        highlight: "Before Your Competitor Does 🏁",
        slogan: "Agile delivery, transparent weekly staging links, and zero technical debt.",
        cta: "SHIP PRODUCTION-READY CODE WITH PyRow",
        concept: "Move faster than established incumbents. With custom modular software, you adapt instantly to customer feedback and capture market share.",
        ad_prompt: "Speedometer gauge pinned at maximum velocity, modern dark theme, glowing purple CTA pill."
      }
    ]
  },
  {
    theme: "Custom Client Portals & Invoicing",
    category: "Client Experience & Revenue",
    ad_style: "tech_blueprint",
    templates: [
      {
        main: "Give Clients a White-Glove VIP Portal",
        highlight: "Instead of Cluttered Email Threads 🌟",
        slogan: "Custom client portals for project status, invoice payments, and file sharing.",
        cta: "ELEVATE YOUR CLIENT EXPERIENCE WITH PyRow",
        concept: "Clients judge your capability by the tools you provide. A custom branded client portal instantly elevates your perceived value and justifies premium pricing.",
        ad_prompt: "Sleek client dashboard mockup with login screen, active project milestones, automated invoice download button."
      },
      {
        main: "Automate Recurring Billing & Invoices",
        highlight: "With Zero Manual Follow-ups 💳",
        slogan: "Integrated GST, automated payment links, and auto-reconciliation.",
        cta: "GET PAID 3X FASTER WITH PyRow",
        concept: "Cash flow accelerates when invoicing and payment collections are frictionless. Automated reminders and 1-click UPI payments get you paid on time.",
        ad_prompt: "Payment success card with green checkmark, automated GST breakdown, modern financial software aesthetic."
      },
      {
        main: "Role-Based Access Control For Your",
        highlight: "Entire Organization 🔐",
        slogan: "Give managers, accountants, and staff the exact permissions they need.",
        cta: "SECURE YOUR BUSINESS DATA WITH PyRow",
        concept: "Granular security, detailed audit logs, and zero unauthorized data leakage. Safeguard proprietary company pricing and customer records.",
        ad_prompt: "Security shield with role hierarchy diagrams: Admin, Manager, Finance, Staff, glowing purple security node."
      }
    ]
  },
  {
    theme: "Performance Marketing & Ad Tracking",
    category: "Marketing & Analytics",
    ad_style: "cyber_glassmorphic",
    templates: [
      {
        main: "Are iOS Updates & Ad Blockers",
        highlight: "Blinding Your Meta & Google Ads? 🎯",
        slogan: "Implement server-side tracking (CAPI) for 100% accurate ad attribution.",
        cta: "FIX YOUR AD ATTRIBUTION WITH PyRow",
        concept: "Client-side tracking pixels lose up to 30% of conversion data due to ad blockers and browser privacy. Server-side tracking feeds pure data back to ad algorithms to lower your CPA.",
        ad_prompt: "Server-side tracking diagram: Browser -> Edge Cloud -> Meta API with 100% match score badge, dark neon cyber theme."
      },
      {
        main: "Executive Dashboards: See Your Entire Business",
        highlight: "Numbers in Under 10 Seconds 📊",
        slogan: "Live revenue, customer acquisition cost (CAC), and lifetime value (LTV) at a glance.",
        cta: "LEAD WITH REAL-TIME CLARITY WITH PyRow",
        concept: "Stop waiting for end-of-month accountant spreadsheets. Monitor live revenue, gross margin per product, and marketing ROAS in one clean command center.",
        ad_prompt: "Glassmorphic executive cockpit with live KPI meters: CAC, LTV, ROAS, Net Revenue, ultra-crisp typography."
      },
      {
        main: "Stop Flying Blind: Track Every Rupee",
        highlight: "From First Ad Click to Cash in Bank 💰",
        slogan: "End-to-end attribution connecting ad campaigns directly to bank settlements.",
        cta: "MEASURE REAL ROI WITH PyRow",
        concept: "Vanity metrics like likes and impressions don't pay payroll. PyRow builds attribution models that link ad spend directly to completed bank deposits.",
        ad_prompt: "Financial growth visualization connecting ad funnel directly to bank deposit confirmation, glowing purple accents."
      }
    ]
  },
  {
    theme: "Offline-First Retail & POS Billing",
    category: "Retail & Field Tech",
    ad_style: "split_comparison",
    templates: [
      {
        main: "What Happens to Your Billing When",
        highlight: "The Internet Drops? 🔌",
        slogan: "Offline-first architecture keeps registers ringing without Wi-Fi interruptions.",
        cta: "KEEP BILLING UNSTOPPABLE WITH PyRow",
        concept: "Cloud-only billing fails when your store internet flickers. PyRow offline-first architecture stores transactions locally and auto-syncs the moment Wi-Fi reconnects.",
        ad_prompt: "Comparison card: Stalled register with error screen vs PyRow offline register printing thermal receipts smoothly."
      },
      {
        main: "Sub-Second Barcode Scanning &",
        highlight: "Instant Thermal Printing 🧾",
        slogan: "High-speed retail checkout software built for peak holiday queues.",
        cta: "ACCELERATE YOUR CHECKOUT COUNTER WITH PyRow",
        concept: "Long billing queues lose customers and reduce repeat visits. Make your checkout experience lightning fast with keyboard shortcuts and instant receipt generation.",
        ad_prompt: "High-speed barcode scanner with laser beam, sub-second latency badge (<100ms), modern retail POS design."
      },
      {
        main: "Real-Time Stock & Multi-Branch",
        highlight: "Inventory Without Blindspots 📦",
        slogan: "Instant visibility across warehouses, purchase orders, and point-of-sale.",
        cta: "SYNCHRONIZE YOUR ENTIRE SUPPLY CHAIN WITH PyRow",
        concept: "Never oversell or suffer out-of-stock complaints again. Track stock movements between central warehouses and retail counters in real-time.",
        ad_prompt: "Multi-branch node network connecting 3 retail stores to central warehouse, glowing green sync indicators."
      }
    ]
  },
  {
    theme: "SEO & Ultra-Fast Web Velocity",
    category: "Development & SEO",
    ad_style: "executive_strategy",
    templates: [
      {
        main: "Why WordPress & Plugins Are",
        highlight: "Killing Your Google Ranking 🐌",
        slogan: "Bloated themes fail Core Web Vitals. Switch to modern headless Next.js.",
        cta: "RANK HIGHER WITH ULTRA-FAST CODE AT PyRow",
        concept: "Google penalizes slow, plugin-heavy websites. PyRow builds custom headless web applications scoring 99+ on Google Lighthouse to capture top organic rankings.",
        ad_prompt: "Google Lighthouse score card showing 100/100 performance, green circles, ultra-fast speed badge."
      },
      {
        main: "Dominate Google Search With",
        highlight: "Programmatic SEO Architecture 🔍",
        slogan: "Automatically generate hundreds of high-ranking landing pages from your database.",
        cta: "SCALE ORGANIC TRAFFIC EXPONENTIALLY WITH PyRow",
        concept: "Writing 500 blog posts manually takes years. Programmatic SEO automatically generates dynamic, optimized pages for every location and service your business offers.",
        ad_prompt: "SEO growth graph showing organic search visitors climbing steeply, magnifying glass icon, clean purple layout."
      },
      {
        main: "Your Codebase Is Your Storefront:",
        highlight: "Make It Unfairly Fast ⚡",
        slogan: "Instant page transitions, optimistic UI updates, and zero layout shift.",
        cta: "BUILD DELIGHTFUL USER EXPERIENCES WITH PyRow",
        concept: "Sub-second responsiveness creates an instinctive feeling of quality and trust. When your web application feels instantaneous, conversions naturally rise.",
        ad_prompt: "Split-second comparison: 0.2s load time vs 4.8s industry average, modern aesthetic typography."
      }
    ]
  },
  {
    theme: "AI Automation & Business Agents",
    category: "AI & Automation",
    ad_style: "cyber_glassmorphic",
    templates: [
      {
        main: "Extract Invoice Data in 2 Seconds With",
        highlight: "Intelligent Document AI 📄",
        slogan: "No more manual typing. Auto-parse PDF invoices directly into your accounting books.",
        cta: "AUTOMATE DATA EXTRACTION WITH PyRow",
        concept: "Save hundreds of hours by automating document scanning, OCR, and reconciliation. Upload a photo or PDF and let AI populate line items, tax, and totals in seconds.",
        ad_prompt: "Intelligent document scanning animation extracting invoice fields with purple scanning laser, modern cyber card."
      },
      {
        main: "Train an AI Assistant on Your Exact",
        highlight: "Company Knowledge Base 🤖",
        slogan: "Answer customer queries 24/7 with zero hallucinations and instant accuracy.",
        cta: "DEPLOY INTELLIGENT CUSTOMER SUPPORT WITH PyRow",
        concept: "Equip your customers and support agents with immediate, context-aware answers. Custom RAG pipelines ensure your AI only cites your approved company documentation.",
        ad_prompt: "AI chat assistant interface answering customer query with verified reference tags, glowing purple accents."
      },
      {
        main: "Predict Demand & Prevent Stockouts With",
        highlight: "Machine Learning Forecasting 📈",
        slogan: "Smart algorithms analyze seasonal trends and auto-suggest supplier orders.",
        cta: "MAKE DATA-BACKED PURCHASING DECISIONS WITH PyRow",
        concept: "Stop guessing re-order quantities. Let historical sales patterns and lead times predict your optimal inventory levels before shortages impact revenue.",
        ad_prompt: "Predictive trend curve forecasting next quarter stock requirements, glowing purple forecast cones."
      }
    ]
  },
  {
    theme: "Full Ownership vs The SaaS Trap",
    category: "Business Strategy",
    ad_style: "split_comparison",
    templates: [
      {
        main: "Why Pay $30,000/Year For Generic SaaS",
        highlight: "That Doesn't Fit Your Flow? 💸",
        slogan: "Own your software. Custom ERP built precisely around your operational advantage.",
        cta: "GET SOFTWARE TAILORED 100% TO YOU WITH PyRow",
        concept: "Off-the-shelf SaaS forces your team to bend their workflows to someone else's software. Custom software fits your exact competitive advantages and carries zero recurring seat fees.",
        ad_prompt: "Comparison card: $30k recurring per-user SaaS license fees vs 100% owned custom PyRow system with zero seat fees."
      },
      {
        main: "Stop Paying Expensive Per-User Fees",
        highlight: "As Your Company Grows 👥",
        slogan: "Scaling your team shouldn't trigger an automatic 50% price hike from your software vendor.",
        cta: "TAKE TOTAL CONTROL OF YOUR COSTS WITH PyRow",
        concept: "Traditional SaaS penalizes company growth by charging per seat. With PyRow custom software, add 10 or 1,000 staff members without paying a rupee more in license fees.",
        ad_prompt: "Cost comparison curve showing SaaS costs skyrocketing vs flat custom software ownership."
      },
      {
        main: "Your Business Process Is Your Moat.",
        highlight: "Don't Compromise on Generic Tools 🛡️",
        slogan: "Build proprietary software that competitors cannot buy off the shelf.",
        cta: "BUILD YOUR UNFAIR ADVANTAGE WITH PyRow",
        concept: "If you use the same generic tools as everyone else, you deliver the same generic customer experience. Custom software turns your unique workflow into an insurmountable competitive moat.",
        ad_prompt: "Fortress moat metaphor with digital circuitry and glowing purple shield, official PyRow branding."
      }
    ]
  },
  {
    theme: "Cloud Reliability & Scalability",
    category: "Cloud Architecture",
    ad_style: "cyber_glassmorphic",
    templates: [
      {
        main: "Can Your Server Handle 50,000 Users",
        highlight: "During Flash Sales? ⚡",
        slogan: "Auto-scaling serverless cloud architectures engineered for 99.99% uptime.",
        cta: "SCALE INFRASTRUCTURE EFFORTLESSLY WITH PyRow",
        concept: "Traffic spikes should bring celebration, not server crashes and 502 Bad Gateway errors. PyRow engineers auto-scaling systems that handle high traffic effortlessly.",
        ad_prompt: "Traffic surge visualization handling 50k concurrent requests with zero latency spike, glowing neon metrics."
      },
      {
        main: "Zero Downtime Deployments Are Not A Luxury,",
        highlight: "They Are A Requirement 🛡️",
        slogan: "Ship bug fixes and new features without interrupting active customers.",
        cta: "UPGRADE TO MODERN CI/CD PIPELINES WITH PyRow",
        concept: "Deploy updates seamlessly in the background while your users complete checkout. Modern blue-green deployments mean your app is always accessible 24/7/365.",
        ad_prompt: "CI/CD pipeline diagram with seamless zero downtime switchover, green operational checkmarks."
      },
      {
        main: "Slash Your AWS Cloud Bills by",
        highlight: "Up to 40% With Optimization 💰",
        slogan: "Efficient database indexes, cached queries, and right-sized compute.",
        cta: "OPTIMIZE YOUR CLOUD SPEND WITH PyRow",
        concept: "Bad code burns server money. Smart architecture, query indexing, and caching cut operational cloud costs drastically while speeding up user response times.",
        ad_prompt: "Cloud cost optimization meter showing 40% reduction, clean modern typography, PyRow pill CTA."
      }
    ]
  },
  {
    theme: "Founder Strategy & Tech Partner",
    category: "Strategic Growth",
    ad_style: "executive_strategy",
    templates: [
      {
        main: "You Don't Need an In-House 10-Person Team.",
        highlight: "You Need the Right Tech Partner 🤝",
        slogan: "Full-cycle software engineering: product design, backend architecture, and growth tech.",
        cta: "PARTNER WITH PyRow FOR YOUR TECH JOURNEY",
        concept: "Skip recruitment delays, costly overhead, and management headaches. PyRow acts as your senior engineering team delivering world-class software that drives real revenue.",
        ad_prompt: "Executive strategy session setting, sleek laptop displaying client growth milestones, branded PyRow coffee mug."
      },
      {
        main: "Clear Transparent Sprints:",
        highlight: "No Black Boxes, No Surprises 📦",
        slogan: "Weekly demos, production staging links, and direct communication with lead engineers.",
        cta: "EXPERIENCE TRANSPARENT DEVELOPMENT WITH PyRow",
        concept: "Know exactly what is being built every week with tangible working software. No jargon, no hidden delays—just steady, predictable progress.",
        ad_prompt: "Weekly sprint board with green completed deliverables, transparent roadmap, modern executive aesthetic."
      },
      {
        main: "Ready to Build Something Incredible?",
        highlight: "Let's Bring Your Vision to Life ✨",
        slogan: "From initial napkin architecture to millions of daily customer transactions.",
        cta: "START YOUR NEXT CHAPTER WITH PyRow",
        concept: "Every major enterprise started as an idea. With PyRow as your technology and growth partner, turn your vision into an unstoppable, scalable digital reality.",
        ad_prompt: "Aspirational modern office desk with sunlit cityscape view, laptop showing rising trajectory, glowing purple CTA pill."
      }
    ]
  }
];

function generateCaption(item, day, category) {
  return `Day ${day} • ${category || item.category || 'Enterprise Tech'} Insights 💡\n\n${item.concept}\n\n👉 Key Takeaway: ${item.slogan}\n\nAt PyRow, we bridge the gap between world-class software development and high-converting growth marketing. We engineer custom web apps, automated business systems, and scalable cloud architectures designed to drive real revenue.\n\n🌐 Explore our solutions: https://pyrow.in\n📩 DM us or connect to turn your business idea into reality.\n\n#PyRow #SoftwareDevelopment #GrowthMarketing #CustomSoftware #BusinessAutomation #ConversionOptimization #TechVelocity #B2B #Startups #DigitalTransformation`;
}

function escapeSql(str) {
  if (!str) return "''";
  return "'" + String(str).replace(/'/g, "''") + "'";
}

async function runSqlQuery(query) {
  const res = await fetch(`https://api.supabase.com/v1/projects/${PROJECT_REF}/database/query`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${SUPABASE_PAT}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ query })
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`SQL Query failed (${res.status}): ${err}`);
  }
  return res.json();
}

async function seedMingled365Days() {
  console.log('🚀 Generating 365 MINGLED days blending Development, Marketing, Operations & Growth...');
  const rows = [];
  
  const WEEKLY_7_TEMPLATES = [
    'executive_strategy',
    'split_comparison',
    'cyber_glassmorphic',
    'checklist_audit',
    'metric_callout',
    'tech_blueprint',
    'bold_quote_insight',
  ];

  // Interleave across all 12 pillars round-robin so every day and every week is varied!
  let day = 1;
  while (day <= 365) {
    // Pick pillar round-robin
    const pillarIndex = (day - 1) % PILLARS.length;
    const pillar = PILLARS[pillarIndex];
    // Pick template inside the pillar
    const templateIndex = Math.floor((day - 1) / PILLARS.length) % pillar.templates.length;
    const template = pillar.templates[templateIndex];

    const item = {
      day_number: day,
      category: pillar.category,
      ad_style: WEEKLY_7_TEMPLATES[(day - 1) % 7],
      headline_main: template.main,
      headline_highlight: template.highlight,
      slogan: template.slogan,
      cta_badge: template.cta,
      concept: template.concept,
      image_prompt: template.ad_prompt,
      caption: generateCaption(template, day, pillar.category),
      hashtags: ['PyRow', 'SoftwareDevelopment', 'GrowthMarketing', 'BusinessAutomation', 'B2B', 'TechVelocity'],
      status: 'pending'
    };
    rows.push(item);
    day++;
  }

  console.log(`Generated ${rows.length} mingled rows. Updating Supabase in batches of 50...`);

  // Batch insert into Supabase
  const batchSize = 50;
  for (let i = 0; i < rows.length; i += batchSize) {
    const batch = rows.slice(i, i + batchSize);
    const valueTuples = batch.map(r => {
      const hashtagsSql = "ARRAY[" + r.hashtags.map(h => escapeSql(h)).join(',') + "]";
      return `(
        ${r.day_number},
        ${escapeSql(r.category)},
        ${escapeSql(r.ad_style)},
        ${escapeSql(r.headline_main)},
        ${escapeSql(r.headline_highlight)},
        ${escapeSql(r.slogan)},
        ${escapeSql(r.cta_badge)},
        ${escapeSql(r.caption)},
        ${hashtagsSql},
        ${escapeSql(r.image_prompt)},
        ${escapeSql(r.status)}
      )`;
    }).join(',\n');

    const sql = `
      INSERT INTO public.social_content_calendar (
        day_number,
        category,
        ad_style,
        headline_main,
        headline_highlight,
        slogan,
        cta_badge,
        caption,
        hashtags,
        image_prompt,
        status
      ) VALUES
      ${valueTuples}
      ON CONFLICT (day_number) DO UPDATE SET
        category = EXCLUDED.category,
        ad_style = EXCLUDED.ad_style,
        headline_main = EXCLUDED.headline_main,
        headline_highlight = EXCLUDED.headline_highlight,
        slogan = EXCLUDED.slogan,
        cta_badge = EXCLUDED.cta_badge,
        caption = EXCLUDED.caption,
        hashtags = EXCLUDED.hashtags,
        image_prompt = EXCLUDED.image_prompt,
        status = 'pending',
        image_url = NULL,
        published_at = NULL,
        buffer_linkedin_id = NULL,
        buffer_instagram_id = NULL,
        updated_at = NOW();
    `;

    console.log(`Inserting days ${batch[0].day_number} to ${batch[batch.length - 1].day_number}...`);
    await runSqlQuery(sql);
  }

  console.log('✅ Successfully seeded and mingled all 365 days in Supabase public.social_content_calendar!');
}

seedMingled365Days().catch(err => {
  console.error('❌ Failed seeding mingled calendar:', err);
});
