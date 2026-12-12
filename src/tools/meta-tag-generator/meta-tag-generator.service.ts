import type { MetadataConfig } from './oggen';
import { generateMeta } from './oggen';

export function generateMetaTags(metadata: Record<string, unknown>): string {
  const entries = Object.entries(metadata);

  const twitterMeta = Object.fromEntries(
    entries.filter(([key]) => key.startsWith('twitter:')).map(([key, value]) => [key.replace(/^twitter:/, ''), value]),
  );

  const otherMeta = Object.fromEntries(entries.filter(([key]) => !key.startsWith('twitter:')));

  return generateMeta({ ...otherMeta, twitter: twitterMeta } as MetadataConfig, { generateTwitterCompatibleMeta: true });
}
