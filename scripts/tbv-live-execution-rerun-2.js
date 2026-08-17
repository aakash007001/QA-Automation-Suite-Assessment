/**
 * Re-run SMK-006 and REG-002 using verified CheckoutPage helpers.
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { CartPage } = require('../automation/ui/pages/CartPage');
const { CheckoutPage } = require('../automation/ui/pages/CheckoutPage');
const { addFirstInStockProductToCart } = require('../automation/ui/helpers/product.helper');

const BASE_URL = 'https://practicesoftwaretesting.com';
const OUTPUT = path.join(__dirname, 'tbv-execution-results-rerun-2.json');

async function reachPaymentWithHelpers(page) {
  await page.goto(BASE_URL);
  await addFirstInStockProductToCart(page);
  const cartPage = new CartPage(page);
  const checkoutPage = new CheckoutPage(page);
  await cartPage.openCart();
  await cartPage.proceedFromCartStep();
  await checkoutPage.selectContinueAsGuestTab();
  await checkoutPage.fillAndSubmitGuestForm();
  await checkoutPage.proceedFromGuestStep();
  await checkoutPage.fillBillingAddress();
  await checkoutPage.proceedFromBillingStep();
  return checkoutPage;
}

async function runSmk006(page) {
  const checkoutPage = await reachPaymentWithHelpers(page);
  const confirm = page.locator('[data-test="finish"]');
  const paymentMethod = page.locator('[data-test="payment-method"]');

  return {
    id: 'SMK-006',
    status: 'executed',
    observations: {
      paymentMethodVisible: await paymentMethod.isVisible(),
      paymentMethodValueBeforeSelection: await paymentMethod.inputValue(),
      confirmVisibleBeforeSelection: await confirm.isVisible(),
      confirmEnabledBeforeSelection: await confirm.isEnabled(),
      confirmDisabledBeforeSelection: await confirm.isDisabled(),
      paymentMethodValueAfterSelection: await (async () => {
        await checkoutPage.selectCashOnDelivery();
        await page.waitForTimeout(500);
        return paymentMethod.inputValue();
      })(),
      confirmVisibleAfterSelection: await confirm.isVisible(),
      confirmEnabledAfterSelection: await confirm.isEnabled(),
      confirmDisabledAfterSelection: await confirm.isDisabled(),
    },
  };
}

async function runReg002(page) {
  const checkoutPage = await reachPaymentWithHelpers(page);
  await checkoutPage.selectCashOnDelivery();
  const confirm = page.locator('[data-test="finish"]');

  const before = {
    confirmEnabledBeforeFirstClick: await confirm.isEnabled(),
  };
  await checkoutPage.clickConfirm();
  await page.waitForTimeout(2000);
  const bodyText = await page.locator('body').innerText();

  return {
    id: 'REG-002',
    status: 'executed',
    observations: {
      ...before,
      paymentWasSuccessfulVisible: bodyText.includes('Payment was successful'),
      confirmVisibleAfterFirstClick: await confirm.isVisible(),
      confirmEnabledAfterFirstClick: await confirm.isEnabled(),
      orderConfirmationVisible: await page.locator('#order-confirmation').isVisible(),
      thanksForYourOrderVisible: bodyText.includes('Thanks for your order'),
    },
  };
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ baseURL: BASE_URL });
  const results = { executedAt: new Date().toISOString(), scenarios: [] };

  for (const runner of [runSmk006, runReg002]) {
    const page = await context.newPage();
    page.getByTestId = (id) => page.locator(`[data-test="${id}"]`);
    try {
      const scenario = await runner(page);
      results.scenarios.push(scenario);
      console.log(`[OK] ${scenario.id}`, JSON.stringify(scenario.observations));
    } catch (error) {
      results.scenarios.push({ id: runner.name, status: 'error', error: error.message });
      console.error('[ERR]', error.message);
    } finally {
      await page.close();
    }
  }

  await browser.close();
  fs.writeFileSync(OUTPUT, JSON.stringify(results, null, 2));
}

main();
