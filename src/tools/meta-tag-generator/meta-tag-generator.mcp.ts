import type { McpTool } from '@/mcp/mcp.types';
import { generateMetaTags } from './meta-tag-generator.service';

export const mcpTools: McpTool[] = [
  {
    name: 'generate_meta_tags',
    title: 'Generate Open Graph and Twitter meta tags',
    description: 'Generate the HTML <meta> tags of a page for Open Graph and Twitter cards. Pass the tags as a JSON object: plain keys become og: tags ("title", "description", "type", "url", "image", "image:alt", "site_name", "article:author", ...), keys starting with "twitter:" become Twitter tags ("twitter:card", "twitter:site", ...), and an array value gives one tag per item. og:title, og:description and og:image are copied to their Twitter tags unless set. Values are HTML-escaped. Returns the HTML.',
    keywords: ['meta', 'open graph', 'og', 'twitter card', 'seo', 'html', 'social'],
    input: {
      properties: {
        tags: { type: 'string', description: 'JSON object of tag names to values, e.g. {"title": "My page", "type": "website", "twitter:card": "summary"}.', maxLength: 20_000 },
      },
      required: ['tags'],
    },
    run: ({ tags }: { tags: string }) => {
      let metadata: unknown;
      try {
        metadata = JSON.parse(tags);
      }
      catch {
        throw new Error('tags is not valid JSON.');
      }
      if (typeof metadata !== 'object' || metadata === null || Array.isArray(metadata)) {
        throw new Error('tags must be a JSON object.');
      }
      const isFlat = Object.values(metadata).every(value => value === null || typeof value !== 'object'
        || (Array.isArray(value) && value.every(item => item === null || typeof item !== 'object')));
      if (!isFlat) {
        throw new Error('tag values must be strings, numbers, booleans, or arrays of them.');
      }
      const html = generateMetaTags(Object.fromEntries(Object.entries(metadata).filter(([, value]) => value !== null)));
      if (html === '') {
        throw new Error('No tag has a value.');
      }
      return html;
    },
  },
];
