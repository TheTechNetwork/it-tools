import localeEn from '../../locales/en.yml?raw';
import { buildDirectory } from './directory';

// Read at build time as plain text, so the bundle that uses this carries the
// tools' titles, descriptions and paths but none of their code.
const indexSources = import.meta.glob<string>('../tools/*/index.ts', { query: '?raw', import: 'default', eager: true });
const mcpSources = import.meta.glob<string>('../tools/*/*.mcp.ts', { query: '?raw', import: 'default', eager: true });

export const siteDirectory = buildDirectory({ indexSources, localeEn, mcpSources });
