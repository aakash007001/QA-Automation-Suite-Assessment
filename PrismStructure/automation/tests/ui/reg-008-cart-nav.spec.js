// @ts-check
/** REG-008 — Cart navigation visibility before/after adding an item */
const { test, expect } = require('@playwright/test');
const { HomePage } = require('../../ui/pages/HomePage');
const { ProductListingPage } = require('../../ui/pages/ProductListingPage');
const { openFirstInStockProduct } = require('../../ui/helpers/product.helper');
const { ProductDetailPage } = require('../../ui/pages/ProductDetailPage');

test.describe('REG-008 @regression @ui', () => {
  test('cart navigation appears only after adding a product', async ({ page }) => {
    const homePage = new HomePage(page);
    const listingPage = new ProductListingPage(page);
    const detailPage = new ProductDetailPage(page);

    await homePage.gotoHome();
    await expect(homePage.navCart).toHaveCount(0);

    await listingPage.gotoProducts();
    await openFirstInStockProduct(page);
    await detailPage.addToCart();

    await expect(listingPage.navCart).toBeVisible();
  });
});
