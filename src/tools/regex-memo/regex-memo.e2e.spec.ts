import { expect, test } from '@playwright/test';

test.describe('Tool - Regex cheatsheet', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/regex-memo');
  });

  test('Has correct title', async ({ page }) => {
    await expect(page).toHaveTitle('Regex cheatsheet - IT Tools');
  });

  test('Renders the cheatsheet content', async ({ page }) => {
    // Static memo tool: assert it mounts and renders its markdown content.
    await expect(page.getByRole('heading', { name: 'Normal characters' })).toBeVisible();
    await expect(page.locator('table').first()).toBeVisible();
  });

  test('Follows the app language', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('locale', 'fr'));
    await page.goto('/regex-memo');
    await expect(page.getByRole('heading', { name: 'Caractères normaux' })).toBeVisible();
    await expect(page.getByRole('cell', { name: '[A-Za-z]', exact: true })).toBeVisible();
  });
});
