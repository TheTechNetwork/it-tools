// schema.org structured data (JSON-LD) for the site's pages, so search engines
// and AI assistants can tell what each page is: a free web app that runs in the
// browser. Rendered into <head> by the page components with @unhead/vue.

export interface ToolPageData {
  name: string;
  description: string;
  // Absolute URL of the page.
  url: string;
  keywords?: readonly string[];
  // The tool's category on the site, e.g. "Converter".
  category?: string;
}

const SITE_NAME = 'IT Tools';

export function toolPageStructuredData({ name, description, url, keywords = [], category }: ToolPageData) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name,
    description,
    url,
    'applicationCategory': 'DeveloperApplication',
    ...(category ? { applicationSubCategory: category } : {}),
    'operatingSystem': 'Any (runs in a web browser)',
    'browserRequirements': 'Requires JavaScript.',
    'isAccessibleForFree': true,
    'offers': { '@type': 'Offer', 'price': '0', 'priceCurrency': 'USD' },
    ...(keywords.length > 0 ? { keywords: keywords.join(', ') } : {}),
    'isPartOf': { '@type': 'WebSite', 'name': SITE_NAME, 'url': new URL('/', url).href },
  };
}

export function websiteStructuredData({ url, description }: { url: string; description: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    'name': SITE_NAME,
    description,
    'url': new URL('/', url).href,
  };
}

// Content for a <script type="application/ld+json"> element (set as its HTML,
// which is how @unhead/vue writes JSON-LD). Escaping "<" keeps a
// value such as "</script>" from ending the element early.
export function toJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
