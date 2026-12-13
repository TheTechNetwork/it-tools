import { describe, expect, it } from 'vitest';
import localeEn from '../../locales/en.yml?raw';
import { mcpCatalog } from '../mcp/catalog';
import registrySource from '../tools/index.ts?raw';
import { buildDirectory } from './tool-directory';

const indexSources = import.meta.glob<string>('../tools/*/index.ts', { query: '?raw', import: 'default', eager: true });
const mcpSources = import.meta.glob<string>('../tools/*/*.mcp.ts', { query: '?raw', import: 'default', eager: true });
const siteDirectory = buildDirectory({ registrySource, indexSources, localeEn, mcpSources });

// Importing the whole tool registry is slow on a cold cache.
const REGISTRY_IMPORT_TIMEOUT = 60_000;

describe('site tool directory', () => {
  it('lists every registered tool once, with a title, description and path', async () => {
    const { tools } = await import('../tools');
    expect(siteDirectory.map(tool => tool.path).sort()).toEqual(tools.map(tool => tool.path).sort());
    for (const tool of siteDirectory) {
      expect(tool.title).not.toBe('');
      expect(tool.description).not.toBe('');
      expect(tool.path).toMatch(/^\/[a-z0-9-]+$/);
    }
  }, REGISTRY_IMPORT_TIMEOUT);

  it('groups tools by the registry categories, in registry order', async () => {
    const { toolsWithCategory, toolsByCategory } = await import('../tools');
    const categoryByPath = new Map(toolsWithCategory.map(tool => [tool.path, tool.category]));
    for (const tool of siteDirectory) {
      expect(tool.category).toBe(categoryByPath.get(tool.path));
    }
    expect([...new Set(siteDirectory.map(tool => tool.category))]).toEqual(toolsByCategory.map(({ name }) => name));
  }, REGISTRY_IMPORT_TIMEOUT);

  it('maps each local MCP tool to the web tool that does the same work', () => {
    const mapped = siteDirectory.flatMap(tool => tool.localMcpTools);
    expect(mapped.sort()).toEqual(mcpCatalog.map(tool => tool.name).sort());
    expect(siteDirectory.find(tool => tool.path === '/base64-string-converter')?.localMcpTools).toEqual(['base64_encode', 'base64_decode']);
  });

  const registry = `import { tool as a } from './tool-a';\nimport { tool as b } from './tool-b';\nexport const toolsByCategory = [\n  { name: 'First', components: [a] },\n  { name: 'Second', components: [b] },\n];`;
  const localeYaml = 'tools:\n  a:\n    title: Alpha\n    description: Does A.\n  b:\n    title: Beta\n    description: Does B.\n';
  const indexOf = (key: string, path: string, extra = '') => `export const tool = defineTool({\n  name: translate('tools.${key}.title'),\n  path: '${path}',\n  description: translate('tools.${key}.description'),\n${extra}});`;

  it('skips unregistered tools and handles tools without keywords', () => {
    const tools = buildDirectory({
      registrySource: registry,
      indexSources: {
        'x/tool-b/index.ts': indexOf('b', '/b', '  keywords: [\'two\', \'deux\'],\n'),
        'x/tool-a/index.ts': indexOf('a', '/a'),
        'x/unlisted/index.ts': indexOf('a', '/unlisted'),
      },
      localeEn: localeYaml,
      mcpSources: {},
    });
    expect(tools).toEqual([
      { category: 'First', path: '/a', title: 'Alpha', description: 'Does A.', keywords: [], localMcpTools: [] },
      { category: 'Second', path: '/b', title: 'Beta', description: 'Does B.', keywords: ['two', 'deux'], localMcpTools: [] },
    ]);
  });

  it('fails loudly when a tool cannot be read', () => {
    expect(() => buildDirectory({ registrySource: registry, indexSources: { 'x/tool-a/index.ts': indexOf('missing', '/a') }, localeEn: localeYaml, mcpSources: {} }))
      .toThrow('Cannot read the title, description or path of x/tool-a/index.ts.');
    expect(() => buildDirectory({ registrySource: `${registry}\n{ name: 'Third', components: [c] }`, indexSources: {}, localeEn: localeYaml, mcpSources: {} }))
      .toThrow('Category "Third" lists "c", which is not imported in the tool registry.');
  });
});
