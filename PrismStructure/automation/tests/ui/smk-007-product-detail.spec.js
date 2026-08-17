// @ts-check
/** SMK-007 — Product detail core information */
const { test, expect } = require('@playwright/test');
const { ProductListingPage } = require('../../ui/pages/ProductListingPage');
const { ProductDetailPage } = require('../../ui/pages/ProductDetailPage');

test.describe('SMK-007 @smoke @ui', () => {
  test('product detail page shows description and quantity controls', async ({ page }) => {
    const listingPage = new ProductListingPage(page);
    const detailPage = new ProductDetailPage(page);

    await listingPage.gotoProducts();
    await listingPage.productCards.first().click();

    await expect(page).toHaveURL(/\/product\/.+/);
    await expect(detailPage.productDescription).toBeVisible();
    await expect(detailPage.quantityInput).toBeVisible();
    await expect(detailPage.decreaseQuantity).toBeVisible();
    await expect(detailPage.increaseQuantity).toBeVisible();
  });
});
