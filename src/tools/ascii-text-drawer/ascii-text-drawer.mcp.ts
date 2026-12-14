import type { McpTool } from '@/mcp/mcp.types';
import figlet from 'figlet';
import { asciiArtFonts, drawAsciiArtText } from './ascii-text-drawer.service';

// Text is capped at 80 characters: figlet re-joins a word for every letter and
// again to break it, so an unbroken word costs about the square of its length
// (100 characters took 1.2 s in the widest font, "Doh").
async function draw({ text, font, width }: { text: string; font: string; width: number }) {
  // The page fetches each font from the asset host when first used; the local
  // MCP server has every font bundled and makes no network requests.
  if (import.meta.env.SSR && !figlet.loadedFonts().includes(font)) {
    const { loadBundledFont } = await import('./ascii-text-drawer.bundled-fonts');
    figlet.parseFont(font, await loadBundledFont(font));
  }
  return drawAsciiArtText({ text, font, width });
}

export const mcpTools: McpTool[] = [
  {
    name: 'draw_ascii_art',
    title: 'Draw ASCII art text',
    description: `Draw text as large ASCII art letters with a FIGlet font (${asciiArtFonts.length} fonts, e.g. "Standard", "Slant", "Big", "ANSI Shadow"). Lines wrap at "width" characters, between words where possible.`,
    keywords: ['ascii', 'art', 'figlet', 'banner', 'text', 'font', 'letters'],
    input: {
      properties: {
        text: { type: 'string', description: 'Text to draw.', maxLength: 80 },
        font: { type: 'string', description: 'FIGlet font name.', enum: asciiArtFonts, default: 'Standard' },
        width: { type: 'integer', description: 'Maximum line width in characters.', minimum: 10, maximum: 1000, default: 80 },
      },
      required: ['text'],
    },
    run: draw,
  },
];
