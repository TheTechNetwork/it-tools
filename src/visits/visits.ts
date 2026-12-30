import type { Router } from 'vue-router';

// Counts which pages are opened, with Eyeballed. Off unless the build sets both
// VITE_EYEBALLED_KEY and VITE_EYEBALLED_SITE, and only on that site, so a copy
// of this project never reports to anyone.
//
// People paste secrets into these tools, and some tools keep their input in the
// page's address (?regex=, ?recipe=). Eyeballed's own script sends the whole
// address and where people click, so it is not used here. What is sent is built
// from the route table below instead of being read from the page: never pass
// anything a visitor typed, pasted or generated to this module.

const EYEBALLED = 'https://app.eyeballed.dev';

export interface VisitCounting {
  key: string;
  site: string;
}

function read(env: Record<string, unknown>, name: string): string {
  const value = env[name];
  return typeof value === 'string' ? value.trim() : '';
}

function isOrigin(value: string): boolean {
  return /^https?:/.test(value) && URL.canParse(value) && new URL(value).origin === value;
}

// Also called by vite.config.ts, so a mistake fails the build, not the site.
export function readVisitCounting(env: Record<string, unknown>): VisitCounting | null {
  const key = read(env, 'VITE_EYEBALLED_KEY');
  const site = read(env, 'VITE_EYEBALLED_SITE');

  if (key === '' && site === '') {
    return null;
  }
  if (!/^pub_[0-9A-Z]{26}$/.test(key)) {
    throw new Error('Invalid VITE_EYEBALLED_KEY: expected the public key of an Eyeballed project (pub_...)');
  }
  if (!isOrigin(site)) {
    throw new Error('Invalid VITE_EYEBALLED_SITE: expected where this build is served, such as https://tools.example.com, with no path or / at the end');
  }
  return { key, site };
}

// The content security policy in public/_headers allows no such request, which
// is right for every copy. The build adds it where visits are counted.
export function allowVisitCounting(headers: string): string {
  const allowed = headers.replace('connect-src \'self\'', `connect-src 'self' ${EYEBALLED}`);
  if (allowed === headers) {
    throw new Error('No connect-src \'self\' in the headers file to allow visit counting in');
  }
  return allowed;
}

// Only the site a visitor came from: the rest of that address is not ours to send.
function readReferrer(): string | undefined {
  if (!/^https?:/.test(document.referrer)) {
    return undefined;
  }
  const { origin } = new URL(document.referrer);
  return origin === window.location.origin ? undefined : origin;
}

export function countVisits(router: Router, visits: VisitCounting | null, baseUrl: string) {
  if (!visits || window.location.origin !== visits.site) {
    return;
  }

  let referrer = readReferrer();
  let last: string | undefined;

  router.afterEach((to, _from, failure) => {
    // The path as written in the route table, not the one in the address bar.
    const path = to.matched[to.matched.length - 1]?.path;
    if (failure || path === undefined || path.includes(':') || path === last) {
      return;
    }
    last = path;

    const body = JSON.stringify({
      key: visits.key,
      batch_id: crypto.randomUUID(),
      browser: true,
      referrer,
      language: navigator.language,
      events: [{ id: crypto.randomUUID(), type: 'page', url: `${visits.site}${baseUrl.replace(/\/$/, '')}${path}` }],
    });
    referrer = undefined;

    // A string body goes as text/plain, which needs no preflight request.
    fetch(`${EYEBALLED}/collect`, { method: 'POST', body, credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true })
      .catch(() => {}); // Offline or blocked: the visit is not counted.
  });
}
