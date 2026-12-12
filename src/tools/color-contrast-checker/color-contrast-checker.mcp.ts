import type { McpTool } from '@/mcp/mcp.types';
import { getContrastRatio, getWcagCompliance, isValidColor } from './color-contrast-checker.service';

const color = (role: string) => ({ type: 'string', description: `${role} colour: hex (#1a2b3c), rgb()/hsl() or a CSS colour name.`, maxLength: 100 }) as const;

export const mcpTools: McpTool[] = [
  {
    name: 'check_color_contrast',
    title: 'Check colour contrast (WCAG)',
    description: 'Compute the WCAG contrast ratio between a text colour and a background colour. Returns JSON with the ratio and which WCAG AA/AAA levels it passes.',
    keywords: ['color', 'colour', 'contrast', 'wcag', 'accessibility', 'a11y'],
    input: { properties: { foreground: color('Text'), background: color('Background') }, required: ['foreground', 'background'] },
    run: ({ foreground, background }: { foreground: string; background: string }) => {
      for (const value of [foreground, background]) {
        if (!isValidColor(value)) {
          throw new Error(`"${value.slice(0, 40)}" is not a colour this tool understands.`);
        }
      }
      const ratio = getContrastRatio(foreground, background);
      return { ratio, ...getWcagCompliance(ratio) };
    },
  },
];
