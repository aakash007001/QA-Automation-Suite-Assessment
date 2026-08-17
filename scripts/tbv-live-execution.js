/**
 * One-off live TBV execution against https://practicesoftwaretesting.com
 * Output: scripts/tbv-execution-results.json
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE_URL = process.env.TOOLSHOP_UI_BASE_URL || 'https://practicesoftwaretesting.com';
const OUTPUT = path.join(__dirname, 'tbv-execution-results.json');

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

async function collectInStockHrefs(page) {
  const cards = page.locator('a.card[data-test^="product-"]').filter({ hasNotText: 'Out of stock' });
  const count = await cards.count();
  const hrefs = [];
  for (let i = 0; i < count; i += 1) {
    const href = await cards.nth(i).getAttribute('href');
    if (href) hrefs.push(href);
  }
  return hrefs;
}

async function openFirstInStockDetail(page) {
  await page.goto(`${BASE_URL}/#/products`);
  await waitForCatalog(page);
  const hrefs = await collectInStockHrefs(page);
  for (const href of hrefs) {
    await page.goto(`${BASE_URL}${href}`);
    const btn = page.locator('[data-test="add-to-cart"]');
    await btn.waitFor({ state: 'visible' });
    if (await btn.isEnabled()) {
      const name = (await page.locator('[data-test="product-name"]').innerText()).trim();
      return { name, href };
    }
  }
  throw new Error('No in-stock product found');
}

async function addInStockToCart(page) {
  const product = await openFirstInStockDetail(page);
  await page.locator('[data-test="add-to-cart"]').click();
  await page.locator('[data-test="nav-cart"]').waitFor({ state: 'visible', timeout: 10000 });
  return product;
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
  const us = options.find(
    (o) =>
      o.text === 'United States' ||
      o.text === 'United States (the)' ||
      o.text === 'United States of America'
  );
  if (us?.value) await country.selectOption(us.value);
}

async function fillBilling(page) {
  await selectUsCountry(page);
  await page.locator('[data-test="postal_code"]').fill(billing.postalCode);
  await page.locator('[data-test="house_number"]').fill(billing.houseNumber);
  if (!(await page.locator('[data-test="street"]').inputValue())) {
    await page.locator('[data-test="street"]').fill(billing.street);
  }
  if (!(await page.locator('[data-test="city"]').inputValue())) {
    await page.locator('[data-test="city"]').fill(billing.city);
  }
  if (!(await page.locator('[data-test="state"]').inputValue())) {
    await page.locator('[data-test="state"]').fill(billing.state);
  }
}

async function reachPaymentStep(page) {
  await reachBillingStep(page);
  await fillBilling(page);
  await page.locator('[data-test="proceed-3"]').click();
  await page.locator('[data-test="payment-method"]').waitFor({ state: 'visible' });
}

function visibleTextSnippets(pageText, patterns) {
  return patterns.filter((p) => pageText.includes(p));
}

async function getProductNames(page) {
  return page.locator('[data-test="product-name"]').allTextContents();
}

async function runReg001(page) {
  const result = { id: 'REG-001', status: 'executed', observations: {} };
  await page.goto(`${BASE_URL}/#/products`);
  await waitForCatalog(page);

  const oosCards = page.locator('a.card[data-test^="product-"]').filter({ hasText: 'Out of stock' });
  const oosCount = await oosCards.count();
  result.observations.oosCardsOnFirstPage = oosCount;

  if (oosCount === 0) {
    result.status = 'blocked';
    result.observations.blockReason = 'No Out of stock product card found on first listing page during execution';
    return result;
  }

  const firstOos = oosCards.first();
  const productName = (await firstOos.locator('[data-test="product-name"]').innerText()).trim();
  const href = await firstOos.getAttribute('href');
  result.observations.selectedProduct = productName;
  result.observations.productHref = href;

  await page.goto(`${BASE_URL}${href}`);
  const addBtn = page.locator('[data-test="add-to-cart"]');
  await addBtn.waitFor({ state: 'visible' });
  result.observations.addToCartDisabled = await addBtn.isDisabled();
  result.observations.addToCartEnabled = await addBtn.isEnabled();

  const navCartBefore = await page.locator('[data-test="nav-cart"]').count();
  result.observations.navCartCountBeforeClickAttempt = navCartBefore;

  if (await addBtn.isEnabled()) {
    await addBtn.click();
  } else {
    await addBtn.click({ force: true }).catch((error) => {
      result.observations.forceClickError = error.message;
    });
  }

  await page.waitForTimeout(1500);
  result.observations.navCartCountAfterClickAttempt = await page.locator('[data-test="nav-cart"]').count();
  result.observations.toastMessages = await page.getByRole('alert').allTextContents().catch(() => []);

  return result;
}

async function runReg003(page) {
  const result = { id: 'REG-003', status: 'executed', observations: {} };
  await reachSignInStep(page);

  const email = page.locator('[data-test="email"]');
  const password = page.locator('[data-test="password"]');
  const submit = page.locator('[data-test="login-submit"]');

  result.observations.controlsPresent = {
    email: (await email.count()) > 0,
    password: (await password.count()) > 0,
    loginSubmit: (await submit.count()) > 0,
  };

  await email.fill('invalid.user@example.com');
  await password.fill('InvalidPassword123');
  const urlBefore = page.url();
  result.observations.urlBeforeSubmit = urlBefore;

  await submit.click();
  await page.waitForTimeout(2500);

  result.observations.urlAfterSubmit = page.url();
  result.observations.stillOnCheckout = /\/checkout/.test(page.url());
  result.observations.signInTabVisible = await page.getByRole('tab', { name: /^Sign in$/i }).isVisible();
  result.observations.billingFieldsVisible = await page.locator('[data-test="country"]').isVisible().catch(() => false);
  result.observations.proceed2GuestVisible = await page.locator('[data-test="proceed-2-guest"]').isVisible().catch(() => false);

  const alerts = await page.getByRole('alert').allTextContents().catch(() => []);
  result.observations.alertMessages = alerts;

  const bodyText = await page.locator('body').innerText();
  const errorPatterns = ['invalid', 'incorrect', 'failed', 'error', 'wrong', 'Unauthorized', 'credentials'];
  result.observations.matchedErrorSnippets = visibleTextSnippets(bodyText.toLowerCase(), errorPatterns);

  const visibleErrors = [];
  for (const sel of ['.invalid-feedback', '.text-danger', '[role="alert"]', '.alert-danger', '.toast-message']) {
    const texts = await page.locator(sel).allTextContents().catch(() => []);
    texts.forEach((t) => {
      const trimmed = t.trim();
      if (trimmed) visibleErrors.push(trimmed);
    });
  }
  result.observations.visibleErrorLikeTexts = [...new Set(visibleErrors)];

  return result;
}

async function runReg005(page) {
  const result = { id: 'REG-005', status: 'executed', observations: {} };
  await reachBillingStep(page);

  const fields = ['country', 'postal_code', 'house_number', 'street', 'city', 'state'];
  const fieldValues = {};
  for (const field of fields) {
    const loc = page.locator(`[data-test="${field}"]`);
    fieldValues[field] = await loc.inputValue().catch(async () => {
      const tag = await loc.evaluate((el) => el.tagName.toLowerCase());
      if (tag === 'select') return await loc.evaluate((el) => el.value);
      return '';
    });
  }
  result.observations.fieldValuesBeforeProceed = fieldValues;

  const proceed3 = page.locator('[data-test="proceed-3"]');
  result.observations.proceed3Visible = await proceed3.isVisible();
  result.observations.proceed3EnabledBeforeClick = await proceed3.isEnabled();

  const paymentVisibleBefore = await page.locator('[data-test="payment-method"]').isVisible().catch(() => false);
  result.observations.paymentMethodVisibleBeforeClick = paymentVisibleBefore;

  await proceed3.click();
  await page.waitForTimeout(2500);

  result.observations.paymentMethodVisibleAfterClick = await page
    .locator('[data-test="payment-method"]')
    .isVisible()
    .catch(() => false);
  result.observations.billingCountryStillVisible = await page.locator('[data-test="country"]').isVisible();
  result.observations.proceed3EnabledAfterClick = await proceed3.isEnabled().catch(() => false);

  const bodyText = await page.locator('body').innerText();
  result.observations.pageContainsPaymentHeading = /Payment/i.test(bodyText);
  result.observations.pageContainsBillingHeading = /Billing Address/i.test(bodyText);

  const validationTexts = [];
  for (const sel of ['.invalid-feedback', '.text-danger', '[role="alert"]', '.alert-danger']) {
    const texts = await page.locator(sel).allTextContents().catch(() => []);
    texts.forEach((t) => {
      const trimmed = t.trim();
      if (trimmed) validationTexts.push(trimmed);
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

async function runReg006(page) {
  const result = { id: 'REG-006', status: 'executed', observations: {} };
  await page.goto(`${BASE_URL}/#/products`);
  await waitForCatalog(page);

  const namesBefore = await getProductNames(page);
  result.observations.productCountBefore = namesBefore.length;
  result.observations.firstThreeProductsBefore = namesBefore.slice(0, 3);

  const searchInput = page.locator('[data-test="search-query"]');
  const searchTerm = 'Pliers';
  await searchInput.fill(searchTerm);
  result.observations.searchTermUsed = searchTerm;
  await page.locator('[data-test="search-submit"]').click();
  await page.waitForTimeout(2500);

  const namesAfter = await getProductNames(page);
  result.observations.productCountAfter = namesAfter.length;
  result.observations.firstThreeProductsAfter = namesAfter.slice(0, 3);
  result.observations.listingChanged = JSON.stringify(namesBefore) !== JSON.stringify(namesAfter);
  result.observations.allNamesContainSearchTerm =
    namesAfter.length > 0 && namesAfter.every((n) => n.toLowerCase().includes(searchTerm.toLowerCase()));

  const bodyText = await page.locator('body').innerText();
  result.observations.pageShowsNoResultsMessage = /no products|no results|not found|0 products/i.test(bodyText);

  return result;
}

async function runReg007(page) {
  const result = { id: 'REG-007', status: 'executed', observations: {} };
  await page.goto(`${BASE_URL}/#/products`);
  await waitForCatalog(page);

  const sort = page.locator('[data-test="sort"]');
  const options = await sort.locator('option').allTextContents();
  result.observations.sortOptions = options.map((o) => o.trim());

  const namesDefault = await getProductNames(page);
  result.observations.firstFiveProductsDefault = namesDefault.slice(0, 5);

  const pricesDefault = await page.locator('[data-test="product-price"]').allTextContents();
  result.observations.firstFivePricesDefault = pricesDefault.slice(0, 5).map((p) => p.trim());

  await sort.selectOption({ label: 'Price (Low - High)' });
  await page.waitForTimeout(2500);

  const namesAfter = await getProductNames(page);
  const pricesAfter = await page.locator('[data-test="product-price"]').allTextContents();
  result.observations.firstFiveProductsAfterSort = namesAfter.slice(0, 5);
  result.observations.firstFivePricesAfterSort = pricesAfter.slice(0, 5).map((p) => p.trim());
  result.observations.listingOrderChanged = JSON.stringify(namesDefault) !== JSON.stringify(namesAfter);

  const parsePrice = (text) => Number(text.replace(/[^0-9.]/g, ''));
  const numericPrices = pricesAfter.map(parsePrice).filter((n) => !Number.isNaN(n));
  let pricesAscending = true;
  for (let i = 1; i < numericPrices.length; i += 1) {
    if (numericPrices[i] < numericPrices[i - 1]) {
      pricesAscending = false;
      break;
    }
  }
  result.observations.visiblePricesAscendingAfterLowToHighSort = pricesAscending;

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
  const context = await browser.newContext({ baseURL: BASE_URL });
  const results = {
    executedAt: new Date().toISOString(),
    baseUrl: BASE_URL,
    scenarios: [],
  };

  const runners = [
    { id: 'REG-001', fn: runReg001 },
    { id: 'REG-003', fn: runReg003 },
    { id: 'REG-005', fn: runReg005 },
    { id: 'SMK-006', fn: runSmk006 },
    { id: 'REG-006', fn: runReg006 },
    { id: 'REG-007', fn: runReg007 },
    { id: 'REG-002', fn: runReg002 },
  ];

  for (const runner of runners) {
    const page = await context.newPage();
    try {
      const scenarioResult = await runner.fn(page);
      results.scenarios.push(scenarioResult);
      console.log(`[OK] ${runner.id}`, JSON.stringify(scenarioResult.observations, null, 0).slice(0, 200));
    } catch (error) {
      results.scenarios.push({
        id: runner.id,
        status: 'error',
        error: error.message,
      });
      console.error(`[ERR] ${runner.id}`, error.message);
    } finally {
      await page.close();
    }
  }

  await browser.close();
  fs.writeFileSync(OUTPUT, JSON.stringify(results, null, 2));
  console.log(`\nWrote ${OUTPUT}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
