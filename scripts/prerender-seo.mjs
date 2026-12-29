import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import ts from 'typescript';

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, 'dist');
const PUBLIC_DIR = path.join(ROOT, 'public');
const CATALOG_PATH = path.join(ROOT, 'src', 'data', 'regionalSeoCatalog.ts');
const INDUSTRIES_PATH = path.join(ROOT, 'src', 'data', 'industriesCatalog.ts');

function loadTsModule(filePath, filename) {
  const tsSource = fs.readFileSync(filePath, 'utf8');
  const transpiled = ts.transpileModule(tsSource, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
    },
  });

  const mod = { exports: {} };
  const sandbox = {
    module: mod,
    exports: mod.exports,
  };
  vm.runInNewContext(transpiled.outputText, sandbox, { filename });
  return mod.exports;
}

function loadCatalog() {
  return {
    ...loadTsModule(CATALOG_PATH, 'regionalSeoCatalog.js'),
    ...loadTsModule(INDUSTRIES_PATH, 'industriesCatalog.js'),
  };
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function replaceOrInsertTag(html, regex, replacement) {
  if (regex.test(html)) {
    return html.replace(regex, replacement);
  }
  return html.replace('</head>', `  ${replacement}\n</head>`);
}

function buildFaqSchema(faqs = []) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

function buildBreadcrumbSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

function buildRichItemBodyHtml(item, locationText = '') {
  const suffix = locationText ? ` in ${escapeHtml(locationText)}` : '';
  return `
    <p>${escapeHtml(item.summary)}${locationText ? ` Deployed across ${escapeHtml(locationText)}.` : ''}</p>
    <h2>Key Features${suffix}</h2>
    <ul>${(item.features || []).map((f) => `<li>${escapeHtml(f)}</li>`).join('')}</ul>
    ${item.idealFor?.length ? `<h2>Ideal For${suffix}</h2><ul>${item.idealFor.map((i) => `<li>${escapeHtml(i)}</li>`).join('')}</ul>` : ''}
    ${item.howItWorks?.length ? `<h2>How It Works</h2><ol>${item.howItWorks.map((s) => `<li><strong>${escapeHtml(s.title)}:</strong> ${escapeHtml(s.detail)}</li>`).join('')}</ol>` : ''}
    ${(item.guideSections || []).map((g) => `<section><h2>${escapeHtml(g.heading)}</h2><p>${escapeHtml(g.body)}</p></section>`).join('')}
    ${item.faqs?.length ? `<h2>Frequently Asked Questions</h2>${item.faqs.map((f) => `<div><h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p></div>`).join('')}` : ''}`;
}

function buildRouteEntries(MAIN_PRODUCTS, CORE_REGIONAL_PRODUCTS, MAIN_SERVICES, CORE_REGIONAL_SERVICES, REGIONAL_LOCATIONS, PRIORITY_FOCUS_SLUGS, INDUSTRIES_CATALOG, PRIORITY_INDUSTRY_SOLUTIONS) {
  const today = new Date().toISOString().slice(0, 10);

  const staticRoutes = [
    { path: '/', changefreq: 'weekly', priority: '1.0' },
    { path: '/services', changefreq: 'monthly', priority: '0.9' },
    { path: '/products', changefreq: 'weekly', priority: '0.9' },
    { path: '/pricing', changefreq: 'weekly', priority: '0.9' },
    { path: '/solutions', changefreq: 'monthly', priority: '0.9' },
    { path: '/industries', changefreq: 'weekly', priority: '0.9' },
    { path: '/integrations', changefreq: 'monthly', priority: '0.85' },
    { path: '/compare', changefreq: 'monthly', priority: '0.85' },
    { path: '/tools', changefreq: 'monthly', priority: '0.85' },
    { path: '/templates', changefreq: 'monthly', priority: '0.85' },
    { path: '/platforms', changefreq: 'monthly', priority: '0.85' },
    { path: '/alternatives', changefreq: 'monthly', priority: '0.85' },
    { path: '/locations', changefreq: 'weekly', priority: '0.95' },
    { path: '/case-studies', changefreq: 'monthly', priority: '0.8' },
    { path: '/portfolio', changefreq: 'monthly', priority: '0.8' },
    { path: '/about', changefreq: 'monthly', priority: '0.7' },
    { path: '/contact', changefreq: 'monthly', priority: '0.8' },
    { path: '/blogs', changefreq: 'weekly', priority: '0.7' },
    { path: '/privacy-policy', changefreq: 'yearly', priority: '0.3' },
    { path: '/terms', changefreq: 'yearly', priority: '0.3' },
  ];

  const seoPages = [];

  // /pricing
  seoPages.push({
    route: '/pricing',
    title: 'Software, Website & Marketing Pricing | Pyrow',
    description:
      'Simple, transparent pricing for GST Billing, POS Software, CRM, Cloud ERP, Websites, and Digital Marketing across Puducherry, Karaikal & Tamil Nadu.',
    keywords: 'POS Software Price, GST Billing Software Price, Website Development Cost Puducherry Tamil Nadu',
    h1: 'Clear Pricing for Every Business Size',
    bodyHtml: `<p>Plans starting from ₹999/month for GST Billing, ₹1,499/month for POS Software, ₹1,999/month for CRM, and ₹15,000 for Business Websites.</p>`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Pyrow Software & Marketing Pricing',
      url: 'https://pyrow.in/pricing',
    },
    priority: '0.9',
    changefreq: 'weekly',
  });

  // /locations directory
  seoPages.push({
    route: '/locations',
    title: 'Software Solutions in Puducherry, Karaikal & Tamil Nadu | Pyrow',
    description:
      'POS Software, GST Billing, CRM & Cloud ERP deployed across Puducherry, Karaikal, and all 38 districts of Tamil Nadu with local support.',
    keywords: 'POS Software Puducherry, Billing Software Karaikal, ERP Tamil Nadu, CRM Software Chennai Coimbatore Madurai',
    h1: 'Enterprise POS, GST Billing, CRM & ERP Across Puducherry, Karaikal & Tamil Nadu',
    bodyHtml: `
      <p>Explore Pyrow regional software solutions across Puducherry, Karaikal, and all 38 districts of Tamil Nadu.</p>
      <ul>
        ${MAIN_PRODUCTS.map((p) => `<li><a href="/products/${p.slug}">${escapeHtml(p.name)} — ${escapeHtml(p.tagline)}</a></li>`).join('\n        ')}
        ${REGIONAL_LOCATIONS.map((l) => `<li><a href="/locations/${l.slug}">${escapeHtml(l.name)} (${escapeHtml(l.region)})</a></li>`).join('\n        ')}
      </ul>`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Pyrow Regional Software Directory — Puducherry, Karaikal & Tamil Nadu',
      url: 'https://pyrow.in/locations',
    },
    priority: '0.95',
    changefreq: 'weekly',
  });

  // /products/:productSlug
  for (const prod of MAIN_PRODUCTS) {
    const route = `/products/${prod.slug}`;
    seoPages.push({
      route,
      title: `Best ${prod.name} (${prod.shortName}) for Retail & Enterprises | Pyrow`,
      description: `${prod.summary} Starting ${prod.startingPrice}.`,
      keywords: `${prod.name}, Best ${prod.name}, ${prod.shortName}, ${prod.name} India, ${prod.name} Tamil Nadu, ${prod.name} Puducherry, Pyrow`,
      h1: `${prod.name} — ${prod.tagline}`,
      bodyHtml: `
        ${buildRichItemBodyHtml(prod)}
        <nav>${REGIONAL_LOCATIONS.slice(0, 18).map((l) => `<a href="/locations/${l.slug}/${prod.slug}">${escapeHtml(prod.name)} in ${escapeHtml(l.name)}</a>`).join(' | ')}</nav>`,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: `Pyrow ${prod.name}`,
          applicationCategory: prod.category,
          operatingSystem: 'Web, Cloud, Android, iOS, Windows',
          description: prod.summary,
          url: `https://pyrow.in${route}`,
          offers: { '@type': 'Offer', priceCurrency: 'INR', description: prod.startingPrice },
        },
        ...(prod.faqs?.length ? [buildFaqSchema(prod.faqs)] : []),
        buildBreadcrumbSchema([
          { name: 'Home', url: 'https://pyrow.in/' },
          { name: 'Products', url: 'https://pyrow.in/products' },
          { name: prod.name, url: `https://pyrow.in${route}` },
        ]),
      ],
      priority: '0.92',
      changefreq: 'weekly',
    });
  }

  // /services/:serviceSlug
  for (const svc of MAIN_SERVICES) {
    const route = `/services/${svc.slug}`;
    seoPages.push({
      route,
      title: `Best ${svc.name} (${svc.shortName}) — Complete Guide | Pyrow`,
      description: `${svc.summary} Starting ${svc.startingPrice}.`,
      keywords: `${svc.name}, Best ${svc.name}, ${svc.shortName}, ${svc.name} India, ${svc.name} Tamil Nadu, ${svc.name} Puducherry, Pyrow`,
      h1: `${svc.name} — ${svc.tagline}`,
      bodyHtml: `
        ${buildRichItemBodyHtml(svc)}
        <nav>${REGIONAL_LOCATIONS.filter((l) => l.priority !== 'P2').slice(0, 18).map((l) => `<a href="/locations/${l.slug}/${svc.slug}">${escapeHtml(svc.name)} in ${escapeHtml(l.name)}</a>`).join(' | ')}</nav>`,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: svc.name,
          description: svc.summary,
          provider: { '@type': 'Organization', name: 'Pyrow Technologies', url: 'https://pyrow.in' },
          url: `https://pyrow.in${route}`,
          offers: { '@type': 'Offer', priceCurrency: 'INR', description: svc.startingPrice },
        },
        ...(svc.faqs?.length ? [buildFaqSchema(svc.faqs)] : []),
        buildBreadcrumbSchema([
          { name: 'Home', url: 'https://pyrow.in/' },
          { name: 'Services', url: 'https://pyrow.in/services' },
          { name: svc.name, url: `https://pyrow.in${route}` },
        ]),
      ],
      priority: '0.92',
      changefreq: 'weekly',
    });
  }

  // /industries/:industrySlug
  for (const ind of INDUSTRIES_CATALOG) {
    const route = `/industries/${ind.slug}`;
    seoPages.push({
      route,
      title: `Best Software & Digital Growth for ${ind.name} | Pyrow`,
      description: ind.summary,
      keywords: `${ind.name} Software, ${ind.name} POS, ${ind.name} CRM, ${ind.name} Marketing, ${ind.category} Solutions, Pyrow`,
      h1: `Software & Growth for ${ind.name}`,
      bodyHtml: `
        <p>${escapeHtml(ind.summary)}</p>
        <h2>Challenges We Solve</h2>
        <ul>${ind.painPoints.map((p) => `<li>${escapeHtml(p)}</li>`).join('')}</ul>
        <h2>Solutions for ${escapeHtml(ind.name)}</h2>
        <ul>${ind.solutions.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ul>
        ${ind.faqs?.length ? `<h2>Frequently Asked Questions</h2>${ind.faqs.map((f) => `<div><h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p></div>`).join('')}` : ''}`,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: `Software & Marketing for ${ind.name}`,
          description: ind.summary,
          url: `https://pyrow.in${route}`,
        },
        ...(ind.faqs?.length ? [buildFaqSchema(ind.faqs)] : []),
        buildBreadcrumbSchema([
          { name: 'Home', url: 'https://pyrow.in/' },
          { name: 'Industries', url: 'https://pyrow.in/industries' },
          { name: ind.name, url: `https://pyrow.in${route}` },
        ]),
      ],
      priority: '0.9',
      changefreq: 'weekly',
    });
  }

  // /industries/:industrySlug/:solutionSlug (curated high-intent P1 pages)
  const indBySlug = Object.fromEntries(INDUSTRIES_CATALOG.map((i) => [i.slug, i]));
  const prodBySlug = Object.fromEntries(MAIN_PRODUCTS.map((p) => [p.slug, p]));
  const svcBySlug = Object.fromEntries(MAIN_SERVICES.map((s) => [s.slug, s]));
  for (const pair of PRIORITY_INDUSTRY_SOLUTIONS) {
    const ind = indBySlug[pair.industrySlug];
    const item = prodBySlug[pair.solutionSlug] || svcBySlug[pair.solutionSlug];
    if (!ind || !item) continue;
    const route = `/industries/${ind.slug}/${item.slug}`;
    const mergedFaqs = [...(item.faqs || []), ...(ind.faqs || [])].slice(0, 4);
    seoPages.push({
      route,
      title: `Best ${item.name} for ${ind.name} | Pyrow`,
      description: `${item.summary} Built specifically for ${ind.name.toLowerCase()} across Puducherry, Karaikal, Tamil Nadu, India & global clients.`,
      keywords: `${item.name} for ${ind.name}, Best ${item.name} ${ind.category}, ${ind.name} Software, Pyrow`,
      h1: `${item.name} for ${ind.name}`,
      bodyHtml: `
        ${buildRichItemBodyHtml({ ...item, faqs: mergedFaqs }, ind.name)}
        <nav><a href="/industries/${ind.slug}">All Solutions for ${escapeHtml(ind.name)}</a></nav>`,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: `${item.name} for ${ind.name}`,
          description: item.summary,
          url: `https://pyrow.in${route}`,
        },
        ...(mergedFaqs.length ? [buildFaqSchema(mergedFaqs)] : []),
        buildBreadcrumbSchema([
          { name: 'Home', url: 'https://pyrow.in/' },
          { name: 'Industries', url: 'https://pyrow.in/industries' },
          { name: ind.name, url: `https://pyrow.in/industries/${ind.slug}` },
          { name: item.name, url: `https://pyrow.in${route}` },
        ]),
      ],
      priority: '0.9',
      changefreq: 'weekly',
    });
  }

  // /locations/:locationSlug and /locations/:locationSlug/:productOrServiceSlug
  for (const loc of REGIONAL_LOCATIONS) {
    const locRoute = `/locations/${loc.slug}`;
    const locPriority = loc.slug === 'puducherry' || loc.slug === 'karaikal' || loc.slug === 'tamil-nadu' || loc.slug === 'puducherry-ut' ? '0.95' : loc.priority === 'P1' ? '0.85' : '0.75';

    const isPuducherry = loc.slug === 'puducherry' || loc.slug === 'puducherry-ut';
    const locTitle = isPuducherry ? `${loc.name} (Pondicherry)` : loc.name;
    const locAliasKw = isPuducherry ? ', Pondicherry, Software Company Pondicherry, CRM Pondicherry, POS Pondicherry' : '';
    const locAreaServed = loc.region === 'Global' ? loc.name : isPuducherry ? `${loc.name} (Pondicherry), India` : `${loc.name}, ${loc.region}, India`;
    seoPages.push({
      route: locRoute,
      title: `Best POS, Billing, CRM & ERP Software in ${locTitle} | Pyrow`,
      description: `${loc.localContext} Serving ${loc.nearbyAreas.slice(0, 4).join(', ')}.`,
      keywords: `Software Company ${loc.name}, Best POS Software ${loc.name}, GST Billing Software ${loc.name}, ERP ${loc.name}, CRM ${loc.name}${locAliasKw}`,
      h1: `Business Software & Digital Growth in ${locTitle}`,
      bodyHtml: `
        <p>${escapeHtml(loc.localContext)}</p>
        <h2>Key Industries Served in ${escapeHtml(loc.name)}</h2>
        <ul>${loc.keyIndustries.map((k) => `<li>${escapeHtml(k)}</li>`).join('')}</ul>
        <p>Coverage areas: ${escapeHtml(loc.nearbyAreas.join(', '))}</p>
        <ul>${MAIN_PRODUCTS.map((p) => `<li><a href="/locations/${loc.slug}/${p.slug}">${escapeHtml(p.name)} in ${escapeHtml(loc.name)}</a></li>`).join('')}</ul>`,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: `Business Software Solutions in ${loc.name}`,
          areaServed: { '@type': 'Place', name: locAreaServed },
          provider: { '@type': 'Organization', name: 'Pyrow Technologies', url: 'https://pyrow.in' },
          url: `https://pyrow.in${locRoute}`,
        },
        buildBreadcrumbSchema([
          { name: 'Home', url: 'https://pyrow.in/' },
          { name: 'Locations', url: 'https://pyrow.in/locations' },
          { name: loc.name, url: `https://pyrow.in${locRoute}` },
        ]),
      ],
      priority: locPriority,
      changefreq: 'weekly',
    });

    const locProducts = PRIORITY_FOCUS_SLUGS.has(loc.slug) ? MAIN_PRODUCTS : CORE_REGIONAL_PRODUCTS;
    for (const prod of locProducts) {
      const combRoute = `/locations/${loc.slug}/${prod.slug}`;
      const combPriority = loc.slug === 'puducherry' || loc.slug === 'karaikal' || loc.slug === 'tamil-nadu' ? '0.9' : loc.priority === 'P1' ? '0.85' : '0.7';
      const regionLabel = (loc.region || '').replace(/\s+UT$/i, '').trim();
      const regionSuffix = regionLabel && regionLabel !== 'Global' && !locTitle.toLowerCase().includes(regionLabel.toLowerCase()) ? `, ${regionLabel}` : '';
      const areaListText = loc.nearbyAreas.slice(0, 4).join(', ');
      const numericPrice = String(prod.startingPrice || '').replace(/[^\d]/g, '') || undefined;
      const localizedFaqs = [
        ...(prod.faqs || []),
        {
          q: `Do you provide ${prod.name} onboarding and support in ${loc.name}?`,
          a: `Yes. Pyrow provides complete setup, data import, staff training, and phone/WhatsApp support (+91 73581 63590) for businesses across ${areaListText} in ${loc.name}${regionSuffix}.`,
        },
      ];
      const structuredAreaServed =
        loc.region === 'Global'
          ? { '@type': 'Place', name: loc.name }
          : {
            '@type': 'City',
            name: loc.name,
            containedInPlace: {
              '@type': 'AdministrativeArea',
              name: regionLabel || loc.region,
            },
          };

      seoPages.push({
        route: combRoute,
        title: `${prod.name} in ${locTitle}${regionSuffix} | Pyrow`,
        description: `${prod.name} for businesses in ${locTitle}${regionSuffix}. ${prod.tagline} with phone & WhatsApp support (+91 73581 63590). Serving ${areaListText}.`,
        keywords: `${prod.name} in ${loc.name}, ${prod.shortName} ${loc.name}, ${loc.name} ${prod.name}${isPuducherry ? `, ${prod.name} in Pondicherry, ${prod.shortName} Pondicherry, Pondicherry ${prod.name}` : ''}, ${loc.nearbyAreas.slice(0, 3).join(', ')}, ${regionLabel || loc.region}`,
        h1: `${prod.name} in ${locTitle}${regionSuffix}`,
        bodyHtml: `
          <p>${escapeHtml(loc.localContext)}</p>
          <p>${escapeHtml(prod.summary)} Deployed across ${escapeHtml(loc.name)} (${escapeHtml(loc.nearbyAreas.join(', '))}) for ${escapeHtml(loc.keyIndustries.join(', '))}. Local phone &amp; WhatsApp support: +91 73581 63590.</p>
          <h2>Key Features of ${escapeHtml(prod.name)} in ${escapeHtml(loc.name)}</h2>
          <ul>${prod.features.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}</ul>
          <h2>Ideal For Businesses in ${escapeHtml(loc.name)}</h2>
          <ul>${(prod.idealFor || []).map((i) => `<li>${escapeHtml(i)}</li>`).join('')}</ul>
          <h2>How Setup Works in ${escapeHtml(loc.name)}</h2>
          <ol>${(prod.howItWorks || []).map((s) => `<li><strong>${escapeHtml(s.title)}:</strong> ${escapeHtml(s.detail)}</li>`).join('')}</ol>
          ${(prod.guideSections || []).map((g) => `<section><h2>${escapeHtml(g.heading)}</h2><p>${escapeHtml(g.body)}</p></section>`).join('')}
          <h2>Frequently Asked Questions — ${escapeHtml(prod.name)} in ${escapeHtml(loc.name)}</h2>
          ${localizedFaqs.map((f) => `<div><h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p></div>`).join('')}
          <nav>
            <a href="/locations/${loc.slug}">All Software in ${escapeHtml(loc.name)}</a> |
            ${MAIN_PRODUCTS.filter((p) => p.slug !== prod.slug).map((p) => `<a href="/locations/${loc.slug}/${p.slug}">${escapeHtml(p.name)} in ${escapeHtml(loc.name)}</a>`).join(' | ')}
          </nav>`,
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: `Pyrow ${prod.name} in ${loc.name}`,
            applicationCategory: prod.category,
            operatingSystem: 'Web, Cloud, Android, iOS, Windows',
            areaServed: structuredAreaServed,
            description: `${prod.summary} Serving ${areaListText} with phone & WhatsApp support (+91 73581 63590).`,
            url: `https://pyrow.in${combRoute}`,
            offers: {
              '@type': 'Offer',
              priceCurrency: 'INR',
              ...(numericPrice ? { price: numericPrice } : {}),
              availability: 'https://schema.org/InStock',
              description: prod.startingPrice,
            },
          },
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: localizedFaqs.map((f) => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: { '@type': 'Answer', text: f.a },
            })),
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://pyrow.in/' },
              { '@type': 'ListItem', position: 2, name: 'Locations', item: 'https://pyrow.in/locations' },
              { '@type': 'ListItem', position: 3, name: loc.name, item: `https://pyrow.in/locations/${loc.slug}` },
              { '@type': 'ListItem', position: 4, name: prod.name, item: `https://pyrow.in${combRoute}` },
            ],
          },
        ],
        priority: combPriority,
        changefreq: 'weekly',
      });
    }

    // Phase 2: Local services for priority P0/P1 cities (Puducherry, Karaikal & major TN cities)
    if (loc.priority === 'P0' || loc.priority === 'P1') {
      for (const svc of CORE_REGIONAL_SERVICES) {
        const svcRoute = `/locations/${loc.slug}/${svc.slug}`;
        const svcPriority = loc.slug === 'puducherry' || loc.slug === 'karaikal' || loc.slug === 'tamil-nadu' ? '0.88' : '0.82';
        const svcRegionLabel = (loc.region || '').replace(/\s+UT$/i, '').trim();
        const svcRegionSuffix = svcRegionLabel && svcRegionLabel !== 'Global' && !locTitle.toLowerCase().includes(svcRegionLabel.toLowerCase()) ? `, ${svcRegionLabel}` : '';
        seoPages.push({
          route: svcRoute,
          title: `${svc.name} in ${locTitle}${svcRegionSuffix} | Pyrow`,
          description: `${svc.name} for businesses in ${locTitle}${svcRegionSuffix}. ${svc.tagline} with phone & WhatsApp support (+91 73581 63590). Serving ${loc.nearbyAreas.slice(0, 4).join(', ')}.`,
          keywords: `${svc.name} in ${loc.name}, Best ${svc.name} ${loc.name}, ${svc.shortName} ${loc.name}, ${loc.name} ${svc.name}${isPuducherry ? `, ${svc.name} in Pondicherry, Best ${svc.name} Pondicherry` : ''}, ${loc.region}`,
          h1: `${svc.name} in ${locTitle}${svcRegionSuffix}`,
          bodyHtml: `
            ${buildRichItemBodyHtml(svc, `${loc.name} (${loc.nearbyAreas.join(', ')})`)}
            <nav><a href="/locations/${loc.slug}">All Solutions in ${escapeHtml(loc.name)}</a></nav>`,
          jsonLd: [
            {
              '@context': 'https://schema.org',
              '@type': 'Service',
              name: `${svc.name} in ${loc.name}`,
              areaServed: locAreaServed,
              provider: { '@type': 'Organization', name: 'Pyrow Technologies', url: 'https://pyrow.in' },
              description: svc.summary,
              url: `https://pyrow.in${svcRoute}`,
              offers: { '@type': 'Offer', priceCurrency: 'INR', description: svc.startingPrice },
            },
            ...(svc.faqs?.length ? [buildFaqSchema(svc.faqs)] : []),
            buildBreadcrumbSchema([
              { name: 'Home', url: 'https://pyrow.in/' },
              { name: 'Locations', url: 'https://pyrow.in/locations' },
              { name: loc.name, url: `https://pyrow.in/locations/${loc.slug}` },
              { name: svc.name, url: `https://pyrow.in${svcRoute}` },
            ]),
          ],
          priority: svcPriority,
          changefreq: 'weekly',
        });
      }
    }
  }

  return { today, staticRoutes, seoPages };
}

