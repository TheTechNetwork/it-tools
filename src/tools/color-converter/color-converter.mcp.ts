import type { McpTool } from '@/mcp/mcp.types';
import { convertColor } from './color-converter.service';

export const mcpTools: McpTool[] = [
  {
    name: 'convert_color',
    title: 'Convert a color between notations',
    description: 'Convert a CSS color (hex, rgb(), hsl(), hwb(), lch(), device-cmyk() or a color name) to hex, rgb, hsl, hwb, lch, cmyk and the closest CSS color name. Returns JSON.',
    keywords: ['color', 'colour', 'hex', 'rgb', 'hsl', 'hwb', 'lch', 'cmyk', 'css'],
    input: {
      properties: { color: { type: 'string', description: 'Color in any supported notation.', maxLength: 100 } },
      required: ['color'],
    },
    run: ({ color }: { color: string }) => convertColor(color),
  },
];
