// @ts-check
/** REG-004 — Guest fields hidden until Continue as Guest */
const { test, expect } = require('@playwright/test');
const { CartPage } = require('../../ui/pages/CartPage');
const { CheckoutPage } = require('../../ui/pages/CheckoutPage');
const { addFirstInStockProductToCart } = require('../../ui/helpers/product.helper');

test.describe('REG-004 @regression @ui', () => {
  test('guest fields are hidden until Continue as Guest tab is selected', async ({ page }) => {
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);

    await addFirstInStockProductToCart(page);
    await cartPage.openCart();
    await cartPage.proceedFromCartStep();

    await expect(checkoutPage.guestEmail).not.toBeVisible();

    await checkoutPage.selectContinueAsGuestTab();

    await expect(checkoutPage.guestEmail).toBeVisible();
    await expect(checkoutPage.guestFirstName).toBeVisible();
    await expect(checkoutPage.guestLastName).toBeVisible();
    await expect(checkoutPage.guestSubmit).toBeVisible();
  });
});
