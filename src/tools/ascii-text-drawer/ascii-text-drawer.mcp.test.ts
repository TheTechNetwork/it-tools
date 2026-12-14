import figlet from 'figlet';
import slantFontData from 'figlet/importable-fonts/Slant.js';
import { describe, expect, it } from 'vitest';
import { mcpTools } from './ascii-text-drawer.mcp';

// In the browser (WebMCP) figlet loads each font from the same versioned path
// as the page. Vitest resolves figlet's Node build, which reads that path from
// disk instead of fetching it, so the font is preloaded here; the bundled fonts
// used by the local server are covered in src/mcp/catalog.test.ts.
describe('draw_ascii_art in the browser', () => {
  it('uses the page\'s versioned font path and draws the text', async () => {
    expect(figlet.defaults().fontPath).toBe(`/figlet/${import.meta.env.FIGLET_VERSION}/fonts`);

    figlet.parseFont('Slant', slantFontData);
    const [tool] = mcpTools;
    expect(await tool.run({ text: 'Hi', font: 'Slant', width: 80 })).toContain('/_/ /_/_/');
  });
});
