import type { SiteTool } from './tool-directory';

// /llms.txt and /llms-full.txt (https://llmstxt.org): a plain-markdown map of
// the site for AI assistants and crawlers, which mostly do not run the SPA's
// JavaScript and so never see the tool pages' content. Generated at build time
// from the tool directory; see the llms plugin in vite.config.ts.

const SITE_NAME = 'IT Tools';
const SUMMARY = 'Free online tools for developers: encoders, converters, generators, formatters, crypto, network and text utilities.';
const PRIVACY = 'Every tool runs in the visitor\'s browser. Input is never sent to a server, and the site has no tracking or ads.';
const AGENTS = [
  'AI agents can use the tools without sending data anywhere:',
  '- In the browser: where the browser supports WebMCP, a visitor can turn on "Let AI agents in this browser use these tools" on the About page. It is off by default. The page then offers its tools to the browser\'s agent, and they run in that tab.',
  '- On your own machine: a local MCP server (stdio) runs a subset of the tools. Build it from the source repository; it is not installed or enabled by default.',
].join('\n');

// `siteUrl` is prepended to every path; empty keeps the links relative, which is
// right for any host the site is deployed to.
function link(siteUrl: string, path: string): string {
  return `${siteUrl.replace(/\/+$/, '')}${path}`;
}

function oneLine(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

function byCategory(tools: readonly SiteTool[]): Map<string, SiteTool[]> {
  const groups = new Map<string, SiteTool[]>();
  for (const tool of tools) {
    groups.set(tool.category, [...(groups.get(tool.category) ?? []), tool]);
  }
  return groups;
}

export function renderLlmsTxt(tools: readonly SiteTool[], { siteUrl = '' }: { siteUrl?: string } = {}): string {
  const sections = [...byCategory(tools)].map(([category, items]) => [
    `## ${category}`,
    '',
    ...items.map(tool => `- [${tool.title}](${link(siteUrl, tool.path)}): ${oneLine(tool.description)}`),
  ].join('\n'));

  return [
    `# ${SITE_NAME}`,
    '',
    `> ${SUMMARY} ${PRIVACY}`,
    '',
    AGENTS,
    '',
    ...sections.flatMap(section => [section, '']),
    '## Optional',
    '',
    `- [Full tool list](${link(siteUrl, '/llms-full.txt')}): every tool with its keywords and local MCP tool names`,
    `- [About](${link(siteUrl, '/about')}): about the site, and the setting that lets AI agents in this browser use the tools`,
    '',
  ].join('\n');
}

export function renderLlmsFullTxt(tools: readonly SiteTool[], { siteUrl = '' }: { siteUrl?: string } = {}): string {
  const sections = [...byCategory(tools)].map(([category, items]) => [
    `## ${category}`,
    '',
    ...items.flatMap(tool => [
      `### ${tool.title}`,
      '',
      `URL: ${link(siteUrl, tool.path)}`,
      '',
      oneLine(tool.description),
      ...(tool.keywords.length > 0 ? ['', `Keywords: ${tool.keywords.join(', ')}`] : []),
      ...(tool.localMcpTools.length > 0 ? ['', `Local MCP server tools: ${tool.localMcpTools.join(', ')}`] : []),
      '',
    ]),
  ].join('\n'));

  return [
    `# ${SITE_NAME}: all tools`,
    '',
    `> ${SUMMARY} ${PRIVACY}`,
    '',
    AGENTS,
    '',
    `${tools.length} tools.`,
    '',
    ...sections,
  ].join('\n').replace(/\n+$/, '\n');
}
