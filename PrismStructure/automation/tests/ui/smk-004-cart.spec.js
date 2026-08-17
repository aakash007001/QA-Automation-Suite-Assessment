// @ts-check
/** SMK-004 — Cart shows line item and total */
const { test, expect } = require('@playwright/test');
const { CartPage } = require('../../ui/pages/CartPage');
const { addFirstInStockProductToCart } = require('../../ui/helpers/product.helper');

test.describe('SMK-004 @smoke @ui', () => {
  test('cart displays line item, quantity, prices, and proceed control', async ({ page }) => {
    const cartPage = new CartPage(page);

    await addFirstInStockProductToCart(page);
    await cartPage.openCart();

    await expect(page).toHaveURL(/\/checkout/);
    await expect(page.getByText(/^Cart$/i)).toBeVisible();
    await expect(cartPage.productTitle).toBeVisible();
    await expect(cartPage.productQuantity).toBeVisible();
    await expect(cartPage.linePrice).toBeVisible();
    await expect(cartPage.cartTotal).toBeVisible();
    await expect(cartPage.proceedToCheckout).toBeEnabled();
  });
});
