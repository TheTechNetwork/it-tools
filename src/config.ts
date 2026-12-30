import { readVisitCounting } from './visits/visits';

export type AppEnv = 'production' | 'development' | 'preview' | 'test';

const appEnvs: readonly AppEnv[] = ['production', 'development', 'preview', 'test'];

type EnvSource = Record<string, unknown>;

function readString(env: EnvSource, key: string, defaultValue: string): string {
  const value = env[key];

  return typeof value === 'string' ? value : defaultValue;
}

// Vite exposes env variables as strings, so a flag arrives as 'true'/'false'
// (or '1'/'0'), never as a boolean; anything unset keeps the default.
function readBoolean(env: EnvSource, key: string, defaultValue: boolean): boolean {
  const value = env[key];

  if (typeof value === 'boolean') {
    return value;
  }

  if (typeof value !== 'string' || value.trim() === '') {
    return defaultValue;
  }

  const normalized = value.trim().toLowerCase();
  if (['true', '1'].includes(normalized)) {
    return true;
  }
  if (['false', '0'].includes(normalized)) {
    return false;
  }

  throw new Error(`Invalid boolean for ${key}: "${value}" (expected true, false, 1 or 0)`);
}

function readAppEnv(env: EnvSource, key: string, defaultValue: AppEnv): AppEnv {
  const value = env[key];

  if (value === undefined || value === '') {
    return defaultValue;
  }

  if (appEnvs.includes(value as AppEnv)) {
    return value as AppEnv;
  }

  throw new Error(`Invalid ${key}: "${String(value)}" (expected one of ${appEnvs.join(', ')})`);
}

export function buildConfig(env: EnvSource) {
  return {
    app: {
      version: readString(env, 'PACKAGE_VERSION', '0.0.0'),
      lastCommitSha: readString(env, 'VITE_VERCEL_GIT_COMMIT_SHA', ''),
      baseUrl: readString(env, 'BASE_URL', '/'),
      env: readAppEnv(env, 'VITE_VERCEL_ENV', 'development'),
    },
    showBanner: readBoolean(env, 'VITE_SHOW_BANNER', false),
    showSponsorBanner: readBoolean(env, 'VITE_SHOW_SPONSOR_BANNER', false),
    visits: readVisitCounting(env),
  };
}

export const config = buildConfig({
  ...import.meta.env,
  // 'import.meta.env.PACKAGE_VERSION' is statically replaced at build time (see 'define' in vite.config.ts)
  PACKAGE_VERSION: import.meta.env.PACKAGE_VERSION,
});
