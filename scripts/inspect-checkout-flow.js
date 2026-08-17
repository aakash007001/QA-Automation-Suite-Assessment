/**
 * One-off live UI inspection script — not final automation.
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASE_URL = 'https://practicesoftwaretesting.com/';
const OUT_FILE = path.join(__dirname, 'inspection-output.json');

async function describeLocator(page, locator, label) {
  const count = await locator.count();
  if (count === 0) return { label, found: false, count: 0 };

  const target = locator.first();
  const details = await target.evaluate((node) => {
    const attrs = {};
    for (const attr of node.attributes) attrs[attr.name] = attr.value;
    const text = (node.innerText || node.textContent || '').trim();
    let css = null;
    if (node.id) css = `#${CSS.escape(node.id)}`;
    else if (attrs['data-test']) css = `[data-test="${attrs['data-test']}"]`;
    else if (attrs.name) css = `${node.tagName.toLowerCase()}[name="${attrs.name}"]`;
    return {
      tag: node.tagName.toLowerCase(),
      text: text.slice(0, 200),
      attrs,
      css,
      role: node.getAttribute('role'),
      disabled: node.disabled ?? null,
      accessibleName:
        node.getAttribute('aria-label') ||
        (node.labels && node.labels[0] ? node.labels[0].textContent.trim() : null),
    };
  }).catch(() => null);

  return {
    label,
    found: true,
    count,
    visible: await target.isVisible().catch(() => false),
    enabled: await target.isEnabled().catch(() => null),
    element: details,
    playwrightRecommended: details?.attrs?.['data-test']
      ? `page.getByTestId('${details.attrs['data-test'].replace(/^([^']*)$/, (_, v) => v)}')` // placeholder
      : null,
  };
}

function rec(loc) {
  if (!loc.found || !loc.element) return 'Unable to verify';
  const e = loc.element;
  if (e.attrs?.['data-test']) return `page.getByTestId via locator('[data-test="${e.attrs['data-test']}"]')`;
  if (e.tag === 'button' && e.text) return `page.getByRole('button', { name: '${e.text.replace(/'/g, "\\'")}' })`;
  if (e.tag === 'a' && e.text) return `page.getByRole('link', { name: '${e.text.replace(/'/g, "\\'")}' })`;
  if (e.accessibleName) return `page.getByLabel('${e.accessibleName.replace(/'/g, "\\'")}')`;
  if (e.css) return `page.locator('${e.css}')`;
  return 'Unable to verify';
}

async function pageSnapshot(page, stepName) {
  return {
    step: stepName,
    url: page.url(),
    title: await page.title(),
    headings: await page.locator('h1, h2, h3').allTextContents().then((t) => t.map((x) => x.trim()).filter(Boolean).slice(0, 15)),
    bodySnippet: (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 1200),
  };
}

async function findInStockProductCard(page) {
  const cards = page.locator('a.card[data-test^="product-"]');
  const total = await cards.count();
  for (let i = 0; i < total; i++) {
    const card = cards.nth(i);
    const text = (await card.innerText()).toLowerCase();
    if (!text.includes('out of stock')) return card;
  }
  return null;
}

async function inspectFlow() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const report = { baseUrl: BASE_URL, locators: [], steps: [], flowNotes: [], dataTestAttributes: [] };

  try {
    await page.goto(BASE_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(4000);

    // 1 Home
    report.steps.push(await pageSnapshot(page, '1-home'));
    for (const [label, loc] of [
      ['navbar-brand-logo', page.locator('a.navbar-brand')],
      ['nav-home', page.locator('[data-test="nav-home"]')],
      ['nav-categories', page.locator('[data-test="nav-categories"]')],
      ['nav-contact', page.locator('[data-test="nav-contact"]')],
      ['nav-sign-in', page.locator('[data-test="nav-sign-in"]')],
      ['nav-cart', page.locator('[data-test="nav-cart"]')],
      ['product-grid-first-name', page.locator('[data-test="product-name"]').first()],
      ['search-query', page.locator('[data-test="search-query"]')],
      ['search-submit', page.locator('[data-test="search-submit"]')],
      ['sort', page.locator('[data-test="sort"]')],
    ]) {
      report.locators.push(await describeLocator(page, loc, `home:${label}`));
    }

    // 2 Product listing - home already shows products; also open /#/products
    await page.goto(`${BASE_URL}#/products`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(3000);
    report.steps.push(await pageSnapshot(page, '2-product-listing'));
    for (const [label, loc] of [
      ['product-card-first', page.locator('a.card[data-test^="product-"]').first()],
      ['product-name', page.locator('[data-test="product-name"]').first()],
      ['product-price', page.locator('[data-test="product-price"]').first()],
      ['product-co2', page.locator('[data-test="product-co2"]').first()],
      ['pagination', page.locator('[data-test="pagination"]')],
      ['filters', page.locator('[data-test="filters"]')],
    ]) {
      report.locators.push(await describeLocator(page, loc, `listing:${label}`));
    }

    // 3 Product detail - pick in-stock product
    const inStockCard = await findInStockProductCard(page);
    if (!inStockCard) throw new Error('No in-stock product found on listing');
    const productHref = await inStockCard.getAttribute('href');
    const productDataTest = await inStockCard.getAttribute('data-test');
    report.flowNotes.push({ selectedProductHref: productHref, selectedProductDataTest: productDataTest });
    await inStockCard.click();
    await page.waitForTimeout(3000);
    report.steps.push(await pageSnapshot(page, '3-product-detail'));

    for (const [label, loc] of [
      ['product-name', page.locator('[data-test="product-name"]')],
      ['product-description', page.locator('[data-test="product-description"]')],
      ['quantity', page.locator('[data-test="quantity"]')],
      ['decrease-quantity', page.locator('[data-test="decrease-quantity"]')],
      ['increase-quantity', page.locator('[data-test="increase-quantity"]')],
      ['add-to-cart', page.locator('[data-test="add-to-cart"]')],
      ['add-to-favorites', page.locator('[data-test="add-to-favorites"]')],
      ['add-to-compare', page.locator('[data-test="add-to-compare"]')],
    ]) {
      report.locators.push(await describeLocator(page, loc, `detail:${label}`));
    }

    // 4 Add to cart
    const addToCart = page.locator('[data-test="add-to-cart"]');
    if (!(await addToCart.isEnabled())) throw new Error('Add to cart disabled for selected product');
    await addToCart.click();
    await page.waitForTimeout(2500);
    report.steps.push(await pageSnapshot(page, '4-after-add-to-cart'));
    for (const [label, loc] of [
      ['add-to-cart-btn', addToCart],
      ['nav-cart', page.locator('[data-test="nav-cart"]')],
      ['toast-success', page.locator('.toast, [role="alert"], .alert-success')],
    ]) {
      report.locators.push(await describeLocator(page, loc, `add-to-cart:${label}`));
    }

    // 5 Cart
    await page.locator('[data-test="nav-cart"]').click();
    await page.waitForTimeout(3000);
    report.steps.push(await pageSnapshot(page, '5-cart'));
    for (const [label, loc] of [
      ['cart-heading', page.locator('h1, h2').filter({ hasText: /cart/i })],
      ['cart-product-name', page.locator('[data-test="product-name"]')],
      ['cart-quantity', page.locator('[data-test="quantity"], input[type="number"]')],
      ['cart-line-total', page.locator('[data-test="line-total"], [data-test="cart-line-total"]')],
      ['cart-total', page.locator('[data-test="cart-total"], [data-test="total"]')],
      ['proceed-checkout', page.getByRole('button', { name: /proceed to checkout/i })],
      ['proceed-checkout-link', page.getByRole('link', { name: /proceed to checkout/i })],
      ['checkout-btn', page.locator('[data-test="proceed-checkout"], [data-test="checkout"]')],
      ['empty-cart', page.getByText(/cart is empty|no items/i)],
    ]) {
      report.locators.push(await describeLocator(page, loc, `cart:${label}`));
    }

    await page.locator('[data-test="proceed-1"]').click();
    await page.waitForTimeout(2500);
    report.steps.push(await pageSnapshot(page, '6-sign-in-step'));

    // Guest checkout to reach billing/payment steps
    const guestTab = page.getByRole('button', { name: /^continue as guest$/i });
    if (await guestTab.count()) await guestTab.click();
    else await page.getByText(/^continue as guest$/i).first().click();
    await page.waitForTimeout(1500);
    await page.locator('[data-test="guest-email"]').fill('guest.test@example.com');
    await page.locator('[data-test="guest-first-name"]').fill('Test');
    await page.locator('[data-test="guest-last-name"]').fill('Guest');
    await page.locator('[data-test="guest-submit"]').click();
    await page.waitForTimeout(3000);
    report.steps.push(await pageSnapshot(page, '6b-after-guest-submit'));

    // Advance from Sign In step to Billing step
    const proceedAfterGuest = page.locator('[data-test="proceed-2-guest"], [data-test="proceed-2"]');
    if (await proceedAfterGuest.isEnabled().catch(() => false)) await proceedAfterGuest.click();
    else {
      const enabledProceed = page.locator('button[data-test^="proceed-"]:not([disabled])').last();
      if (await enabledProceed.count()) await enabledProceed.click();
    }
    await page.waitForTimeout(3000);
    report.steps.push(await pageSnapshot(page, '6c-billing-step'));

    const countrySelect = page.locator('[data-test="country"]');
    const countryOptions = await countrySelect.locator('option').evaluateAll((nodes) =>
      nodes.map((n) => ({ value: n.value, text: (n.textContent || '').trim() }))
    );
    report.flowNotes.push({ countryOptionsSample: countryOptions.slice(0, 5), usOption: countryOptions.find((o) => /united states/i.test(o.text)) });
    const us = countryOptions.find((o) => /united states/i.test(o.text));
    if (us?.value) await countrySelect.selectOption(us.value);
    else if (us?.text) await countrySelect.selectOption({ label: us.text });
    await page.locator('[data-test="postal_code"]').fill('62704');
    await page.locator('[data-test="house_number"]').fill('123');
    await page.waitForTimeout(2000);
    if (!(await page.locator('[data-test="street"]').inputValue())) await page.locator('[data-test="street"]').fill('123 Main Street');
    if (!(await page.locator('[data-test="city"]').inputValue())) await page.locator('[data-test="city"]').fill('Springfield');
    if (!(await page.locator('[data-test="state"]').inputValue())) await page.locator('[data-test="state"]').fill('Illinois');

    const proceed3 = page.locator('[data-test="proceed-3"]');
    if (await proceed3.isEnabled().catch(() => false)) await proceed3.click();
    else {
      const proceed2 = page.locator('[data-test="proceed-2"]');
      if (await proceed2.isEnabled().catch(() => false)) await proceed2.click();
    }
    await page.waitForTimeout(3000);

    // 6 Checkout / payment step
    report.steps.push(await pageSnapshot(page, '6-checkout'));
    for (const [label, loc] of [
      ['checkout-heading', page.locator('h1, h2').first()],
      ['street', page.locator('[data-test="street"], #street, input[name="street"]')],
      ['city', page.locator('[data-test="city"], #city, input[name="city"]')],
      ['state', page.locator('[data-test="state"], #state, input[name="state"]')],
      ['country', page.locator('[data-test="country"], #country, input[name="country"]')],
      ['postal-code', page.locator('[data-test="postal-code"], #postal_code, input[name="postal_code"]')],
      ['payment-method', page.locator('[data-test="payment-method"], select[name*="payment"], #payment_method')],
      ['confirm-btn', page.locator('[data-test="confirm"], #btn-confirm, button:has-text("Confirm")')],
      ['confirm-role', page.getByRole('button', { name: /^confirm$/i })],
    ]) {
      report.locators.push(await describeLocator(page, loc, `checkout:${label}`));
    }

    async function fillFirstVisible(selectors, value) {
      for (const sel of selectors) {
        const loc = page.locator(sel).first();
        if (await loc.count() && await loc.isVisible().catch(() => false)) {
          await loc.fill(value);
          return sel;
        }
      }
      return null;
    }

    const filled = {};
    report.flowNotes.push({ filledBillingFields: filled });

    // 7 Payment method
    const paymentSelect = page.locator('[data-test="payment-method"]');
    if (await paymentSelect.count()) {
      const options = await paymentSelect.locator('option').evaluateAll((nodes) =>
        nodes.map((n) => ({ value: n.value, text: (n.textContent || '').trim(), disabled: n.disabled }))
      );
      report.flowNotes.push({ paymentOptions: options });
      await paymentSelect.selectOption({ label: 'Cash on Delivery' });
    }
    await page.waitForTimeout(1500);
    report.steps.push(await pageSnapshot(page, '7-payment-method'));
    for (const [label, loc] of [
      ['payment-method-select', paymentSelect || page.locator('select').first()],
      ['payment-method-label', page.getByText(/payment method/i)],
    ]) {
      report.locators.push(await describeLocator(page, loc, `payment:${label}`));
    }

    // 8 First Confirm
    const confirmBtn = page.locator('[data-test="finish"]');
    report.locators.push(await describeLocator(page, confirmBtn, 'confirm:first-before-click'));
    report.flowNotes.push({
      note: 'before-first-confirm',
      url: page.url(),
      bodySnippet: (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 1500),
    });

    if (await confirmBtn.count() && await confirmBtn.isEnabled().catch(() => false)) {
      await confirmBtn.click();
      await page.waitForTimeout(4000);
    }
    report.steps.push(await pageSnapshot(page, '8-after-first-confirm'));
    report.locators.push(await describeLocator(page, page.locator('[data-test="finish"]'), 'confirm:second-before-click'));
    report.locators.push(await describeLocator(page, page.locator('[role="dialog"], .modal, .swal2-popup'), 'confirm:modal-after-first'));
    report.flowNotes.push({
      note: 'after-first-confirm',
      url: page.url(),
      buttons: await page.locator('button').evaluateAll((nodes) => nodes.map((n) => ({
        text: (n.innerText || '').trim(),
        dataTest: n.getAttribute('data-test'),
        id: n.id,
        disabled: n.disabled,
      })).filter((b) => b.text || b.dataTest || b.id)),
      bodySnippet: (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 2000),
    });

    // 9 Second Confirm
    const secondConfirm = page.locator('[data-test="finish"]');
    if (await secondConfirm.count() && await secondConfirm.isEnabled().catch(() => false)) {
      await secondConfirm.click();
      await page.waitForTimeout(5000);
    } else {
      const dialogConfirm = page.locator('[role="dialog"] button, .modal button, .swal2-popup button').filter({ hasText: /^confirm$/i });
      if (await dialogConfirm.count()) await dialogConfirm.first().click();
      await page.waitForTimeout(5000);
    }
    report.steps.push(await pageSnapshot(page, '9-after-second-confirm'));
    report.flowNotes.push({
      note: 'after-second-confirm',
      url: page.url(),
      buttons: await page.locator('button').evaluateAll((nodes) => nodes.map((n) => ({
        text: (n.innerText || '').trim(),
        dataTest: n.getAttribute('data-test'),
        id: n.id,
      })).filter((b) => b.text || b.dataTest || b.id)),
      bodySnippet: (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 2500),
    });

    // 10 Invoice confirmation
    report.steps.push(await pageSnapshot(page, '10-invoice-confirmation'));
    for (const [label, loc] of [
      ['page-heading', page.locator('h1, h2').first()],
      ['invoice-number', page.getByText(/INV-\d+/i)],
      ['invoice-success', page.getByText(/thank you|invoice|order|confirmed|completed/i)],
      ['invoice-total', page.locator('[data-test="invoice-total"], [data-test="total"]')],
      ['download-pdf', page.getByRole('link', { name: /download|pdf/i })],
      ['view-invoices', page.getByRole('link', { name: /invoice|orders/i })],
    ]) {
      report.locators.push(await describeLocator(page, loc, `confirmation:${label}`));
    }

    report.dataTestAttributes = await page.evaluate(() =>
      Array.from(document.querySelectorAll('[data-test]')).map((el) => ({
        dataTest: el.getAttribute('data-test'),
        tag: el.tagName.toLowerCase(),
        text: (el.textContent || '').trim().slice(0, 60),
        id: el.id || null,
      }))
    );

    // Also collect all data-test on checkout page by revisiting if needed
  } catch (error) {
    report.error = { message: error.message };
    report.steps.push(await pageSnapshot(page, 'error-state').catch(() => null));
    report.dataTestAttributes = await page.evaluate(() =>
      Array.from(document.querySelectorAll('[data-test]')).map((el) => ({
        dataTest: el.getAttribute('data-test'),
        tag: el.tagName.toLowerCase(),
        text: (el.textContent || '').trim().slice(0, 60),
        id: el.id || null,
      }))
    ).catch(() => []);
  } finally {
    fs.writeFileSync(OUT_FILE, JSON.stringify(report, null, 2));
    await browser.close();
  }
  console.log('Done');
}

inspectFlow();
