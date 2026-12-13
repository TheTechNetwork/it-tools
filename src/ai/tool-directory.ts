import { parse as parseYaml } from 'yaml';

// Every registered web tool's category, title, description, keywords and page
// path, read from source text (src/tools/index.ts, each tool's index.ts,
// locales/en.yml and the opt-in *.mcp.ts files). Reading text instead of
// importing the tools keeps this usable at build time in Node, where the tools'
// Vue components and icons cannot be loaded. It feeds /llms.txt and
// /llms-full.txt (see ./llms.ts and the llms plugin in vite.config.ts).

export interface SiteTool {
  category: string;
  // URL path on the site, e.g. "/base64-string-converter"
  path: string;
  title: string;
  description: string;
  keywords: readonly string[];
  // Names of the local MCP server's tools that do the same work, if any.
  localMcpTools: readonly string[];
}

// Keyed by file path; only the folder name (the part before the file name) is used.
type Sources = Record<string, string>;

function folderOf(file: string): string {
  return file.split('/').slice(-2, -1)[0];
}

function quotedStrings(text: string): string[] {
  return Array.from(text.matchAll(/'((?:[^'\\]|\\.)*)'/g), match => match[1]);
}

function lookup(messages: unknown, key: string): string | undefined {
  const value = key.split('.').reduce<unknown>((node, part) => (node && typeof node === 'object' ? (node as Record<string, unknown>)[part] : undefined), messages);
  return typeof value === 'string' ? value : undefined;
}

// src/tools/index.ts: `import { tool as x } from './folder';` and
// `{ name: 'Category', components: [x, y] }`. Returns folder -> category, in
// registry order.
function readRegistry(registrySource: string): Map<string, string> {
  const folderByImport = new Map(Array.from(registrySource.matchAll(/import \{ tool as (\w+) \} from '\.\/([\w-]+)';/g), ([, name, folder]) => [name, folder]));
  const categoryByFolder = new Map<string, string>();

  for (const [, category, list] of registrySource.matchAll(/name: '([^']+)',\s*components: \[([^\]]*)\]/g)) {
    for (const name of list.split(/[\s,]+/).filter(Boolean)) {
      const folder = folderByImport.get(name);
      if (!folder) {
        throw new Error(`Category "${category}" lists "${name}", which is not imported in the tool registry.`);
      }
      categoryByFolder.set(folder, category);
    }
  }
  return categoryByFolder;
}

export function buildDirectory({ registrySource, indexSources, localeEn, mcpSources }: { registrySource: string; indexSources: Sources; localeEn: string; mcpSources: Sources }): SiteTool[] {
  const messages = parseYaml(localeEn);
  const categoryByFolder = readRegistry(registrySource);
  const categoryOrder = [...new Set(categoryByFolder.values())];

  const localToolsByFolder = new Map<string, string[]>();
  for (const [file, source] of Object.entries(mcpSources)) {
    const names = Array.from(source.matchAll(/^\s*name: '([a-z0-9_]+)'/gm), match => match[1]);
    localToolsByFolder.set(folderOf(file), names);
  }

  const tools: SiteTool[] = [];
  for (const [file, source] of Object.entries(indexSources)) {
    const folder = folderOf(file);
    const category = categoryByFolder.get(folder);
    if (!category) {
      // Not registered, so the site has no page for it.
      continue;
    }

    const path = source.match(/^\s*path: '([^']+)'/m)?.[1];
    const titleKey = source.match(/^\s*name: translate\('([^']+)'\)/m)?.[1];
    const descriptionKey = source.match(/^\s*description: translate\('([^']+)'\)/m)?.[1];
    const title = titleKey && lookup(messages, titleKey);
    const description = descriptionKey && lookup(messages, descriptionKey);
    if (!path || !title || !description) {
      throw new Error(`Cannot read the title, description or path of ${file}.`);
    }

    const keywords = quotedStrings(source.match(/^\s*keywords: \[([\s\S]*?)\]/m)?.[1] ?? '');
    tools.push({ category, path, title, description, keywords, localMcpTools: localToolsByFolder.get(folder) ?? [] });
  }

  return tools.sort((a, b) => categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category) || a.title.localeCompare(b.title));
}
