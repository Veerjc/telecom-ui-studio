import { expect, test } from '@playwright/test';

test('renders shell and topology viewer', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('.shell-brand')).toContainText('Telecom UI Studio');
  await expect(page.locator('lib-topology-viewer')).toContainText(
    'Core Router 1'
  );
});
