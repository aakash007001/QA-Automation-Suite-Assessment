const { test, expect } = require('@playwright/test');

const CheckoutPage = require('../../ui/pages/CheckoutPage');
const CartPage = require('../../ui/pages/CartPage');
const { selectInStockProducts } = require('../../ui/helpers/product.helper');

test.describe('SMK-005 - End-to-End Purchase Flow', () => {
  test('SMK-005 - Browse products, add multiple items, update quantity, complete COD checkout and verify invoice', async ({
    page,
  }) => {
    const checkoutPage = new CheckoutPage(page);
    const cartPage = new CartPage(page);

    // Requirement: Browse products and select multiple in-stock products.
    const products = await selectInStockProducts(page, 2);

    expect(products.length).toBe(2);

    // Add first product.
    await page.goto(products[0].href);

    const firstAddToCart = page.getByTestId('add-to-cart');
    await expect(firstAddToCart).toBeEnabled();
    await firstAddToCart.click();

    // Add second product.
    await page.goto(products[1].href);

    const secondAddToCart = page.getByTestId('add-to-cart');
    await expect(secondAddToCart).toBeEnabled();
    await secondAddToCart.click();

    // Open cart.
    await page.getByTestId('nav-cart').click();

    await expect(page).toHaveURL(/\/checkout/);

    // Requirement: Verify both products are present in the cart.
    const cartProducts = page.getByTestId('product-title');

    await expect(cartProducts).toHaveCount(2);

    // Requirement: Update quantity.
    const quantityInput = page.getByTestId('product-quantity').first();

    await expect(quantityInput).toBeVisible();
    await quantityInput.fill('2');
    await quantityInput.press('Tab');

    // Verify quantity update.
    await expect(quantityInput).toHaveValue('2');

    // Continue from cart.
    await page.getByTestId('proceed-1').click();

    // Continue as Guest.
    await checkoutPage.continueAsGuest();

    // Fill guest checkout.
    await checkoutPage.fillGuestDetails();

    // Continue to billing.
    await checkoutPage.proceedToBilling();

    // Fill billing details.
    await checkoutPage.fillBillingDetails();

    // Continue to payment.
    await checkoutPage.proceedToPayment();

    // Select Cash on Delivery.
    await checkoutPage.selectCashOnDelivery();

    // First Confirm.
    await checkoutPage.clickConfirm();

    // Acceptance criterion: first Confirm processes payment but does not
    // generate the final invoice confirmation yet.
    await expect(page.getByText('Payment was successful')).toBeVisible();

    await expect(page.getByTestId('finish')).toBeVisible();
    await expect(page.getByTestId('finish')).toBeEnabled();

    await expect(page.locator('#order-confirmation')).not.toBeVisible();

    // Second Confirm — required by assessment to generate invoice.
    await checkoutPage.clickConfirm();

    // Verify final order confirmation.
    await expect(page.locator('#order-confirmation')).toBeVisible();

    await expect(page.getByText('Thanks for your order')).toBeVisible();

    // Verify invoice identifier is generated.
    const confirmationText = await page
      .locator('#order-confirmation')
      .innerText();

    expect(confirmationText).toMatch(/INV-\d+/);
  });
});