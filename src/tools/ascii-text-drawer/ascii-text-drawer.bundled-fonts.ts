// figlet's fonts as JS modules, for the local MCP server: it makes no network
// requests, so it bundles the fonts instead of fetching them like the page does.
// Imported only where import.meta.env.SSR is true, so the web build never
// includes them.
const FONT_DIRECTORY = '/node_modules/figlet/importable-fonts/';
const fontModules = import.meta.glob<string>('/node_modules/figlet/importable-fonts/*.js', { import: 'default' });

export const bundledFontNames = Object.keys(fontModules).map(path => path.slice(FONT_DIRECTORY.length, -'.js'.length));

export function loadBundledFont(font: string): Promise<string> {
  const load = fontModules[`${FONT_DIRECTORY}${font}.js`];
  if (!load) {
    return Promise.reject(new Error(`Unknown font "${font}".`));
  }
  return load();
}
