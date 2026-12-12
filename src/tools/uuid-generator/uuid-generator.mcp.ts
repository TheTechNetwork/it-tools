import type { UuidVersion } from './uuid-generator.service';
import type { McpTool } from '@/mcp/mcp.types';
import { generateUuids, isValidUuid, uuidVersions } from './uuid-generator.service';

export const mcpTools: McpTool[] = [
  {
    name: 'generate_uuid',
    title: 'Generate UUIDs',
    description: 'Generate one or more UUIDs. v3 and v5 are name-based and need "namespace" (a UUID) and "name". Returns an array of UUID strings.',
    keywords: ['uuid', 'guid', 'identifier', 'random'],
    input: {
      properties: {
        version: { type: 'string', description: 'UUID version.', enum: uuidVersions, default: 'v4' },
        count: { type: 'integer', description: 'How many UUIDs to generate.', minimum: 1, maximum: 100, default: 1 },
        namespace: { type: 'string', description: 'Namespace UUID, for v3 and v5 only.', maxLength: 36, default: '' },
        name: { type: 'string', description: 'Name to hash, for v3 and v5 only.', maxLength: 1000, default: '' },
      },
    },
    run: ({ version, count, namespace, name }: { version: UuidVersion; count: number; namespace: string; name: string }) => {
      if ((version === 'v3' || version === 'v5') && !isValidUuid(namespace)) {
        throw new Error(`UUID ${version} needs "namespace" to be a valid UUID.`);
      }
      return generateUuids({ version, count, namespace, name });
    },
  },
];
