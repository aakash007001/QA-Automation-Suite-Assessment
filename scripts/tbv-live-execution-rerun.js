/**
 * Re-run failed TBV scenarios: REG-005, SMK-006, REG-002
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE_URL = process.env.TOOLSHOP_UI_BASE_URL || 'https://practicesoftwaretesting.com';
const OUTPUT = path.join(__dirname, 'tbv-execution-results-rerun.json');

const guest = {
  email: 'guest.test@example.com',
  firstName: 'Test',
  lastName: 'Guest',
};

const billing = {
  postalCode: '62704',
  houseNumber: '123',
  street: '123 Main Street',
  city: 'Springfield',
  state: 'Illinois',
};

async function waitForCatalog(page) {
  await page.locator('a.card[data-test^="product-"]').first().waitFor({ state: 'visible', timeout: 15000 });
}

async function addInStockToCart(page) {
  await page.goto(`${BASE_URL}/#/products`);
  await waitForCatalog(page);
  const cards = page.locator('a.card[data-test^="product-"]').filter({ hasNotText: 'Out of stock' });
  const href = await cards.first().getAttribute('href');
  await page.goto(`${BASE_URL}${href}`);
  await page.locator('[data-test="add-to-cart"]').click();
  await page.locator('[data-test="nav-cart"]').waitFor({ state: 'visible' });
}

async function reachSignInStep(page) {
  await addInStockToCart(page);
  await page.locator('[data-test="nav-cart"]').click();
  await page.locator('[data-test="proceed-1"]').click();
  await page.getByRole('tab', { name: /^Sign in$/i }).waitFor({ state: 'visible' });
}

async function reachBillingStep(page) {
  await reachSignInStep(page);
  await page.getByRole('tab', { name: /^Continue as Guest$/i }).click();
  await page.locator('[data-test="guest-email"]').fill(guest.email);
  await page.locator('[data-test="guest-first-name"]').fill(guest.firstName);
  await page.locator('[data-test="guest-last-name"]').fill(guest.lastName);
  await page.locator('[data-test="guest-submit"]').click();
  await page.getByText('Continuing as guest:').waitFor({ state: 'visible' });
  await page.locator('[data-test="proceed-2-guest"]').click();
  await page.locator('[data-test="country"]').waitFor({ state: 'visible' });
}

async function selectUsCountry(page) {
  const country = page.locator('[data-test="country"]');
  const options = await country.locator('option').evaluateAll((nodes) =>
    nodes.map((n) => ({ value: n.value, text: (n.textContent || '').trim() }))
  );
  const exactUs = options.find((o) => o.text === 'United States' || o.text === 'United States (the)');
  if (exactUs?.value) {
    await country.selectOption(exactUs.value);
    return exactUs.text;
  }
  const fallback = options.find((o) => /^United States$/i.test(o.text) && o.value);
  if (fallback?.value) {
    await country.selectOption(fallback.value);
    return fallback.text;
  }
  return null;
}

async function fillBilling(page) {
  const countryLabel = await selectUsCountry(page);
  await page.locator('[data-test="postal_code"]').fill(billing.postalCode);
  await page.locator('[data-test="house_number"]').fill(billing.houseNumber);
  await page.waitForTimeout(2000);
  if (!(await page.locator('[data-test="street"]').inputValue())) {
    await page.locator('[data-test="street"]').fill(billing.street);
  }
  if (!(await page.locator('[data-test="city"]').inputValue())) {
    await page.locator('[data-test="city"]').fill(billing.city);
  }
  if (!(await page.locator('[data-test="state"]').inputValue())) {
    await page.locator('[data-test="state"]').fill(billing.state);
  }
  return countryLabel;
}

async function waitForProceed3Enabled(page, timeoutMs = 15000) {
  const proceed3 = page.locator('[data-test="proceed-3"]');
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (await proceed3.isEnabled()) return true;
    await page.waitForTimeout(250);
  }
  return false;
}

async function reachPaymentStep(page) {
  await reachBillingStep(page);
  await fillBilling(page);
  const enabled = await waitForProceed3Enabled(page);
  if (!enabled) {
    throw new Error('proceed-3 remained disabled after billing fill');
  }
  await page.locator('[data-test="proceed-3"]').click();
  await page.locator('[data-test="payment-method"]').waitFor({ state: 'visible' });
}

async function runReg005(page) {
  const result = { id: 'REG-005', status: 'executed', observations: {} };
  await reachBillingStep(page);

  const fields = ['country', 'postal_code', 'house_number', 'street', 'city', 'state'];
  const fieldValues = {};
  for (const field of fields) {
    const loc = page.locator(`[data-test="${field}"]`);
    if ((await loc.count()) === 0) {
      fieldValues[field] = null;
      continue;
    }
    const tag = await loc.evaluate((el) => el.tagName.toLowerCase());
    fieldValues[field] =
      tag === 'select' ? await loc.inputValue() : await loc.inputValue().catch(() => '');
  }
  result.observations.fieldValuesWithEmptyBilling = fieldValues;

  const proceed3 = page.locator('[data-test="proceed-3"]');
  result.observations.proceed3Visible = await proceed3.isVisible();
  result.observations.proceed3EnabledWithEmptyBilling = await proceed3.isEnabled();
  result.observations.paymentMethodVisibleBeforeAttempt = await page
    .locator('[data-test="payment-method"]')
    .isVisible()
    .catch(() => false);

  if (await proceed3.isEnabled()) {
    await proceed3.click();
    await page.waitForTimeout(2000);
    result.observations.clickedProceed3BecauseEnabled = true;
  } else {
    result.observations.clickedProceed3BecauseEnabled = false;
  }

  result.observations.paymentMethodVisibleAfterAttempt = await page
    .locator('[data-test="payment-method"]')
    .isVisible()
    .catch(() => false);
  result.observations.billingCountryStillVisible = await page.locator('[data-test="country"]').isVisible();

  const bodyText = await page.locator('body').innerText();
  result.observations.pageContainsPaymentHeading = /\bPayment\b/.test(bodyText);
  result.observations.pageContainsBillingHeading = /Billing Address/i.test(bodyText);

  const validationTexts = [];
  for (const sel of ['.invalid-feedback', '.text-danger', '[role="alert"]', '.alert-danger']) {
    const texts = await page.locator(sel).allTextContents().catch(() => []);
    texts.forEach((t) => {
      const trimmed = t.trim();
      if (trimmed && !trimmed.includes('Product added to shopping cart')) validationTexts.push(trimmed);
    });
  }
  result.observations.validationLikeTexts = [...new Set(validationTexts)];

  return result;
}

async function runSmk006(page) {
  const result = { id: 'SMK-006', status: 'executed', observations: {} };
  await reachPaymentStep(page);

  const paymentMethod = page.locator('[data-test="payment-method"]');
  const confirm = page.locator('[data-test="finish"]');

  result.observations.paymentMethodVisible = await paymentMethod.isVisible();
  result.observations.paymentMethodValueBeforeSelection = await paymentMethod.inputValue();
  result.observations.confirmVisibleBeforeSelection = await confirm.isVisible();
  result.observations.confirmEnabledBeforeSelection = await confirm.isEnabled();
  result.observations.confirmDisabledBeforeSelection = await confirm.isDisabled();

  await paymentMethod.selectOption('cash-on-delivery');
  await page.waitForTimeout(500);

  result.observations.paymentMethodValueAfterSelection = await paymentMethod.inputValue();
  result.observations.confirmVisibleAfterSelection = await confirm.isVisible();
  result.observations.confirmEnabledAfterSelection = await confirm.isEnabled();
  result.observations.confirmDisabledAfterSelection = await confirm.isDisabled();

  return result;
}

async function runReg002(page) {
  const result = { id: 'REG-002', status: 'executed', observations: {} };
  await reachPaymentStep(page);
  await page.locator('[data-test="payment-method"]').selectOption('cash-on-delivery');

  const confirm = page.locator('[data-test="finish"]');
  result.observations.confirmEnabledBeforeFirstClick = await confirm.isEnabled();

  await confirm.click();
  await page.waitForTimeout(2000);

  const bodyText = await page.locator('body').innerText();
  result.observations.paymentWasSuccessfulVisible = bodyText.includes('Payment was successful');
  result.observations.confirmVisibleAfterFirstClick = await confirm.isVisible();
  result.observations.confirmEnabledAfterFirstClick = await confirm.isEnabled();
  result.observations.orderConfirmationVisible = await page.locator('#order-confirmation').isVisible();
  result.observations.thanksForYourOrderVisible = bodyText.includes('Thanks for your order');

  return result;
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const results = { executedAt: new Date().toISOString(), scenarios: [] };

  for (const runner of [runReg005, runSmk006, runReg002]) {
    const page = await context.newPage();
    try {
      const scenario = await runner(page);
      results.scenarios.push(scenario);
      console.log(`[OK] ${scenario.id}`);
    } catch (error) {
      results.scenarios.push({ id: runner.name, status: 'error', error: error.message });
      console.error(`[ERR]`, error.message);
    } finally {
      await page.close();
    }
  }

  await browser.close();
  fs.writeFileSync(OUTPUT, JSON.stringify(results, null, 2));
}

main();
