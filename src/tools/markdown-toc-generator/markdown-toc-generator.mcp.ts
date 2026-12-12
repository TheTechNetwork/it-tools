import type { McpTool } from '@/mcp/mcp.types';
import { generateToc } from './markdown-toc-generator.service';

const bullets = { dash: '-', asterisk: '*', numbered: '1.' } as const;
const level = (description: string, fallback: number) => ({ type: 'integer', description, minimum: 1, maximum: 6, default: fallback }) as const;

export const mcpTools: McpTool[] = [
  {
    name: 'generate_markdown_toc',
    title: 'Generate a Markdown table of contents',
    description: 'Build a table of contents from the headings of a Markdown document, as a nested list of links to GitHub-style heading anchors. Headings inside code blocks are ignored. Fails if no heading is in range.',
    keywords: ['markdown', 'toc', 'table of contents', 'headings', 'anchors', 'readme'],
    input: {
      properties: {
        markdown: { type: 'string', description: 'Markdown document.' },
        minLevel: level('Shallowest heading level to include (1 is #).', 1),
        maxLevel: level('Deepest heading level to include (6 is ######).', 6),
        bullet: { type: 'string', description: 'List style.', enum: Object.keys(bullets), default: 'dash' },
      },
      required: ['markdown'],
    },
    run: ({ markdown, minLevel, maxLevel, bullet }: { markdown: string; minLevel: number; maxLevel: number; bullet: keyof typeof bullets }) => {
      const toc = generateToc(markdown, { minLevel, maxLevel, bullet: bullets[bullet] });
      if (toc === '') {
        throw new Error('No headings found in that level range.');
      }
      return toc;
    },
  },
];
