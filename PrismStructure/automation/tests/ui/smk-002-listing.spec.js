// @ts-check
/** SMK-002 — Products listing route with search/sort controls */
const { test, expect } = require('@playwright/test');
const { ProductListingPage } = require('../../ui/pages/ProductListingPage');

test.describe('SMK-002 @smoke @ui', () => {
  test('products listing shows cards, prices, search, and sort controls', async ({ page }) => {
    const listingPage = new ProductListingPage(page);

    await listingPage.gotoProducts();

    await expect(listingPage.productCards.first()).toBeVisible();
    await expect(listingPage.productNames.first()).toBeVisible();
    await expect(listingPage.productPrices.first()).toBeVisible();
    await expect(listingPage.searchInput).toBeVisible();
    await expect(listingPage.sortControl).toBeVisible();
  });
});
