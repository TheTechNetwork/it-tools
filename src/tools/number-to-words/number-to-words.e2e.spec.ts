import { expect, test } from '@playwright/test';

test.describe('Tool - Number to words', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/number-to-words');
  });

  test('Has correct title', async ({ page }) => {
    await expect(page).toHaveTitle('Number to words - IT Tools');
  });

  test('Spells out the default number', async ({ page }) => {
    await expect(page.getByLabel('In words')).toHaveValue('one thousand two hundred thirty-four');
  });

  test('Handles decimals', async ({ page }) => {
    await page.getByLabel('Number').fill('3.14');

    await expect(page.getByLabel('In words')).toHaveValue('three point one four');
  });
});

test.describe('Tool - Number to words, in the selected language', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('locale', 'fr'));
    await page.goto('/number-to-words');
  });

  test('Spells out the number in French', async ({ page }) => {
    await expect(page.getByLabel('En lettres')).toHaveValue('mille deux cent trente-quatre');

    await page.getByLabel('Nombre', { exact: true }).fill('-71.5');

    await expect(page.getByLabel('En lettres')).toHaveValue('moins soixante et onze virgule cinq');
  });

  test('Shows errors in French', async ({ page }) => {
    await page.getByLabel('Nombre', { exact: true }).fill('abc');

    await expect(page.getByText('Saisissez un nombre valide.')).toBeVisible();
  });
});
