import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

// The policy the deployed site sends (public/_headers); `vite preview` sends
// none, so the test adds it to the page itself.
const CSP = readFileSync(new URL('../../public/_headers', import.meta.url), 'utf8').match(/Content-Security-Policy:\s*(.+)/)![1].trim();

// The unit tests run WebMCP against a fake API. This runs the built site in a
// real browser: the lazy catalog chunk has to load under the production CSP,
// register the two tools, and run a catalog tool in the page. Browsers do not
// ship WebMCP yet, so a stand-in `document.modelContext` records what the page
// registers before the app starts.
declare global {
  interface Window {
    webMcpTools: Map<string, { execute: (input: Record<string, unknown>) => Promise<unknown> }>;
  }
}

test.describe('WebMCP', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/*', async (route) => {
      if (route.request().resourceType() !== 'document') {
        return route.fallback();
      }
      const response = await route.fetch();
      return route.fulfill({ response, headers: { ...response.headers(), 'content-security-policy': CSP } });
    });
    await page.addInitScript(() => {
      window.webMcpTools = new Map();
      Object.defineProperty(document, 'modelContext', {
        value: { registerTool: (tool: { name: string; execute: () => Promise<unknown> }) => {
          window.webMcpTools.set(tool.name, tool);
        } },
      });
    });
  });

  test('registers search_tools and run_tool, and runs a catalog tool in the page', async ({ page }) => {
    await page.goto('/');
    await expect.poll(() => page.evaluate(() => [...window.webMcpTools.keys()]), { timeout: 15_000 }).toEqual(['search_tools', 'run_tool']);

    const search = await page.evaluate(() => window.webMcpTools.get('search_tools')!.execute({ query: 'format json' })) as { content: { text: string }[] };
    expect(search.content[0].text).toContain('format_json');

    const run = await page.evaluate(() => window.webMcpTools.get('run_tool')!.execute({ name: 'format_json', arguments: { json: '{b:1,a:2}', indent: 0, sortKeys: true } })) as { content: { text: string }[] };
    expect(run.content[0].text).toBe('{"a":2,"b":1}');
  });

  test('runs the tools that load data: the vendor database and a font, never the input', async ({ page }) => {
    // The font comes from the asset host in production; serve the installed
    // figlet's copy so the test does not depend on the network.
    const fontRequests: string[] = [];
    await page.route('https://assets.thetech.network/figlet/**', async (route) => {
      fontRequests.push(route.request().url());
      const name = decodeURIComponent(new URL(route.request().url()).pathname.split('/').pop()!);
      return route.fulfill({ body: readFileSync(new URL(`../../node_modules/figlet/fonts/${name}`, import.meta.url), 'utf8') });
    });
    await page.goto('/');
    await expect.poll(() => page.evaluate(() => window.webMcpTools.size), { timeout: 15_000 }).toBe(2);

    const vendor = await page.evaluate(() => window.webMcpTools.get('run_tool')!.execute({ name: 'lookup_mac_vendor', arguments: { address: '20:37:06:12:34:56' } })) as { content: { text: string }[] };
    expect(JSON.parse(vendor.content[0].text)).toMatchObject({ prefix: '20:37:06', vendor: 'Cisco Systems, Inc' });

    const art = await page.evaluate(() => window.webMcpTools.get('run_tool')!.execute({ name: 'draw_ascii_art', arguments: { text: 'Hi', font: 'Slant' } })) as { content: { text: string }[] };
    expect(art.content[0].text).toContain('/_/ /_/_/');
    expect(fontRequests).toEqual([expect.stringMatching(/\/figlet\/[^/]+\/fonts\/Slant\.flf$/)]);
  });

  test('registers nothing once the visitor turns it off', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('ai--webmcp-enabled', 'false'));
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    expect(await page.evaluate(() => window.webMcpTools.size)).toBe(0);
  });
});