function main() {
  if (!fs.existsSync(DIST_DIR) || !fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
    console.error('[prerender-seo] dist/index.html not found. Run vite build first.');
    process.exit(1);
  }

  const { MAIN_PRODUCTS, CORE_REGIONAL_PRODUCTS, MAIN_SERVICES, CORE_REGIONAL_SERVICES, REGIONAL_LOCATIONS, PRIORITY_FOCUS_SLUGS, INDUSTRIES_CATALOG, PRIORITY_INDUSTRY_SOLUTIONS } = loadCatalog();
  const { today, staticRoutes, seoPages } = buildRouteEntries(MAIN_PRODUCTS, CORE_REGIONAL_PRODUCTS, MAIN_SERVICES, CORE_REGIONAL_SERVICES, REGIONAL_LOCATIONS, PRIORITY_FOCUS_SLUGS, INDUSTRIES_CATALOG, PRIORITY_INDUSTRY_SOLUTIONS);
  const templateHtml = fs.readFileSync(path.join(DIST_DIR, 'index.html'), 'utf8');

  // 1. Write pre-rendered HTML files for all SEO routes
  for (const page of seoPages) {
    const canonical = `https://pyrow.in${page.route}`;
    let html = templateHtml;

    html = replaceOrInsertTag(html, /<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(page.title)}</title>`);
    html = replaceOrInsertTag(
      html,
      /<meta\s+name="description"[\s\S]*?>/i,
      `<meta name="description" content="${escapeHtml(page.description)}" />`
    );
    html = replaceOrInsertTag(
      html,
      /<meta\s+name="keywords"[\s\S]*?>/i,
      `<meta name="keywords" content="${escapeHtml(page.keywords)}" />`
    );
    html = replaceOrInsertTag(
      html,
      /<link\s+rel="canonical"[\s\S]*?>/i,
      `<link rel="canonical" href="${canonical}" />`
    );
    html = replaceOrInsertTag(
      html,
      /<meta\s+property="og:title"[\s\S]*?>/i,
      `<meta property="og:title" content="${escapeHtml(page.title)}" />`
    );
    html = replaceOrInsertTag(
      html,
      /<meta\s+property="og:description"[\s\S]*?>/i,
      `<meta property="og:description" content="${escapeHtml(page.description)}" />`
    );
    html = replaceOrInsertTag(
      html,
      /<meta\s+property="og:url"[\s\S]*?>/i,
      `<meta property="og:url" content="${canonical}" />`
    );
    html = replaceOrInsertTag(
      html,
      /<meta\s+name="twitter:title"[\s\S]*?>/i,
      `<meta name="twitter:title" content="${escapeHtml(page.title)}" />`
    );
    html = replaceOrInsertTag(
      html,
      /<meta\s+name="twitter:description"[\s\S]*?>/i,
      `<meta name="twitter:description" content="${escapeHtml(page.description)}" />`
    );

    const ldScript = `<script id="pyrow-route-jsonld" type="application/ld+json">${JSON.stringify(page.jsonLd)}</script>`;
    html = html.replace('</head>', `  ${ldScript}\n</head>`);

    // Inject visible semantic crawlable snapshot inside #root (React replaces it on mount)
    // Never use off-screen hidden positioning (left:-9999px), which Google treats as hidden text.
    const seoBody = `<main style="max-width:960px;margin:0 auto;padding:48px 24px;font-family:Inter,system-ui,sans-serif;line-height:1.6;"><h1>${escapeHtml(page.h1)}</h1>${page.bodyHtml}</main>`;
    html = html.replace('<div id="root"></div>', `<div id="root">${seoBody}</div>`);

    const outDir = path.join(DIST_DIR, page.route.replace(/^\/+/, ''));
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
  }

  // 2. Generate sitemap.xml in both public/ and dist/
  const seenUrls = new Set();
  const urlItems = [];

  for (const r of staticRoutes) {
    const loc = `https://pyrow.in${r.path}`;
    if (!seenUrls.has(loc)) {
      seenUrls.add(loc);
      urlItems.push({ loc, changefreq: r.changefreq, priority: r.priority });
    }
  }
  for (const p of seoPages) {
    const loc = `https://pyrow.in${p.route}`;
    if (!seenUrls.has(loc)) {
      seenUrls.add(loc);
      urlItems.push({ loc, changefreq: p.changefreq, priority: p.priority });
    }
  }

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlItems
    .map(
      (u) =>
        `  <url>\n    <loc>${u.loc}</loc>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
    )
    .join('\n')}\n</urlset>\n`;

  fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

  console.log(`[prerender-seo] Pre-rendered ${seoPages.length} regional/product HTML pages and generated sitemap.xml (${urlItems.length} URLs).`);
}

main();
