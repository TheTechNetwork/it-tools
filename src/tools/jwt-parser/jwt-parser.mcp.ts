import type { McpTool } from '@/mcp/mcp.types';
import { decodeJwt as decodeJwtPayload, decodeProtectedHeader } from 'jose';
import { assertJsonOutputBounded } from '@/mcp/bounds';
import { decodeJwt } from './jwt-parser.service';

export const mcpTools: McpTool[] = [
  {
    name: 'decode_jwt',
    title: 'Decode a JWT',
    description: 'Decode the header and payload of a JSON Web Token and explain the standard claims (dates are made readable). Does NOT verify the signature, so the contents are not proof of authenticity.',
    keywords: ['jwt', 'token', 'decode', 'claims', 'jose'],
    input: { properties: { jwt: { type: 'string', description: 'The token: three base64url segments separated by dots.', maxLength: 20_000 } }, required: ['jwt'] },
    run: ({ jwt }: { jwt: string }) => {
      const token = jwt.trim();
      // Object claims are pretty-printed, which grows with the square of their nesting.
      assertJsonOutputBounded([decodeProtectedHeader(token), decodeJwtPayload(token)], { indent: 3 });
      return decodeJwt({ jwt: token });
    },
  },
];
