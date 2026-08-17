/**
 * Targeted checkout wizard inspection — not final automation.
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, 'inspection-checkout-full.json');

async function snap(page, name) {
  const buttons = await page.locator('button, input[type="submit"]').evaluateAll((nodes) =>
    nodes.map((n) => ({
      tag: n.tagName.toLowerCase(),
      text: (n.value || n.innerText || '').trim(),
      dataTest: n.getAttribute('data-test'),
      id: n.id || null,
      disabled: n.disabled,
      type: n.type || null,
    })).filter((b) => b.text || b.dataTest)
  );
  return {
    step: name,
    url: page.url(),
    title: await page.title(),
    headings: await page.locator('h1,h2,h3,h4').allTextContents().then((t) => t.map((x) => x.trim()).filter(Boolean)),
    visibleDataTests: await page.evaluate(() =>
      Array.from(document.querySelectorAll('[data-test]'))
        .filter((el) => {
          const r = el.getBoundingClientRect();
          const style = window.getComputedStyle(el);
          return r.width > 0 && r.height > 0 && style.visibility !== 'hidden' && style.display !== 'none';
        })
        .map((el) => ({
          dataTest: el.getAttribute('data-test'),
          tag: el.tagName.toLowerCase(),
          text: (el.innerText || el.textContent || '').trim().slice(0, 80),
          id: el.id || null,
          disabled: el.disabled ?? null,
        }))
    ),
    buttons,
    bodySnippet: (await page.locator('body').innerText()).replace(/\s+/g, ' ').slice(0, 2500),
  };
}

async function describe(page, selector, label) {
  const loc = page.locator(selector).first();
  if (!(await loc.count())) return { label, status: 'Unable to verify' };
  const el = await loc.evaluate((node) => {
    const attrs = {};
    for (const a of node.attributes) attrs[a.name] = a.value;
    return {
      tag: node.tagName.toLowerCase(),
      text: (node.innerText || node.value || node.textContent || '').trim().slice(0, 120),
      attrs,
      role: node.getAttribute('role'),
      disabled: node.disabled ?? null,
      accessibleName:
        node.getAttribute('aria-label') ||
        (node.labels?.[0]?.textContent?.trim() || null),
    };
  });
  return {
    label,
    status: 'Verified',
    visible: await loc.isVisible().catch(() => false),
    enabled: await loc.isEnabled().catch(() => null),
    ...el,
  };
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  const report = { flow: [], elements: [], notes: [] };

  try {
    // Add in-stock product via listing
    await page.goto('https://practicesoftwaretesting.com/#/products', { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForTimeout(3000);
    const cards = page.locator('a.card[data-test^="product-"]');
    let picked = null;
    for (let i = 0; i < await cards.count(); i++) {
      const c = cards.nth(i);
      if (!(await c.innerText()).toLowerCase().includes('out of stock')) { picked = c; break; }
    }
    if (!picked) throw new Error('No in-stock product');
    await picked.click();
    await page.waitForTimeout(2000);
    await page.locator('[data-test="add-to-cart"]').click();
    await page.waitForTimeout(2000);
    report.flow.push(await snap(page, 'after-add-to-cart'));

    // Open cart/checkout
    await page.locator('[data-test="nav-cart"]').click();
    await page.waitForTimeout(2500);
    report.flow.push(await snap(page, 'cart-step-1'));

    // Step 1 cart -> proceed
    await page.locator('[data-test="proceed-1"]').click();
    await page.waitForTimeout(2500);
    report.flow.push(await snap(page, 'sign-in-step-2'));

    // Guest checkout
    for (const [label, sel, val] of [
      ['guest-email', '[data-test="guest-email"]', 'guest.test@example.com'],
      ['guest-first-name', '[data-test="guest-first-name"]', 'Test'],
      ['guest-last-name', '[data-test="guest-last-name"]', 'Guest'],
    ]) {
      report.elements.push(await describe(page, sel, label));
      await page.locator(sel).fill(val);
    }
    await page.locator('[data-test="guest-submit"]').click();
    await page.waitForTimeout(3000);
    report.flow.push(await snap(page, 'billing-step-3'));

    // Billing address
    await page.locator('[data-test="country"]').selectOption({ label: 'United States of America' });
    await page.locator('[data-test="postal_code"]').fill('62704');
    await page.locator('[data-test="house_number"]').fill('123');
    await page.waitForTimeout(1500);
    // postcode lookup may auto-fill street/city/state
    const streetVal = await page.locator('[data-test="street"]').inputValue().catch(() => '');
    if (!streetVal) await page.locator('[data-test="street"]').fill('123 Main Street');
    const cityVal = await page.locator('[data-test="city"]').inputValue().catch(() => '');
    if (!cityVal) await page.locator('[data-test="city"]').fill('Springfield');
    const stateVal = await page.locator('[data-test="state"]').inputValue().catch(() => '');
    if (!stateVal) await page.locator('[data-test="state"]').fill('Illinois');

    for (const sel of ['[data-test="street"]', '[data-test="city"]', '[data-test="state"]', '[data-test="country"]', '[data-test="postal_code"]', '[data-test="house_number"]']) {
      report.elements.push(await describe(page, sel, `billing:${sel}`));
    }

    // proceed to payment - look for proceed-2 or proceed-3
    const proceed2 = page.locator('[data-test="proceed-2"]');
    const proceed3 = page.locator('[data-test="proceed-3"]');
    if (await proceed2.count() && await proceed2.isEnabled()) await proceed2.click();
    else if (await proceed3.count() && await proceed3.isEnabled()) await proceed3.click();
    else {
      const enabledProceed = page.locator('button[data-test^="proceed-"]:not([disabled])');
      if (await enabledProceed.count()) await enabledProceed.last().click();
    }
    await page.waitForTimeout(3000);
    report.flow.push(await snap(page, 'payment-step-4'));

    // Payment method
    await page.locator('[data-test="payment-method"]').selectOption({ label: 'Cash on Delivery' });
    await page.waitForTimeout(1000);
    report.elements.push(await describe(page, '[data-test="payment-method"]', 'payment-method'));

    const confirm = page.locator('[data-test="finish"]');
    report.elements.push(await describe(page, '[data-test="finish"]', 'confirm-before-first'));

    // FIRST CONFIRM
    if (await confirm.isEnabled()) {
      await confirm.click();
      await page.waitForTimeout(4000);
    }
    report.flow.push(await snap(page, 'after-first-confirm'));
    report.elements.push(await describe(page, '[data-test="finish"]', 'confirm-before-second'));
    report.elements.push(await describe(page, '[role="dialog"], .modal', 'confirm-dialog'));

    // SECOND CONFIRM
    const confirm2 = page.locator('[data-test="finish"]');
    if (await confirm2.count() && await confirm2.isEnabled()) {
      await confirm2.click();
      await page.waitForTimeout(5000);
    } else {
      const anyConfirm = page.getByRole('button', { name: /^confirm$/i });
      if (await anyConfirm.count() && await anyConfirm.first().isEnabled()) await anyConfirm.first().click();
      await page.waitForTimeout(5000);
    }
    report.flow.push(await snap(page, 'after-second-confirm'));

    // Invoice confirmation
    report.flow.push(await snap(page, 'invoice-confirmation'));
    for (const sel of [
      '[data-test="invoice-number"]',
      '[data-test="invoice-success"]',
      '[data-test="invoice-total"]',
      'h1', 'h2', 'h3',
    ]) {
      report.elements.push(await describe(page, sel, `confirmation:${sel}`));
    }
    report.elements.push(await describe(page, 'text=/INV-\\d+/i', 'confirmation:invoice-text'));
  } catch (e) {
    report.error = e.message;
    report.flow.push(await snap(page, 'error').catch(() => null));
  } finally {
    fs.writeFileSync(OUT, JSON.stringify(report, null, 2));
    await browser.close();
    console.log('saved', OUT);
  }
})();
