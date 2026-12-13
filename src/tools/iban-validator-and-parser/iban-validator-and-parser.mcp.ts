import type { McpTool } from '@/mcp/mcp.types';
import { parseIban } from './iban-validator-and-parser.service';

export const mcpTools: McpTool[] = [
  {
    name: 'validate_iban',
    title: 'Validate and parse an IBAN',
    description: 'Check an IBAN (spaces and dashes are ignored) and return JSON: whether it is valid, the validation errors, whether it is a QR-IBAN, the country code, the BBAN and the IBAN in groups of four.',
    keywords: ['iban', 'bank', 'account', 'bban', 'validate', 'checksum'],
    input: {
      properties: { iban: { type: 'string', description: 'IBAN to check.', maxLength: 100 } },
      required: ['iban'],
    },
    run: ({ iban }: { iban: string }) => parseIban(iban),
  },
];
