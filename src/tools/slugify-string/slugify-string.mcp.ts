import type { McpTool } from '@/mcp/mcp.types';
import { slugifyString } from './slugify-string.service';

export const mcpTools: McpTool[] = [
  {
    name: 'slugify',
    title: 'Slugify text',
    description: 'Turn text into a URL, filename or id-safe slug, e.g. "Déjà Vu!" -> "deja-vu". Returns the slug.',
    keywords: ['slug', 'url', 'filename', 'kebab'],
    input: {
      properties: {
        text: { type: 'string', description: 'Text to slugify.', maxLength: 10_000 },
        separator: { type: 'string', description: 'Separator between words.', maxLength: 5, default: '-' },
        lowercase: { type: 'boolean', description: 'Lower-case the result.', default: true },
      },
      required: ['text'],
    },
    run: ({ text, separator, lowercase }: { text: string; separator: string; lowercase: boolean }) => slugifyString(text, { separator, lowercase }),
  },
];
