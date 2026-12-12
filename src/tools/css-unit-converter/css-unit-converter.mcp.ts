import type { CssUnit } from './css-unit-converter.service';
import type { McpTool } from '@/mcp/mcp.types';
import { convertCssUnit, CSS_UNITS } from './css-unit-converter.service';

const units = CSS_UNITS.map(unit => unit.value);

export const mcpTools: McpTool[] = [
  {
    name: 'convert_css_unit',
    title: 'Convert a CSS length',
    description: 'Convert a CSS length between px, rem, em, pt, pc, in, cm, mm and %. Relative units (rem, em, %) are resolved against the base font size. Returns the number.',
    keywords: ['css', 'px', 'rem', 'em', 'pt', 'unit', 'length'],
    input: {
      properties: {
        value: { type: 'number', description: 'Length to convert.', minimum: -1e12, maximum: 1e12 },
        from: { type: 'string', description: 'Unit of the value.', enum: units },
        to: { type: 'string', description: 'Unit to convert to.', enum: units },
        baseFontSize: { type: 'number', description: 'Font size in px that 1rem / 1em / 100% equals.', minimum: 0.01, maximum: 1000, default: 16 },
      },
      required: ['value', 'from', 'to'],
    },
    run: (args: { value: number; from: CssUnit; to: CssUnit; baseFontSize: number }) => String(convertCssUnit(args)),
  },
];
