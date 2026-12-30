import type { VisitCounting } from './visits';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createMemoryHistory, createRouter } from 'vue-router';
import { allowVisitCounting, countVisits, readVisitCounting } from './visits';

const KEY = 'pub_01MB25J1Z7KC96VNYKC7RTX0GG';
const SITE = 'https://tools.example';
const SECRET = 'hunter2-s3cret';

describe('readVisitCounting', () => {
  it('is off unless both variables are set', () => {
    expect(readVisitCounting({})).toBeNull();
    expect(readVisitCounting({ VITE_EYEBALLED_KEY: '', VITE_EYEBALLED_SITE: '  ' })).toBeNull();
  });

  it('reads the key and the site', () => {
    expect(readVisitCounting({ VITE_EYEBALLED_KEY: ` ${KEY} `, VITE_EYEBALLED_SITE: SITE })).toEqual({ key: KEY, site: SITE });
  });

  it('refuses one without the other', () => {
    expect(() => readVisitCounting({ VITE_EYEBALLED_KEY: KEY })).toThrow('VITE_EYEBALLED_SITE');
    expect(() => readVisitCounting({ VITE_EYEBALLED_SITE: SITE })).toThrow('VITE_EYEBALLED_KEY');
  });

  it.each(['secret_01MB25J1Z7KC96VNYKC7RTX0GG', 'pub_short', `${KEY}"`])('refuses %s as the key', (key) => {
    expect(() => readVisitCounting({ VITE_EYEBALLED_KEY: key, VITE_EYEBALLED_SITE: SITE })).toThrow('VITE_EYEBALLED_KEY');
  });

  it.each(['tools.example', `${SITE}/`, `${SITE}/path`, 'ftp://tools.example'])('refuses %s as the site', (site) => {
    expect(() => readVisitCounting({ VITE_EYEBALLED_KEY: KEY, VITE_EYEBALLED_SITE: site })).toThrow('VITE_EYEBALLED_SITE');
  });
});

describe('allowVisitCounting', () => {
  const headers = readFileSync('public/_headers', 'utf8');

  it('adds only the counting address, and only to connect-src', () => {
    expect(allowVisitCounting(headers).replace(' https://app.eyeballed.dev', '')).toBe(headers);
    expect(allowVisitCounting(headers)).toContain('connect-src \'self\' https://app.eyeballed.dev ');
  });

  it('fails when the policy has no connect-src to extend', () => {
    expect(() => allowVisitCounting('/*\n  X-Frame-Options: DENY')).toThrow('connect-src');
  });
});

describe('countVisits', () => {
  const fetchMock = vi.fn((_url: string, _init: RequestInit) => Promise.resolve(new Response()));
  const sent = () => fetchMock.mock.calls.map(([, init]) => JSON.parse(init.body as string));
  const counted = () => sent().map(body => body.events[0].url);

  function start({ visits = { key: KEY, site: window.location.origin }, baseUrl = '/' }: { visits?: VisitCounting | null; baseUrl?: string } = {}) {
    const component = { template: '<div />' };
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/', name: 'home', component },
        { path: '/regex-tester', component },
        { path: '/token-generator', component },
        { path: '/old-token', redirect: '/token-generator' },
        { path: '/item/:id', component },
        { path: '/:pathMatch(.*)*', name: 'NotFound', component },
      ],
    });
    countVisits(router, visits, baseUrl);
    return router;
  }

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    fetchMock.mockClear();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('sends the page and nothing else', async () => {
    await start().push('/regex-tester');

    expect(fetchMock.mock.calls[0][0]).toBe('https://app.eyeballed.dev/collect');
    expect(fetchMock.mock.calls[0][1]).toMatchObject({ method: 'POST', credentials: 'omit', referrerPolicy: 'no-referrer' });
    expect(sent()).toEqual([{
      key: KEY,
      batch_id: expect.stringMatching(/^[\w-]{16,40}$/),
      browser: true,
      language: navigator.language,
      events: [{ id: expect.stringMatching(/^[\w-]{16,40}$/), type: 'page', url: `${window.location.origin}/regex-tester` }],
    }]);
  });

  it('never sends the query, the hash or an address it does not know', async () => {
    const router = start();
    await router.push(`/regex-tester?regex=${SECRET}#${SECRET}`);
    await router.push(`/old-token?text=${SECRET}`);
    await router.push(`/${SECRET}`);
    await router.push(`/item/${SECRET}`);

    expect(counted()).toEqual(['/regex-tester', '/token-generator'].map(path => window.location.origin + path));
    expect(JSON.stringify(fetchMock.mock.calls)).not.toContain(SECRET);
  });

  it('counts a page once while only its query changes', async () => {
    const router = start();
    await router.push('/regex-tester');
    await router.replace('/regex-tester?regex=a');
    await router.replace('/regex-tester?regex=ab');
    await router.push('/');
    await router.push('/regex-tester');

    expect(counted()).toEqual(['/regex-tester', '/', '/regex-tester'].map(path => window.location.origin + path));
  });

  it('does not count a page that was not opened', async () => {
    const router = start();
    router.beforeEach(() => false);
    await router.push('/regex-tester');

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('sends only the site a visitor came from, once, and never this one', async () => {
    const referrer = vi.spyOn(document, 'referrer', 'get').mockReturnValue(`https://search.example/find?q=${SECRET}`);
    const router = start();
    await router.push('/regex-tester');
    await router.push('/');
    expect(sent().map(body => body.referrer)).toEqual(['https://search.example', undefined]);

    fetchMock.mockClear();
    for (const own of [`${window.location.origin}/?x=${SECRET}`, 'android-app://com.example', '']) {
      referrer.mockReturnValue(own);
      await start().push('/regex-tester');
    }
    expect(sent().map(body => body.referrer)).toEqual([undefined, undefined, undefined]);
  });

  it('keeps the folder the site is served from', async () => {
    await start({ baseUrl: '/tools/' }).push('/regex-tester');

    expect(counted()).toEqual([`${window.location.origin}/tools/regex-tester`]);
  });

  it('sends nothing when it is off, or on another site than the one it was built for', async () => {
    await start({ visits: null }).push('/regex-tester');
    await start({ visits: { key: KEY, site: SITE } }).push('/regex-tester');

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('leaves the site working when a visit cannot be sent', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('blocked'));
    const router = start();
    await router.push('/regex-tester');

    expect(router.currentRoute.value.path).toBe('/regex-tester');
  });
});
