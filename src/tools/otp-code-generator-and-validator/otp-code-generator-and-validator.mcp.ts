import type { McpTool } from '@/mcp/mcp.types';
import { generateTOTP, verifyTOTP } from './otp-code-generator-and-validator.service';

const secret = { type: 'string', description: 'Shared secret, Base32 encoded (letters A-Z and digits 2-7).', maxLength: 256 } as const;
const keywords = ['otp', 'totp', '2fa', 'mfa', 'authenticator', 'one-time password', 'rfc6238'];

function assertBase32(value: string) {
  if (!/^[A-Z2-7]+=*$/i.test(value)) {
    throw new Error('The secret must be Base32: letters A-Z and digits 2-7.');
  }
}

export const mcpTools: McpTool[] = [
  {
    name: 'generate_totp',
    title: 'Generate a TOTP code',
    description: 'Compute the current 6-digit time-based one-time password (RFC 6238, SHA-1, 30-second step) for a Base32 secret, as an authenticator app would. Returns the code.',
    keywords,
    input: { properties: { secret }, required: ['secret'] },
    run: ({ secret }: { secret: string }) => {
      assertBase32(secret);
      return generateTOTP({ key: secret });
    },
  },
  {
    name: 'verify_totp',
    title: 'Verify a TOTP code',
    description: 'Check a 6-digit time-based one-time password against a Base32 secret for the current time. "window" also accepts codes from that many 30-second steps before or after now. Returns "valid" or "invalid".',
    keywords,
    input: {
      properties: {
        secret,
        code: { type: 'string', description: 'The 6-digit code to check.', maxLength: 6 },
        window: { type: 'integer', description: 'Number of adjacent time steps to accept on each side.', minimum: 0, maximum: 10, default: 0 },
      },
      required: ['secret', 'code'],
    },
    run: ({ secret, code, window }: { secret: string; code: string; window: number }) => {
      assertBase32(secret);
      return verifyTOTP({ key: secret, token: code, window }) ? 'valid' : 'invalid';
    },
  },
];
