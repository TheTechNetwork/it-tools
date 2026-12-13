import { parse as parseYaml } from 'yaml';

// The site's tool directory for the remote MCP endpoint: every web tool's title,
// description, keywords and page URL, read from the tools' own source text at
// build time (see ./directory.data.ts). The remote endpoint only points people
// to these pages, where the tool runs in their browser. It never runs a tool,
// so no user data is sent to it, and no tool code is in its bundle.

export interface SiteTool {
  // URL path on the site, e.g. "/base64-string-converter"
  path: string;
  title: string;
  description: string;
  keywords: readonly string[];
  // Names of the local MCP server's tools that do the same work, if any.
  localMcpTools: readonly string[];
}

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

// `indexSources`: src/tools/<folder>/index.ts as text; `localeEn`: locales/en.yml
// as text; `mcpSources`: src/tools/<folder>/<folder>.mcp.ts as text.
export function buildDirectory({ indexSources, localeEn, mcpSources }: { indexSources: Sources; localeEn: string; mcpSources: Sources }): SiteTool[] {
  const messages = parseYaml(localeEn);

  const localToolsByFolder = new Map<string, string[]>();
  for (const [file, source] of Object.entries(mcpSources)) {
    const names = Array.from(source.matchAll(/^\s*name: '([a-z0-9_]+)'/gm), match => match[1]);
    localToolsByFolder.set(folderOf(file), names);
  }

  const tools: SiteTool[] = [];
  for (const [file, source] of Object.entries(indexSources)) {
    const path = source.match(/^\s*path: '([^']+)'/m)?.[1];
    const titleKey = source.match(/^\s*name: translate\('([^']+)'\)/m)?.[1];
    const descriptionKey = source.match(/^\s*description: translate\('([^']+)'\)/m)?.[1];
    const title = titleKey && lookup(messages, titleKey);
    const description = descriptionKey && lookup(messages, descriptionKey);
    if (!path || !title || !description) {
      throw new Error(`Cannot read the title, description or path of ${file}.`);
    }

    const keywords = quotedStrings(source.match(/^\s*keywords: \[([\s\S]*?)\]/m)?.[1] ?? '');
    tools.push({ path, title, description, keywords, localMcpTools: localToolsByFolder.get(folderOf(file)) ?? [] });
  }

  return tools.sort((a, b) => a.title.localeCompare(b.title));
}

export function findTools(tools: readonly SiteTool[], query: string, limit: number): SiteTool[] {
  const terms = query.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

  return tools
    .map((tool) => {
      const title = tool.title.toLowerCase();
      const haystack = [title, tool.path, tool.description, ...tool.keywords, ...tool.localMcpTools].join(' ').toLowerCase();
      const score = terms.reduce((total, term) => total + (title.includes(term) ? 3 : haystack.includes(term) ? 1 : 0), 0);
      return { tool, score };
    })
    .filter(({ score }) => terms.length === 0 || score > 0)
    .sort((a, b) => b.score - a.score || a.tool.title.localeCompare(b.tool.title))
    .slice(0, limit)
    .map(({ tool }) => tool);
}
