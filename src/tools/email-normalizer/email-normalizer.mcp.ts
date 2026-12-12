import type { McpTool } from '@/mcp/mcp.types';
import { normalizeEmails } from './email-normalizer.service';

export const mcpTools: McpTool[] = [
  {
    name: 'normalize_emails',
    title: 'Normalize email addresses',
    description: 'Normalize email addresses to their canonical mailbox, one per line: lower-cases them and removes provider-specific aliases (e.g. Gmail dots and "+tag"). Lines that are not email addresses are reported as such.',
    keywords: ['email', 'normalize', 'gmail', 'alias', 'deduplicate'],
    input: { properties: { emails: { type: 'string', description: 'Email addresses, one per line.', maxLength: 20_000 } }, required: ['emails'] },
    run: ({ emails }: { emails: string }) => normalizeEmails(emails),
  },
];
