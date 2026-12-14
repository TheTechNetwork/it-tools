import { describe, expect, it } from 'vitest';
import { bundledFontNames, loadBundledFont } from './ascii-text-drawer.bundled-fonts';
import { asciiArtFonts } from './ascii-text-drawer.service';

describe('loadBundledFont', () => {
  it('loads a figlet font definition', async () => {
    expect(await loadBundledFont('Standard')).toMatch(/^flf2a/);
  });

  it('has a bundled font for every font the tool offers', () => {
    expect(asciiArtFonts.filter(font => !bundledFontNames.includes(font))).toEqual([]);
  });

  it('bundles only FIGlet and TOIlet font definitions', async () => {
    const fonts = await Promise.all(bundledFontNames.map(loadBundledFont));
    expect(fonts.filter(font => !/^[ft]lf2a/.test(font))).toEqual([]);
  });

  it('rejects an unknown font', async () => {
    await expect(loadBundledFont('Nope')).rejects.toThrow('Unknown font "Nope".');
  });
});
