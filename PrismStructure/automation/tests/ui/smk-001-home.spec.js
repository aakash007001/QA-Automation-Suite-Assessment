// @ts-check
/** SMK-001 — Home page loads with product catalog */
const { test, expect } = require('@playwright/test');
const { HomePage } = require('../../ui/pages/HomePage');

test.describe('SMK-001 @smoke @ui', () => {
  test('home page loads with navigation and product catalog', async ({ page }) => {
    const homePage = new HomePage(page);

    await homePage.gotoHome();

    await expect(page).toHaveTitle(/Toolshop/i);
    await expect(homePage.navHome).toBeVisible();
    await expect(homePage.productCards.first()).toBeVisible();
    await expect(homePage.productNames.first()).toBeVisible();
  });
});
