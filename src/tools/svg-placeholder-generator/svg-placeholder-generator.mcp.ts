import type { McpTool } from '@/mcp/mcp.types';
import { generateSvgPlaceholder, svgToBase64DataUrl } from './svg-placeholder-generator.service';

export const mcpTools: McpTool[] = [
  {
    name: 'generate_svg_placeholder',
    title: 'Generate an SVG placeholder image',
    description: 'Generate a placeholder image as SVG markup: a filled rectangle with centered text (the size, e.g. "600x350", unless text is given). The text and colors are inserted as given, without escaping. Returns the SVG, or a base64 data URL when asDataUrl is true.',
    keywords: ['svg', 'placeholder', 'image', 'dummy', 'mockup', 'data url'],
    input: {
      properties: {
        width: { type: 'integer', description: 'Width in pixels.', minimum: 1, maximum: 10_000, default: 600 },
        height: { type: 'integer', description: 'Height in pixels.', minimum: 1, maximum: 10_000, default: 350 },
        fontSize: { type: 'integer', description: 'Font size in pixels.', minimum: 1, maximum: 1_000, default: 26 },
        backgroundColor: { type: 'string', description: 'Fill color.', maxLength: 50, default: '#cccccc' },
        textColor: { type: 'string', description: 'Text color.', maxLength: 50, default: '#333333' },
        text: { type: 'string', description: 'Text to show instead of the size.', maxLength: 200, default: '' },
        exactSize: { type: 'boolean', description: 'Set the width and height attributes, not only the viewBox.', default: true },
        asDataUrl: { type: 'boolean', description: 'Return a data:image/svg+xml;base64 URL.', default: false },
      },
    },
    run: ({ width, height, fontSize, backgroundColor, textColor, text, exactSize, asDataUrl }: {
      width: number;
      height: number;
      fontSize: number;
      backgroundColor: string;
      textColor: string;
      text: string;
      exactSize: boolean;
      asDataUrl: boolean;
    }) => {
      const svg = generateSvgPlaceholder({ width, height, fontSize, bgColor: backgroundColor, fgColor: textColor, useExactSize: exactSize, customText: text });
      return asDataUrl ? svgToBase64DataUrl(svg) : svg;
    },
  },
];
