import type { Page } from '@playwright/test';
import { existsSync, readFileSync } from 'node:fs';
import process from 'node:process';
import { expect, test } from '@playwright/test';

// The built policy, which `vite preview` does not send, is put on the page, so
// a request it forbids fails here as it would on the deployed site.
const headersFile = ['dist/_headers', 'public/_headers'].find(file => existsSync(file))!;
const CSP = readFileSync(headersFile, 'utf8').match(/Content-Security-Policy:\s*(.+)/)![1].trim();
const isOn = Boolean(process.env.VITE_EYEBALLED_KEY);
const MARKER = 'hunter2-s3cret';

// Everything that leaves the site: address, headers and body.
async function recordOutside(page: Page) {
  const outside: { url: string; body: string; all: string }[] = [];
  await page.context().route('**/*', async (route) => {
    const request = route.request();
    if (request.resourceType() === 'document') {
      const response = await route.fetch();
      return route.fulfill({ response, headers: { ...response.headers(), 'content-security-policy': CSP } });
    }
    if (new URL(request.url()).hostname === 'localhost' || !request.url().startsWith('http')) {
      return route.fallback();
    }
    const body = request.postData() ?? '';
    outside.push({ url: request.url(), body, all: [request.url(), JSON.stringify(request.headers()), body].join('\n') });
    return route.fulfill({ status: 202, json: { accepted: true }, headers: { 'access-control-allow-origin': '*' } });
  });
  return outside;
}

async function useTheTools(page: Page) {
  await page.goto(`/regex-tester?regex=${MARKER}#${MARKER}`);
  const fields = page.locator('textarea:visible, input[type="text"]:visible');
  await expect(fields.first()).toBeVisible();
  for (const field of await fields.all()) {
    await field.fill(`${MARKER} typed`);
  }
  // The tool now keeps what was typed in the address.
  await expect(page).toHaveURL(/typed/);

  await page.goto('/base64-string-converter');
  const input = page.locator('textarea:visible').first();
  await input.fill(MARKER);
  await input.press('ControlOrMeta+a');
  await input.press('ControlOrMeta+c');
  await input.press('ControlOrMeta+v');
  await page.goto(`/hash-text?text=${MARKER}`);
  // A page counts once its tool has loaded, so wait for it before leaving.
  await expect(page.locator('textarea:visible').first()).toBeVisible();
  await page.goto(`/${MARKER}`);
  await page.goto('/about');
  await expect(page.getByTestId('ai-agents')).toBeVisible();
}

test.describe('Visit counts', () => {
  test('a build without the variables sends nothing and says nothing', async ({ page }) => {
    test.skip(isOn, 'This build counts visits');
    const outside = await recordOutside(page);
    await useTheTools(page);

    expect(outside).toEqual([]);
    await expect(page.getByTestId('visit-counts')).toHaveCount(0);
  });

  // Run with the variables set, for the build and for this:
  // VITE_EYEBALLED_KEY=pub_... VITE_EYEBALLED_SITE=http://localhost:5050
  test('a build with them sends the opened pages, never what was put in them', async ({ page }) => {
    test.skip(!isOn, 'This build does not count visits');
    const outside = await recordOutside(page);
    await useTheTools(page);
    await expect(page.getByTestId('visit-counts')).toBeVisible();

    await expect.poll(() => outside.map(({ body }) => new URL(JSON.parse(body).events[0].url).pathname))
      .toEqual(['/regex-tester', '/base64-string-converter', '/hash-text', '/about']);
    expect(new Set(outside.map(({ url }) => url))).toEqual(new Set(['https://app.eyeballed.dev/collect']));
    expect(outside.map(({ all }) => all).join('\n')).not.toContain('hunter2');
  });
});
