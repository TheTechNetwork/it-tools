import type { SiteTool } from './tool-directory';
import { describe, expect, it } from 'vitest';
import { renderLlmsFullTxt, renderLlmsTxt } from './llms';

const tools: SiteTool[] = [
  { category: 'Crypto', path: '/token-generator', title: 'Token generator', description: 'Generate random\n  strings.', keywords: ['token', 'random'], localMcpTools: ['generate_token'] },
  { category: 'Crypto', path: '/hash-text', title: 'Hash text', description: 'Hash a text.', keywords: [], localMcpTools: [] },
  { category: 'Converter', path: '/base64-string-converter', title: 'Base64 string encoder/decoder', description: 'Encode and decode base64.', keywords: ['base64'], localMcpTools: [] },
];

describe('llms.txt', () => {
  it('starts with the site name and a summary, then one section per category', () => {
    const text = renderLlmsTxt(tools);
    expect(text.startsWith('# IT Tools\n\n> ')).toBe(true);
    expect(text).toContain('never sent to a server');
    expect(text).toContain('## Crypto\n\n- [Token generator](/token-generator): Generate random strings.\n- [Hash text](/hash-text): Hash a text.\n');
    expect(text).toContain('## Converter\n\n- [Base64 string encoder/decoder](/base64-string-converter): Encode and decode base64.\n');
    expect(text.indexOf('## Crypto')).toBeLessThan(text.indexOf('## Converter'));
    expect(text).toContain('## Optional\n\n- [Full tool list](/llms-full.txt)');
    expect(text).toContain('A visitor can turn this off on the About page');
  });

  it('says that visits are counted only where they are', () => {
    for (const render of [renderLlmsTxt, renderLlmsFullTxt]) {
      expect(render(tools)).toContain('the site has no tracking or ads');
      const text = render(tools, { countsVisits: true });
      expect(text).toContain('Input is never sent to a server');
      expect(text).toContain('counts which pages are opened');
      expect(text).not.toContain('no tracking');
    }
  });

  it('makes links absolute when given a site URL', () => {
    const text = renderLlmsTxt(tools, { siteUrl: 'https://tools.example/' });
    expect(text).toContain('(https://tools.example/token-generator)');
    expect(text).toContain('(https://tools.example/llms-full.txt)');
  });
});

describe('llms-full.txt', () => {
  it('lists every tool with its URL, description, keywords and local MCP tools', () => {
    const text = renderLlmsFullTxt(tools, { siteUrl: 'https://tools.example' });
    expect(text).toContain('3 tools.');
    expect(text).toContain('### Token generator\n\nURL: https://tools.example/token-generator\n\nGenerate random strings.\n\nKeywords: token, random\n\nLocal MCP server tools: generate_token\n');
    expect(text).toContain('### Hash text\n\nURL: https://tools.example/hash-text\n\nHash a text.\n');
    expect(text).not.toContain('Keywords: \n');
    expect(text.endsWith('\n')).toBe(true);
    expect(text.endsWith('\n\n')).toBe(false);
  });
});
