import type { McpTool } from '@/mcp/mcp.types';
import { getPasswordCrackTimeEstimation } from './password-strength-analyser.service';

export const mcpTools: McpTool[] = [
  {
    name: 'estimate_password_strength',
    title: 'Estimate password strength',
    description: 'Estimate how long a brute-force attack would need to guess a password, from its length and the character sets it uses (at one billion guesses per second). Returns JSON with entropy in bits, character-set size, length, estimated crack time and a 0-1 score. It does not detect dictionary words or leaked passwords, so treat the result as an upper bound.',
    keywords: ['password', 'strength', 'entropy', 'crack', 'brute force', 'security'],
    input: { properties: { password: { type: 'string', description: 'Password to analyse.', maxLength: 1000 } }, required: ['password'] },
    run: ({ password }: { password: string }) => getPasswordCrackTimeEstimation({ password }),
  },
];
