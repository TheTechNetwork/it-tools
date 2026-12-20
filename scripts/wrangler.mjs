#!/usr/bin/env node
// Runs wrangler at a pinned version. wrangler is not a devDependency (it pulled
// in a vulnerable sharp, see git history), so it runs through `pnpm dlx`; an
// unpinned `pnpm dlx wrangler` would run whatever version is newest on npm,
// with the maintainer's Cloudflare credentials or in CI. Renovate bumps the
// version below (customManagers in renovate.json).
import { spawn } from 'node:child_process';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

// renovate: datasource=npm depName=wrangler
export const WRANGLER_VERSION = '4.175.0';

export const wranglerCommand = ['dlx', `wrangler@${WRANGLER_VERSION}`];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const child = spawn('pnpm', [...wranglerCommand, ...process.argv.slice(2)], { stdio: 'inherit' });
  child.on('exit', (code, signal) => process.exit(signal ? 1 : (code ?? 1)));
}
