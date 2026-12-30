import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import ts from 'typescript';

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, 'dist');
const PUBLIC_DIR = path.join(ROOT, 'public');
const CATALOG_PATH = path.join(ROOT, 'src', 'data', 'regionalSeoCatalog.ts');
const INDUSTRIES_PATH = path.join(ROOT, 'src', 'data', 'industriesCatalog.ts');

function loadTsModule(filePath, filename, imports = {}) {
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
    require(name) {
      if (!Object.hasOwn(imports, name)) throw new Error(`Unexpected import ${name} in ${filename}`);
      return imports[name];
    },
  };
  vm.runInNewContext(transpiled.outputText, sandbox, { filename });
  return mod.exports;
}

function loadCatalog() {
  const regional = loadTsModule(CATALOG_PATH, 'regionalSeoCatalog.js');
  const industries = loadTsModule(INDUSTRIES_PATH, 'industriesCatalog.js');
  const seo = loadTsModule(path.join(ROOT, 'src', 'lib', 'seo.ts'), 'seo.js', {
    '../data/regionalSeoCatalog': regional,
    '../data/industriesCatalog': industries,
  });
  return {
    ...regional,
    ...industries,
    ...seo,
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
    return html.replace(regex, () => replacement);
  }
  return html.replace('</head>', () => `  ${replacement}\n</head>`);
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

function buildOffer(startingPrice) {
  const listedPrice = startingPrice.match(/^₹\s*([\d,]+)/)?.[1];
  return {
    '@type': 'Offer',
    ...(listedPrice ? { priceCurrency: 'INR', price: Number(listedPrice.replace(/,/g, '')) } : {}),
    description: startingPrice,
  };
}

function checkPublicPages(pages) {
  const routes = new Map(pages.map((page) => [page.route, page]));
  if (routes.size !== pages.length) throw new Error('The public catalog contains duplicate routes.');

  const reachable = new Set(['/']);
  for (const route of reachable) {
    for (const [, href] of routes.get(route).bodyHtml.matchAll(/<a\b[^>]*\bhref="(\/[^"?#]*)(?:[?#][^"]*)?"/g)) {
      if (!href.startsWith('//') && routes.has(href)) reachable.add(href);
    }
  }
  const missing = pages.filter(({ route }) => !reachable.has(route)).map(({ route }) => route);
  if (missing.length) throw new Error(`Public pages without a crawlable link from the homepage: ${missing.join(', ')}`);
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

function buildRouteEntries({ MAIN_PRODUCTS, CORE_REGIONAL_PRODUCTS, MAIN_SERVICES, CORE_REGIONAL_SERVICES, REGIONAL_LOCATIONS, PRIORITY_FOCUS_SLUGS, INDUSTRIES_CATALOG, PRIORITY_INDUSTRY_SOLUTIONS, REGIONAL_CRM_PAGES, CRM_DEMO_STEPS, FEATURED_PRICING, regionalProductPath, regionalProductLabel }) {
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
    { path: '/founder', changefreq: 'monthly', priority: '0.7' },
    { path: '/team', changefreq: 'monthly', priority: '0.7' },
    { path: '/philosophy', changefreq: 'monthly', priority: '0.7' },
    { path: '/why-we-exist', changefreq: 'monthly', priority: '0.7' },
    { path: '/careers', changefreq: 'weekly', priority: '0.7' },
    { path: '/contact', changefreq: 'monthly', priority: '0.8' },
    { path: '/blogs', changefreq: 'weekly', priority: '0.7' },
    { path: '/privacy-policy', changefreq: 'yearly', priority: '0.3' },
    { path: '/terms', changefreq: 'yearly', priority: '0.3' },
  ];

  const seoPages = [];
  const productsForLocation = (location) =>
    PRIORITY_FOCUS_SLUGS.has(location.slug) ? MAIN_PRODUCTS : CORE_REGIONAL_PRODUCTS;
  const servicesForLocation = (location) =>
    location.priority !== 'P2' ? CORE_REGIONAL_SERVICES : [];
  const indBySlug = Object.fromEntries(INDUSTRIES_CATALOG.map((item) => [item.slug, item]));
  const prodBySlug = Object.fromEntries(MAIN_PRODUCTS.map((item) => [item.slug, item]));
  const svcBySlug = Object.fromEntries(MAIN_SERVICES.map((item) => [item.slug, item]));
  const crmDemo = `<section><h2>CRM workflow example</h2><ol>${CRM_DEMO_STEPS
    .map(({ title, detail }) => `<li><strong>${escapeHtml(title)}</strong> ${escapeHtml(detail)}</li>`).join('')}</ol>
    <p><a href="/pricing">Compare pricing</a> · <a href="/contact?interest=crm">Ask about CRM</a></p></section>`;

  // /pricing
  seoPages.push({
    route: '/pricing',
    h1: 'Software and website pricing',
    bodyHtml: `<p>Compare starting prices. Ask for a quote for your setup, integrations and training.</p>
      <ul>${FEATURED_PRICING.map(({ item, base, bestFor }) => `<li><a href="${base}/${item.slug}">${escapeHtml(item.name)}</a> — ${escapeHtml(item.startingPrice)}. ${escapeHtml(bestFor)}.</li>`).join('')}</ul>
      <p><a href="/contact">Request a quote</a></p>`,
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
    h1: 'Enterprise POS, GST Billing, CRM & ERP Across Puducherry, Karaikal & Tamil Nadu',
    bodyHtml: `
      <p>Explore Pyrow regional software solutions across Puducherry, Karaikal, and all 38 districts of Tamil Nadu.</p>
      <h2>Software products</h2><ul>
        ${MAIN_PRODUCTS.map((p) => `<li><a href="/products/${p.slug}">${escapeHtml(p.name)} — ${escapeHtml(p.tagline)}</a></li>`).join('\n        ')}
      </ul><h2>Areas we serve</h2><ul>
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
      h1: `${prod.name} — ${prod.tagline}`,
      bodyHtml: `
        ${buildRichItemBodyHtml(prod)}
        ${prod.slug === 'crm-software' ? crmDemo : ''}
        <nav>${REGIONAL_LOCATIONS.filter((location) => productsForLocation(location).includes(prod) && regionalProductPath(location.slug, prod.slug) === `/locations/${location.slug}/${prod.slug}`).slice(0, 18).map((l) => `<a href="${regionalProductPath(l.slug, prod.slug)}">${escapeHtml(regionalProductLabel(l, prod))}</a>`).join(' | ')}</nav>`,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: `Pyrow ${prod.name}`,
          applicationCategory: prod.category,
          description: prod.summary,
          url: `https://pyrow.in${route}`,
          offers: buildOffer(prod.startingPrice),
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
      h1: `${svc.name} — ${svc.tagline}`,
      bodyHtml: `
        ${buildRichItemBodyHtml(svc)}
        ${CORE_REGIONAL_SERVICES.includes(svc) ? `<nav>${REGIONAL_LOCATIONS.filter((l) => l.priority !== 'P2').slice(0, 18).map((l) => `<a href="/locations/${l.slug}/${svc.slug}">${escapeHtml(svc.name)} in ${escapeHtml(l.name)}</a>`).join(' | ')}</nav>` : ''}`,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: svc.name,
          description: svc.summary,
          provider: { '@type': 'Organization', name: 'Pyrow Technologies', url: 'https://pyrow.in' },
          url: `https://pyrow.in${route}`,
          offers: buildOffer(svc.startingPrice),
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
    const guides = PRIORITY_INDUSTRY_SOLUTIONS
      .filter((pair) => pair.industrySlug === ind.slug)
      .map((pair) => prodBySlug[pair.solutionSlug] || svcBySlug[pair.solutionSlug]);
    seoPages.push({
      route,
      h1: `Software & Growth for ${ind.name}`,
      bodyHtml: `
        <p>${escapeHtml(ind.summary)}</p>
        <h2>Challenges We Solve</h2>
        <ul>${ind.painPoints.map((p) => `<li>${escapeHtml(p)}</li>`).join('')}</ul>
        <h2>Solutions for ${escapeHtml(ind.name)}</h2>
        <ul>${ind.solutions.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ul>
        ${guides.length ? `<h2>Solution guides</h2><ul>${guides.map((item) => `<li><a href="${route}/${item.slug}">${escapeHtml(item.name)} for ${escapeHtml(ind.name)}</a></li>`).join('')}</ul>` : ''}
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
  for (const pair of PRIORITY_INDUSTRY_SOLUTIONS) {
    const ind = indBySlug[pair.industrySlug];
    const item = prodBySlug[pair.solutionSlug] || svcBySlug[pair.solutionSlug];
    if (!ind || !item) continue;
    const route = `/industries/${ind.slug}/${item.slug}`;
    const mergedFaqs = [...(item.faqs || []), ...(ind.faqs || [])].slice(0, 4);
    seoPages.push({
      route,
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
    const locProducts = productsForLocation(loc);
    const locServices = servicesForLocation(loc);
    const otherProducts = MAIN_PRODUCTS.filter((product) => !locProducts.includes(product));

    const isPuducherry = loc.slug === 'puducherry' || loc.slug === 'puducherry-ut';
    const locTitle = isPuducherry ? `${loc.name} (Pondicherry)` : loc.name;
    const locAreaServed = loc.region === 'Global' ? loc.name : isPuducherry ? `${loc.name} (Pondicherry), India` : `${loc.name}, ${loc.region}, India`;
    seoPages.push({
      route: locRoute,
      h1: `Business Software & Digital Growth in ${locTitle}`,
      bodyHtml: `
        <p>${escapeHtml(loc.localContext)}</p>
        ${(loc.overviewSections ?? []).map(({ heading, body }) => `<section><h2>${escapeHtml(heading)}</h2><p>${escapeHtml(body)}</p></section>`).join('')}
        <h2>Key Industries Served in ${escapeHtml(loc.name)}</h2>
        <ul>${loc.keyIndustries.map((k) => `<li>${escapeHtml(k)}</li>`).join('')}</ul>
        <p>Coverage areas: ${escapeHtml(loc.nearbyAreas.join(', '))}</p>
        <h2>Software products</h2>
        <ul>${locProducts.map((p) => `<li><a href="${regionalProductPath(loc.slug, p.slug)}">${escapeHtml(regionalProductLabel(loc, p))}</a></li>`).join('')}</ul>
        ${otherProducts.length ? `<h2>More Pyrow products</h2><ul>${otherProducts.map((p) => `<li><a href="/products/${p.slug}">${escapeHtml(p.name)}</a></li>`).join('')}</ul>` : ''}
        ${locServices.length ? `<h2>Websites, apps and marketing</h2><ul>${locServices.map((s) => `<li><a href="${locRoute}/${s.slug}">${escapeHtml(s.name)} in ${escapeHtml(loc.name)}</a></li>`).join('')}</ul>` : ''}`,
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

    for (const prod of locProducts) {
      const combRoute = regionalProductPath(loc.slug, prod.slug);
      if (combRoute !== `${locRoute}/${prod.slug}`) continue;
      const localPage = REGIONAL_CRM_PAGES.find(({ path }) => path === combRoute);
      const combPriority = loc.slug === 'puducherry' || loc.slug === 'karaikal' || loc.slug === 'tamil-nadu' ? '0.9' : loc.priority === 'P1' ? '0.85' : '0.7';
      const regionLabel = (loc.region || '').replace(/\s+UT$/i, '').trim();
      const regionSuffix = regionLabel && regionLabel !== 'Global' && !locTitle.toLowerCase().includes(regionLabel.toLowerCase()) ? `, ${regionLabel}` : '';
      const heading = localPage?.heading ?? `${prod.name} in ${locTitle}${regionSuffix}`;
      const areaListText = loc.nearbyAreas.slice(0, 4).join(', ');
      const localizedFaqs = [
        ...(prod.faqs || []),
        {
          q: `Do you provide ${prod.name} onboarding and support in ${loc.name}?`,
          a: `Yes. Pyrow provides complete setup, data import, staff training, and phone/WhatsApp support (+91 73581 63590) for businesses across ${areaListText} in ${loc.name}${regionSuffix}.`,
        },
      ];
      const structuredAreaServed = {
        '@type': loc.region === 'Global' ? 'Country' : loc.kind === 'city' ? 'City' : 'AdministrativeArea',
        name: loc.name,
      };

      seoPages.push({
        route: combRoute,
        h1: heading,
        bodyHtml: `
          ${localPage ? `<p>${escapeHtml(localPage.description)}</p>${localPage.sections.map((section) => `<section><h2>${escapeHtml(section.heading)}</h2><p>${escapeHtml(section.body)}</p></section>`).join('')}` : `<p>${escapeHtml(loc.localContext)}</p>`}
          ${localPage ? `<p>Starting price: ${escapeHtml(prod.startingPrice)}</p>${crmDemo}` : ''}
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
            ${locProducts.filter((p) => p.slug !== prod.slug).map((p) => `<a href="${regionalProductPath(loc.slug, p.slug)}">${escapeHtml(regionalProductLabel(loc, p))}</a>`).join(' | ')}
          </nav>`,
        jsonLd: [
          {
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: `Pyrow ${prod.name} in ${loc.name}`,
            applicationCategory: prod.category,
            areaServed: structuredAreaServed,
            description: `${prod.summary} Serving ${areaListText} with phone & WhatsApp support (+91 73581 63590).`,
            url: `https://pyrow.in${combRoute}`,
            offers: buildOffer(prod.startingPrice),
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
    for (const svc of locServices) {
      const svcRoute = `/locations/${loc.slug}/${svc.slug}`;
      const svcPriority = loc.slug === 'puducherry' || loc.slug === 'karaikal' || loc.slug === 'tamil-nadu' ? '0.88' : '0.82';
      const svcRegionLabel = (loc.region || '').replace(/\s+UT$/i, '').trim();
      const svcRegionSuffix = svcRegionLabel && svcRegionLabel !== 'Global' && !locTitle.toLowerCase().includes(svcRegionLabel.toLowerCase()) ? `, ${svcRegionLabel}` : '';
      seoPages.push({
        route: svcRoute,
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
            offers: buildOffer(svc.startingPrice),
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

  return { staticRoutes, seoPages };
}

function main() {
  if (!fs.existsSync(DIST_DIR) || !fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
    console.error('[prerender-seo] dist/index.html not found. Run vite build first.');
    process.exit(1);
  }

  const catalog = loadCatalog();
  const { staticRoutes, seoPages } = buildRouteEntries(catalog);
  const templateHtml = fs.readFileSync(path.join(DIST_DIR, 'index.html'), 'utf8');
  const prerenderedRoutes = new Set(seoPages.map((page) => page.route));
  const navigation = [
    ['/', 'Pyrow'], ['/products', 'Software products'], ['/services', 'Digital services'],
    ['/industries', 'Industries'], ['/locations', 'Locations'], ['/contact', 'Contact Pyrow'],
  ];
  const hubLinks = {
    '/': staticRoutes.filter(({ path }) => path !== '/').map(({ path }) => [
      path, catalog.resolvePageSEO(path).title.replace(/\s+\| Pyrow(?: Technologies)?$/, ''),
    ]),
    '/products': catalog.MAIN_PRODUCTS.map((product) => [`/products/${product.slug}`, product.name]),
    '/services': catalog.MAIN_SERVICES.map((service) => [`/services/${service.slug}`, service.name]),
    '/industries': catalog.INDUSTRIES_CATALOG.map((industry) => [`/industries/${industry.slug}`, industry.name]),
  };
  const contactDetails = `<p>For a quote, have your project details and preferred contact information ready.</p>
    <p><a href="https://wa.me/917358163590">Chat on WhatsApp</a> · <a href="tel:+917358163590">Call +91 73581 63590</a> · <a href="mailto:support@pyrow.in">Email support@pyrow.in</a></p>`;
  for (const { path: route } of staticRoutes) {
    if (prerenderedRoutes.has(route)) continue;
    const seo = catalog.resolvePageSEO(route);
    if (!seo) throw new Error(`Missing SEO metadata for ${route}`);
    seoPages.push({
      route,
      h1: route === '/contact' ? 'Contact Pyrow' : seo.title.replace(/\s+\| Pyrow(?: Technologies)?$/, ''),
      bodyHtml: `<p>${escapeHtml(seo.description)}</p>
        ${route === '/contact' ? contactDetails : ''}
        ${hubLinks[route] ? `<nav aria-label="${route === '/' ? 'Pyrow pages' : 'Browse ' + route.slice(1)}"><ul>${hubLinks[route]
          .map(([href, label]) => `<li><a href="${href}">${escapeHtml(label)}</a></li>`).join('')}</ul></nav>` : ''}
        ${route !== '/' ? `<nav aria-label="Main pages">${navigation.filter(([href]) => href !== route)
          .map(([href, label]) => `<a href="${href}">${escapeHtml(label)}</a>`).join(' | ')}</nav>` : ''}`,
    });
  }

  checkPublicPages(seoPages);

  // 1. Write pre-rendered HTML files for all SEO routes
  for (const page of seoPages) {
    const seo = catalog.resolvePageSEO(page.route);
    if (seo?.canonical !== `https://pyrow.in${page.route}`) {
      throw new Error(`Invalid sitemap canonical for ${page.route}`);
    }
    const { canonical, title, description, keywords } = seo;
    let html = templateHtml;

    html = replaceOrInsertTag(html, /<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`);
    html = replaceOrInsertTag(
      html,
      /<meta\s+name="description"[\s\S]*?>/i,
      `<meta name="description" content="${escapeHtml(description)}" />`
    );
    html = replaceOrInsertTag(
      html,
      /<meta\s+name="keywords"[\s\S]*?>/i,
      keywords ? `<meta name="keywords" content="${escapeHtml(keywords)}" />` : ''
    );
    html = replaceOrInsertTag(
      html,
      /<link\s+rel="canonical"[\s\S]*?>/i,
      `<link rel="canonical" href="${canonical}" />`
    );
    html = replaceOrInsertTag(
      html,
      /<meta\s+property="og:title"[\s\S]*?>/i,
      `<meta property="og:title" content="${escapeHtml(title)}" />`
    );
    html = replaceOrInsertTag(
      html,
      /<meta\s+property="og:description"[\s\S]*?>/i,
      `<meta property="og:description" content="${escapeHtml(description)}" />`
    );
    html = replaceOrInsertTag(
      html,
      /<meta\s+property="og:url"[\s\S]*?>/i,
      `<meta property="og:url" content="${canonical}" />`
    );
    html = replaceOrInsertTag(
      html,
      /<meta\s+name="twitter:title"[\s\S]*?>/i,
      `<meta name="twitter:title" content="${escapeHtml(title)}" />`
    );
    html = replaceOrInsertTag(
      html,
      /<meta\s+name="twitter:description"[\s\S]*?>/i,
      `<meta name="twitter:description" content="${escapeHtml(description)}" />`
    );

    if (page.jsonLd) {
      const ldScript = `<script id="pyrow-prerendered-jsonld" type="application/ld+json" data-canonical="${canonical}">${JSON.stringify(page.jsonLd).replace(/</g, '\\u003c')}</script>`;
      html = html.replace('</head>', () => `  ${ldScript}\n</head>`);
    }

    // Inject a styled, brand-matched semantic snapshot inside #root (React replaces it on mount).
    // All SEO text and links remain visible & crawlable (never hidden off-screen), while inline
    // CSS ensures users see a polished Pyrow shell instead of unstyled text during initial load.
    const ssrStyles = `<style id="pyrow-ssr-styles">
      .pyrow-ssr-shell{min-height:100vh;background:#fff;color:#0f172a;font-family:Inter,system-ui,-apple-system,sans-serif;-webkit-font-smoothing:antialiased}
      html.dark .pyrow-ssr-shell{background:radial-gradient(ellipse 80% 50% at 50% -10%,rgba(124,58,237,.22),transparent 65%),#04030a;color:#f4f4f5}
      .pyrow-ssr-nav{max-width:1120px;margin:0 auto;padding:20px 24px;display:flex;align-items:center;justify-content:space-between;gap:16px;border-bottom:1px solid rgba(15,23,42,.08)}
      html.dark .pyrow-ssr-nav{border-bottom-color:rgba(255,255,255,.08)}
      .pyrow-ssr-brand{display:inline-flex;align-items:center;gap:10px;text-decoration:none;color:inherit;font-weight:800;font-size:18px;letter-spacing:-.02em}
      .pyrow-ssr-brand img{height:28px;width:auto;display:block}
      .pyrow-ssr-navlinks{display:flex;align-items:center;gap:18px;flex-wrap:wrap;font-size:13px;font-weight:500}
      .pyrow-ssr-navlinks a{color:rgba(15,23,42,.72);text-decoration:none}
      html.dark .pyrow-ssr-navlinks a{color:rgba(244,244,245,.72)}
      .pyrow-ssr-cta{display:inline-flex;align-items:center;padding:8px 16px;border-radius:999px;background:linear-gradient(135deg,#7c3aed,#4f46e5);color:#fff!important;font-weight:600;font-size:13px;text-decoration:none}
      .pyrow-ssr-hero{text-align:center;padding:56px 20px 64px;display:flex;flex-direction:column;align-items:center}
      .pyrow-ssr-hero .pyrow-ssr-badge{background:rgba(255,255,255,.04);border-color:rgba(255,255,255,.08);color:#e4e4e7;text-transform:none;letter-spacing:0;font-weight:500;font-size:12px}
      html:not(.dark) .pyrow-ssr-hero .pyrow-ssr-badge{background:rgba(15,23,42,.03);border-color:rgba(15,23,42,.1);color:#334155}
      .pyrow-ssr-hero h1{max-width:860px;font-size:clamp(30px,5vw,58px);line-height:1.12;margin:0 auto 20px;font-weight:700}
      .pyrow-ssr-grad{background:linear-gradient(90deg,#a78bfa,#d8b4fe,#818cf8);-webkit-background-clip:text;background-clip:text;color:transparent}
      html:not(.dark) .pyrow-ssr-grad{background:linear-gradient(90deg,#7c3aed,#a855f7,#6366f1);-webkit-background-clip:text;background-clip:text;color:transparent}
      .pyrow-ssr-hero p{margin:0 auto 30px;max-width:640px;font-size:clamp(16px,2vw,19px)}
      .pyrow-ssr-hero .pyrow-ssr-actions{justify-content:center;margin:0 0 28px}
      .pyrow-ssr-pills{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;max-width:780px}
      .pyrow-ssr-pill{display:inline-flex;align-items:center;gap:8px;padding:7px 14px;border-radius:999px;font-size:12px;font-weight:500;border:1px solid rgba(15,23,42,.1);background:rgba(15,23,42,.03);color:inherit;text-decoration:none}
      html.dark .pyrow-ssr-pill{border-color:rgba(255,255,255,.1);background:rgba(255,255,255,.04);color:#e4e4e7}
      .pyrow-ssr-main{max-width:1040px;margin:0 auto;padding:64px 24px 80px;line-height:1.65}
      .pyrow-ssr-badge{display:inline-flex;align-items:center;gap:8px;padding:6px 12px;border-radius:999px;background:rgba(124,58,237,.12);border:1px solid rgba(124,58,237,.28);color:#7c3aed;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;margin-bottom:20px}
      html.dark .pyrow-ssr-badge{color:#c4b5fd}
      .pyrow-ssr-dot{width:6px;height:6px;border-radius:50%;background:#10b981}
      .pyrow-ssr-main h1{font-family:'Inter Tight',Inter,system-ui,sans-serif;font-size:clamp(28px,4.6vw,52px);line-height:1.1;font-weight:800;letter-spacing:-.03em;margin:0 0 18px}
      .pyrow-ssr-main h2{font-family:'Inter Tight',Inter,system-ui,sans-serif;font-size:20px;font-weight:700;margin:32px 0 12px;letter-spacing:-.015em}
      .pyrow-ssr-main h3{font-size:16px;font-weight:600;margin:18px 0 6px}
      .pyrow-ssr-main p{font-size:16px;color:rgba(15,23,42,.72);margin:0 0 16px;max-width:720px}
      html.dark .pyrow-ssr-main p{color:rgba(244,244,245,.72)}
      .pyrow-ssr-actions{display:flex;gap:12px;flex-wrap:wrap;margin:26px 0 40px}
      .pyrow-ssr-btn-primary{display:inline-flex;align-items:center;padding:12px 22px;border-radius:999px;background:linear-gradient(135deg,#7c3aed,#4f46e5);color:#fff;font-weight:600;font-size:14px;text-decoration:none}
      .pyrow-ssr-btn-secondary{display:inline-flex;align-items:center;padding:12px 22px;border-radius:999px;border:1px solid rgba(15,23,42,.14);color:inherit;font-weight:600;font-size:14px;text-decoration:none}
      html.dark .pyrow-ssr-btn-secondary{border-color:rgba(255,255,255,.16)}
      .pyrow-ssr-main ul{list-style:none;padding:0;margin:12px 0 0;display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px}
      .pyrow-ssr-main ol{padding-left:20px;margin:12px 0;color:rgba(15,23,42,.8)}
      html.dark .pyrow-ssr-main ol{color:rgba(244,244,245,.8)}
      .pyrow-ssr-main ul li{padding:12px 14px;border-radius:14px;border:1px solid rgba(15,23,42,.08);background:rgba(15,23,42,.02);font-size:14px}
      html.dark .pyrow-ssr-main ul li{border-color:rgba(255,255,255,.08);background:rgba(255,255,255,.03)}
      .pyrow-ssr-main a{color:#6d28d9;text-decoration:none}
      html.dark .pyrow-ssr-main a{color:#c4b5fd}
      .pyrow-ssr-main nav{margin-top:28px;padding-top:20px;border-top:1px solid rgba(15,23,42,.08);font-size:13px;line-height:2}
      html.dark .pyrow-ssr-main nav{border-top-color:rgba(255,255,255,.08)}
      @media (max-width:640px){.pyrow-ssr-navlinks a:not(.pyrow-ssr-cta){display:none}.pyrow-ssr-main{padding:40px 20px 64px}}
    </style>`;
    html = html.replace('</head>', () => `  ${ssrStyles}\n</head>`);

    const seoBody =
      page.route === '/'
        ? `<div class="pyrow-ssr-shell"><header class="pyrow-ssr-nav"><a class="pyrow-ssr-brand" href="/"><img src="/assets/pyrow-icon-transparent.png" alt="Pyrow" width="28" height="28" /><span>Pyrow</span></a><div class="pyrow-ssr-navlinks"><a href="/products">Products</a><a href="/services">Services</a><a href="/pricing">Pricing</a><a class="pyrow-ssr-cta" href="/contact">Get a Quote</a></div></header><main class="pyrow-ssr-main" style="padding-top:24px"><section class="pyrow-ssr-hero"><div class="pyrow-ssr-badge"><span style="color:#f59e0b;font-weight:700">★★★★★ 4.9/5 Rated</span><span>•</span><span>Serving Puducherry, Karaikal &amp; Tamil Nadu</span><span>•</span><span style="color:#10b981;font-weight:600">100% Ownership</span></div><h1>Websites, Billing Software &amp; Apps to <span class="pyrow-ssr-grad">Grow Your Business</span></h1><p>Whether you run a shop, clinic, office, or brand, we build easy-to-use software for your daily work and bring real customers to your door.</p><div class="pyrow-ssr-actions"><a class="pyrow-ssr-btn-primary" href="/contact">Book a Free Call</a><a class="pyrow-ssr-btn-secondary" href="/products">See Our Products</a></div><div class="pyrow-ssr-pills"><a class="pyrow-ssr-pill" href="/products/pos-software"><span class="pyrow-ssr-dot" style="background:#10b981"></span>POS &amp; GST Billing</a><a class="pyrow-ssr-pill" href="/services/website-development"><span class="pyrow-ssr-dot" style="background:#06b6d4"></span>Business Websites &amp; Stores</a><a class="pyrow-ssr-pill" href="/services/mobile-app-development"><span class="pyrow-ssr-dot" style="background:#8b5cf6"></span>Android &amp; iOS Apps</a><a class="pyrow-ssr-pill" href="/services/digital-marketing"><span class="pyrow-ssr-dot" style="background:#f59e0b"></span>Google &amp; Meta Ads</a></div></section><div style="margin-top:88px">${page.bodyHtml}</div></main></div>`
        : `<div class="pyrow-ssr-shell"><header class="pyrow-ssr-nav"><a class="pyrow-ssr-brand" href="/"><img src="/assets/pyrow-icon-transparent.png" alt="Pyrow" width="28" height="28" /><span>Pyrow</span></a><div class="pyrow-ssr-navlinks"><a href="/products">Products</a><a href="/services">Services</a><a href="/pricing">Pricing</a><a class="pyrow-ssr-cta" href="/contact">Get a Quote</a></div></header><main class="pyrow-ssr-main"><div class="pyrow-ssr-badge"><span class="pyrow-ssr-dot"></span><span>Pyrow Technologies</span></div><h1>${escapeHtml(page.h1)}</h1><div class="pyrow-ssr-actions"><a class="pyrow-ssr-btn-primary" href="/contact">Book a Free Consultation</a><a class="pyrow-ssr-btn-secondary" href="/products">Explore Software</a></div>${page.bodyHtml}</main></div>`;
    html = html.replace('<div id="root"></div>', () => `<div id="root">${seoBody}</div>`);

    if (/"date(?:Published|Modified)"\s*:|<time\b[^>]*\bdatetime=|<meta\b[^>]*(?:article:(?:published|modified)_time|og:updated_time)/i.test(html)) {
      throw new Error(`Unexpected publication date on ${page.route}`);
    }

    const outDir = path.join(DIST_DIR, page.route.replace(/^\/+/, ''));
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
  }

  const fallbackHtml = templateHtml
    .replace(/<title>[\s\S]*?<\/title>/i, '<title>Pyrow</title>')
    .replace(/<meta name="robots"[^>]*>/i, '<meta name="robots" content="noindex, follow" />')
    .replace(/<link rel="canonical"[^>]*>/i, '');
  fs.writeFileSync(path.join(DIST_DIR, 'route-fallback.html'), fallbackHtml, 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, '404.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Page Not Found | Pyrow</title></head><body><main><h1>Page not found</h1><p><a href="/">Return to Pyrow</a> or <a href="/locations">browse locations</a>.</p></main></body></html>`, 'utf8');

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

  console.log(`[prerender-seo] Pre-rendered ${seoPages.length} public HTML pages and generated sitemap.xml (${urlItems.length} URLs).`);
}

main();
