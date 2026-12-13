import { describe, expect, it } from 'vitest';
import { toJsonLd, toolPageStructuredData, websiteStructuredData } from './structured-data';

describe('structured data', () => {
  it('describes a tool page as a free web application', () => {
    expect(toolPageStructuredData({ name: 'Hash text', description: 'Hash a text.', url: 'https://tools.example/hash-text', keywords: ['hash', 'sha256'], category: 'Crypto' })).toEqual({
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      'name': 'Hash text',
      'description': 'Hash a text.',
      'url': 'https://tools.example/hash-text',
      'applicationCategory': 'DeveloperApplication',
      'applicationSubCategory': 'Crypto',
      'operatingSystem': 'Any (runs in a web browser)',
      'browserRequirements': 'Requires JavaScript.',
      'isAccessibleForFree': true,
      'offers': { '@type': 'Offer', 'price': '0', 'priceCurrency': 'USD' },
      'keywords': 'hash, sha256',
      'isPartOf': { '@type': 'WebSite', 'name': 'IT Tools', 'url': 'https://tools.example/' },
    });
  });

  it('leaves out an empty category and keyword list', () => {
    const data = toolPageStructuredData({ name: 'A', description: 'B', url: 'https://tools.example/a' });
    expect(data).not.toHaveProperty('keywords');
    expect(data).not.toHaveProperty('applicationSubCategory');
  });

  it('describes the site', () => {
    expect(websiteStructuredData({ url: 'https://tools.example/about', description: 'Tools.' })).toEqual({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      'name': 'IT Tools',
      'description': 'Tools.',
      'url': 'https://tools.example/',
    });
  });

  it('cannot end the script element early', () => {
    const text = toJsonLd({ name: '</script><script>alert(1)</script>' });
    expect(text).not.toContain('<');
    expect(JSON.parse(text)).toEqual({ name: '</script><script>alert(1)</script>' });
  });
});
