import yaml from 'yaml';

export function formatYaml({
  rawYaml,
  sortKeys = false,
  indentSize = 2,
  maxAliasCount,
}: {
  rawYaml: string;
  sortKeys?: boolean;
  indentSize?: number;
  maxAliasCount?: number;
}): string {
  return stringifyYaml(parseYamlForFormat(rawYaml, { maxAliasCount }), { sortKeys, indentSize });
}

export function parseYamlForFormat(rawYaml: string, { maxAliasCount }: { maxAliasCount?: number } = {}): unknown {
  return yaml.parse(rawYaml, { maxAliasCount });
}

export function stringifyYaml(parsedYaml: unknown, { sortKeys = false, indentSize = 2 }: { sortKeys?: boolean; indentSize?: number } = {}): string {
  const formattedYAML = yaml.stringify(parsedYaml, {
    sortMapEntries: sortKeys,
    indent: indentSize,
  });

  return formattedYAML;
}
