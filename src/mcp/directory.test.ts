import { describe, expect, it } from 'vitest';
import { mcpCatalog } from './catalog';
import { buildDirectory, findTools } from './directory';
import { siteDirectory } from './directory.data';

const toolFolders = Object.keys(import.meta.glob('../tools/*/index.ts'));

describe('site tool directory', () => {
  it('lists every web tool once, with a title, description and page path', () => {
    expect(siteDirectory).toHaveLength(toolFolders.length);
    expect(new Set(siteDirectory.map(tool => tool.path)).size).toBe(siteDirectory.length);
    for (const tool of siteDirectory) {
      expect(tool.path).toMatch(/^\/[a-z0-9-]+$/);
      expect(tool.title.length).toBeGreaterThan(0);
      expect(tool.description.length).toBeGreaterThan(0);
    }
  });

  it('maps every local MCP tool to exactly one page', () => {
    const mapped = siteDirectory.flatMap(tool => tool.localMcpTools).sort();

    expect(mapped).toEqual(mcpCatalog.map(tool => tool.name).sort());
  });

  it('reads pages whose path differs from their folder name', () => {
    const dateTime = siteDirectory.find(tool => tool.path === '/date-converter');

    expect(dateTime?.localMcpTools).toContain('convert_date_time');
    expect(dateTime?.keywords.length).toBeGreaterThan(0);
  });

  it('finds tools by title, keywords and local tool names', () => {
    expect(findTools(siteDirectory, 'jwt', 3).map(tool => tool.path)).toContain('/jwt-parser');
    expect(findTools(siteDirectory, 'base64_encode', 1)[0].path).toBe('/base64-string-converter');
    expect(findTools(siteDirectory, '', 5).map(tool => tool.title)).toEqual(siteDirectory.slice(0, 5).map(tool => tool.title));
    expect(findTools(siteDirectory, 'zzzzqqqq', 5)).toEqual([]);
  });

  it('reads a tool without keywords or a local tool', () => {
    const indexSources = { '../tools/plain/index.ts': '  name: translate(\'tools.plain.title\'),\n  path: \'/plain\',\n  description: translate(\'tools.plain.description\'),\n' };
    const localeEn = 'tools:\n  plain:\n    title: Plain\n    description: A plain tool.\n';

    expect(buildDirectory({ indexSources, localeEn, mcpSources: {} })).toEqual([
      { path: '/plain', title: 'Plain', description: 'A plain tool.', keywords: [], localMcpTools: [] },
    ]);
  });

  it.each([
    ['a key that names a section, not a text', 'tools:\n  plain:\n    title: { nested: x }\n    description: d\n'],
    ['a key that goes past a text', 'tools:\n  plain: text\n'],
  ])('fails loudly on %s', (_, localeEn) => {
    const indexSources = { '../tools/plain/index.ts': '  name: translate(\'tools.plain.title\'),\n  path: \'/plain\',\n  description: translate(\'tools.plain.description\'),\n' };

    expect(() => buildDirectory({ indexSources, localeEn, mcpSources: {} })).toThrow(/plain\/index\.ts/);
  });

  it('fails loudly on a tool it cannot read', () => {
    const indexSources = { '../tools/broken/index.ts': 'export const tool = defineTool({});' };

    expect(() => buildDirectory({ indexSources, localeEn: 'tools: {}', mcpSources: {} })).toThrow(/broken\/index\.ts/);
  });
});
