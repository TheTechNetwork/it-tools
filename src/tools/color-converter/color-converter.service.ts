import type { Colord } from 'colord';
import { colord, extend } from 'colord';
import cmykPlugin from 'colord/plugins/cmyk';
import hwbPlugin from 'colord/plugins/hwb';
import lchPlugin from 'colord/plugins/lch';
import namesPlugin from 'colord/plugins/names';

extend([cmykPlugin, hwbPlugin, namesPlugin, lchPlugin]);

export const colorFormatters = {
  hex: (color: Colord) => color.toHex(),
  rgb: (color: Colord) => color.toRgbString(),
  hsl: (color: Colord) => color.toHslString(),
  hwb: (color: Colord) => color.toHwbString(),
  lch: (color: Colord) => color.toLchString(),
  cmyk: (color: Colord) => color.toCmykString(),
  // The closest CSS colour name; undefined when there is none.
  name: (color: Colord) => color.toName({ closest: true }),
} as const;

export type ColorFormat = keyof typeof colorFormatters;

// Accepts any notation the tool does: hex, rgb(), hsl(), hwb(), lch(),
// device-cmyk() and CSS colour names.
export function convertColor(value: string): Record<ColorFormat, string | undefined> {
  const color = colord(value.trim());
  if (!color.isValid()) {
    throw new Error('Invalid color.');
  }

  return Object.fromEntries(
    Object.entries(colorFormatters).map(([format, formatter]) => [format, formatter(color)]),
  ) as Record<ColorFormat, string | undefined>;
}
