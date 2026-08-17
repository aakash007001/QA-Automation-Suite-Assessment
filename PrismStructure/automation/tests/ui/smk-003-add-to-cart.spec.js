// @ts-check
/** SMK-003 — Add an in-stock product to cart */
const { test, expect } = require('@playwright/test');
const { ProductListingPage } = require('../../ui/pages/ProductListingPage');
const { ProductDetailPage } = require('../../ui/pages/ProductDetailPage');
const { openFirstInStockProduct } = require('../../ui/helpers/product.helper');
const { messages } = require('../../ui/ui-test-data');

test.describe('SMK-003 @smoke @ui', () => {
  test('add in-stock product to cart shows success alert and cart badge', async ({ page }) => {
    const listingPage = new ProductListingPage(page);
    const detailPage = new ProductDetailPage(page);

    await listingPage.gotoProducts();
    await openFirstInStockProduct(page);

    await expect(detailPage.productName).toBeVisible();
    await expect(detailPage.addToCartButton).toBeEnabled();
    await detailPage.addToCart();

    await expect(page.getByRole('alert', { name: messages.addToCartSuccess })).toBeVisible();
    await expect(listingPage.navCart).toBeVisible();
  });
});
