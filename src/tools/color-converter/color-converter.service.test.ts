import { describe, expect, it } from 'vitest';
import { convertColor } from './color-converter.service';

describe('color-converter service', () => {
  describe('convertColor', () => {
    it('converts a color to every notation', () => {
      expect(convertColor('#1ea54c')).toEqual({
        hex: '#1ea54c',
        rgb: 'rgb(30, 165, 76)',
        hsl: 'hsl(140, 69%, 38%)',
        hwb: 'hwb(140 12% 35%)',
        lch: 'lch(59.62% 61.82 145.05)',
        cmyk: 'device-cmyk(82% 0% 54% 35%)',
        name: 'seagreen',
      });
    });

    it.each([
      ['rebeccapurple', '#663399'],
      ['  RGB(255, 0, 0)  ', '#ff0000'],
      ['hsl(120, 100%, 50%)', '#00ff00'],
      ['hwb(240 0% 0%)', '#0000ff'],
      ['device-cmyk(0% 0% 0% 100%)', '#000000'],
      ['lch(100% 0 0)', '#ffffff'],
      ['#f00', '#ff0000'],
    ])('reads %s', (value, hex) => {
      expect(convertColor(value).hex).toBe(hex);
    });

    it('keeps the alpha channel', () => {
      expect(convertColor('rgb(255 0 0 / 50%)')).toMatchObject({ hex: '#ff000080', rgb: 'rgba(255, 0, 0, 0.5)' });
    });

    it('throws on an invalid color', () => {
      expect(() => convertColor('nope')).toThrow('Invalid color.');
      expect(() => convertColor('')).toThrow('Invalid color.');
    });
  });
});
