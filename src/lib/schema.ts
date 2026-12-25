import { localizePath, stripLocale, HREFLANG, type Locale } from '@/i18n';

/* schema.org inLanguage takes a BCP 47 tag. A locale code that is a URL
   segment (zh-hant, no) is mapped to its tag (zh-Hant, nb) through the one
   locale table; a value that is already a tag passes through unchanged. */
const langTag = (code: string) => (HREFLANG as Record<string, string>)[code] ?? code;

// JSON-LD structured-data builders for rich results.
const SITE = 'https://paperandpen.om';

export function organization() {
  return {
    '@type': 'Organization',
    '@id': `${SITE}/#organization`,
    name: 'Paper and Pen Company LLC',
    url: `${SITE}/`,
    logo: `${SITE}/logo.svg`,
    // From the CR certificate, valid to 22 July 2029.
    identifier: { '@type': 'PropertyValue', name: 'Commercial Registration', value: '1564213' },
    // r372 / ledger llm20-13. schema.org telephone is a MACHINE field: keep it
    // E.164 ('+96891161761'), the form every other property publishes, so a
    // consumer comparing schema strings reads one BHD line as one. The human
    // render is '+968 9116 1761' (Footer.astro) -- a display surface, not this one.
    telephone: '+96891161761',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Muscat',
      addressCountry: 'OM',
    },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      telephone: '+96891161761',
      url: 'https://api.whatsapp.com/send?phone=96891161761',
    },
    // Keep the parent edge typed but reference-only. Re-stating its name,
    // legalName, or URL here could conflict with the entity bhd.om publishes.
    parentOrganization: {
      '@type': 'Organization',
      '@id': 'https://bhd.om/#organization',
    },
  };
}

export function softwareApplication(extra: Record<string, unknown> = {}) {
  return {
    '@type': 'SoftwareApplication',
    '@id': `${SITE}/#software`,
    name: 'Paper & Pen ERP',
    description:
      'Free cloud ERP & invoicing software. Sales, inventory, HR & accounting in 5 languages and any currency. Free forever for Sales & Invoicing.',
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    url: `${SITE}/`,
    inLanguage: ['en', 'ar', 'hi', 'bn', 'ur'],
    isAccessibleForFree: true,
    publisher: { '@id': `${SITE}/#organization` },
    provider: { '@id': `${SITE}/#organization` },
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'OMR',
      description: 'Free forever for Sales & Invoicing',
    },
    // NO aggregateRating. The 4.9 / 73 that stood here arrived whole in the initial
    // site build (1826e05) and named no source: there is no Review node, no
    // testimonial surface and no third-party corpus anywhere for this product, and a
    // SoftwareApplication has no Google Business Profile to bind a figure to. A
    // generator may not invent the number, so the only branch open to it is deletion.
    // Ledger llm224-1 (the house 4.9 across six brands), round 255.
    featureList:
      'Sales & Invoicing, Inventory, HR & Payroll, Accounting, Manufacturing, Reports & Analytics, Multi-language (EN/AR/HI/BN/UR), OMR billing, Paymob payment integration',
    ...extra,
  };
}

export function webApplication(opts: { name: string; description: string; url: string; locale: string }) {
  const url = opts.url.endsWith('/') ? opts.url : `${opts.url}/`;
  return {
    '@type': 'WebApplication',
    '@id': `${url}#application`,
    name: opts.name,
    description: opts.description,
    url,
    inLanguage: langTag(opts.locale),
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    browserRequirements: 'Requires JavaScript.',
    isAccessibleForFree: true,
    provider: { '@id': `${SITE}/#organization` },
    publisher: { '@id': `${SITE}/#organization` },
    mainEntityOfPage: { '@id': url },
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'OMR' },
  };
}

export function howTo(opts: { name: string; steps: { name: string; text: string }[] }) {
  return {
    '@type': 'HowTo',
    name: opts.name,
    step: opts.steps.map((s, i) => ({
      '@type': 'HowToStep',
      position: i + 1,
      name: s.name,
      text: s.text,
    })),
  };
}

