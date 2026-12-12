import type { McpTool } from '@/mcp/mcp.types';
import { escapeHtmlEntities, unescapeHtmlEntities } from './html-entities.service';

export const mcpTools: McpTool[] = [
  {
    name: 'escape_html',
    title: 'Escape HTML entities',
    description: 'Escape the characters & < > " \' as HTML entities so text can be placed in HTML. Returns the escaped text.',
    keywords: ['html', 'entities', 'escape', 'encode'],
    input: { properties: { text: { type: 'string', description: 'Text to escape.' } }, required: ['text'] },
    run: ({ text }: { text: string }) => escapeHtmlEntities(text),
  },
  {
    name: 'unescape_html',
    title: 'Unescape HTML entities',
    description: 'Turn the entities &amp; &lt; &gt; &quot; &#39; back into characters. Other entities (e.g. &nbsp;) are left as they are.',
    keywords: ['html', 'entities', 'unescape', 'decode'],
    input: { properties: { text: { type: 'string', description: 'Text to unescape.' } }, required: ['text'] },
    run: ({ text }: { text: string }) => unescapeHtmlEntities(text),
  },
];
