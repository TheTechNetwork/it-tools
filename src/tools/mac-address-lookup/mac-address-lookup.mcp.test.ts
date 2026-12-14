import { afterEach, describe, expect, it, vi } from 'vitest';
import { mcpTools } from './mac-address-lookup.mcp';

// In the browser (WebMCP) the tool fetches the vendor database the page uses;
// the bundled copy used by the local server is covered in src/mcp/catalog.test.ts.
describe('lookup_mac_vendor in the browser', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('fetches the vendor database once and looks the prefix up', async () => {
    const fetch = vi.fn(async () => ({ json: async () => ({ AABBCC: 'Acme Corp\n1 Main St\nSpringfield' }) }));
    vi.stubGlobal('fetch', fetch);
    const [tool] = mcpTools;

    expect(await tool.run({ address: 'aa:bb:cc:00:11:22' })).toEqual({ prefix: 'AA:BB:CC', vendor: 'Acme Corp', address: '1 Main St, Springfield' });
    expect(await tool.run({ address: 'aabb.cd00.1122' })).toEqual({ prefix: 'AA:BB:CD', vendor: null, address: null });
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