export function faqPage(faqs: { q: string; a: string }[]) {
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

function breadcrumbUrl(value: string, locale: Locale): string {
  if (/^https?:\/\//i.test(value)) {
    const parsed = new URL(value);
    if (parsed.origin !== SITE) return value;
    return SITE + localizePath(stripLocale(parsed.pathname), locale);
  }
  return SITE + localizePath(stripLocale(value), locale);
}

export function breadcrumbList(crumbs: { name: string; url: string }[], locale: Locale) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: breadcrumbUrl(c.url, locale),
    })),
  };
}

/**
 * WebSite + SearchAction. One node, on every page, so the site name and its
 * search entry point are stated once at the graph level rather than implied.
 * The target is the glossary index's own filter box, which is a real URL that
 * really answers `?q=`, not an invented /search endpoint: declaring a
 * SearchAction that 404s is worse than declaring none.
 */
export function webSite(opts: { name: string; languages: readonly string[]; searchUrl?: string }) {
  const node: Record<string, unknown> = {
    '@type': 'WebSite',
    '@id': `${SITE}/#website`,
    name: opts.name,
    url: `${SITE}/`,
    inLanguage: opts.languages.map(langTag),
    publisher: { '@id': `${SITE}/#organization` },
  };
  if (opts.searchUrl) {
    node.potentialAction = {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${SITE}${opts.searchUrl}?q={search_term_string}` },
      'query-input': 'required name=search_term_string',
    };
  }
  return node;
}

export function webPage(opts: { name: string; description: string; url: string; locale: string }) {
  const url = opts.url.startsWith('http') ? opts.url : `${SITE}${opts.url}`;
  return {
    '@type': 'WebPage',
    '@id': url,
    url,
    name: opts.name,
    description: opts.description,
    inLanguage: langTag(opts.locale),
    isPartOf: { '@id': `${SITE}/#website` },
    publisher: { '@id': `${SITE}/#organization` },
  };
}

/** ItemList for a hub page, so the set of children is stated, not just linked. */
export function itemList(opts: { name: string; items: { name: string; url: string }[] }) {
  return {
    '@type': 'ItemList',
    name: opts.name,
    numberOfItems: opts.items.length,
    itemListElement: opts.items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      url: it.url.startsWith('http') ? it.url : `${SITE}${it.url}`,
    })),
  };
}

/**
 * DefinedTerm for a glossary entry, inside a DefinedTermSet for the glossary.
 * This is the schema Zoho's 1,712 glossary URLs ship none of.
 */
export function definedTerm(opts: {
  name: string;
  description: string;
  url: string;
  setName: string;
  setUrl: string;
  termCode?: string;
}) {
  return {
    '@type': 'DefinedTerm',
    '@id': `${SITE}${opts.url}#term`,
    name: opts.name,
    description: opts.description,
    url: `${SITE}${opts.url}`,
    ...(opts.termCode ? { termCode: opts.termCode } : {}),
    inDefinedTermSet: {
      '@type': 'DefinedTermSet',
      '@id': `${SITE}${opts.setUrl}#termset`,
      name: opts.setName,
      url: `${SITE}${opts.setUrl}`,
    },
  };
}

/** An Article node for a glossary/definition page, so it can carry authorship. */
export function techArticle(opts: { headline: string; description: string; url: string; locale: string }) {
  return {
    '@type': 'TechArticle',
    headline: opts.headline,
    description: opts.description,
    url: `${SITE}${opts.url}`,
    inLanguage: langTag(opts.locale),
    isAccessibleForFree: true,
    publisher: { '@id': `${SITE}/#organization` },
    author: { '@id': `${SITE}/#organization` },
  };
}

/** Wrap one or more node objects into a @graph document. */
export function graph(...nodes: Record<string, unknown>[]) {
  return {
    '@context': 'https://schema.org',
    '@graph': nodes.filter(Boolean),
  };
}
