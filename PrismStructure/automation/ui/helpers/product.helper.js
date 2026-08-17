/**
 * Dynamic in-stock product selection (avoids hard-coded product IDs/names).
 * Listing "Out of stock" text is a pre-filter; detail-page enabled add-to-cart is the source of truth.
 */

const MAX_LISTING_PAGES = 5;

/**
 * @param {import('@playwright/test').Page} page
 */
async function waitForProductCatalog(page) {
  const productCards = page.locator('a.card[data-test^="product-"]');
  await productCards.first().waitFor({ state: 'visible', timeout: 15000 });
}

/**
 * @param {import('@playwright/test').Page} page
 * @param {number} pageIndex
 */
async function openProductsListingPage(page, pageIndex = 0) {
  await page.goto('/#/products');
  await waitForProductCatalog(page);

  for (let index = 0; index < pageIndex; index += 1) {
    const nextPageLink = page.getByRole('link', { name: '»' });
    if ((await nextPageLink.count()) === 0) {
      break;
    }
    await nextPageLink.click();
    await waitForProductCatalog(page);
  }
}

/**
 * @param {import('@playwright/test').Page} page
 * @returns {Promise<string[]>}
 */
async function collectInStockProductHrefs(page) {
  const listingCards = page
    .locator('a.card[data-test^="product-"]')
    .filter({ hasNotText: 'Out of stock' });

  const cardCount = await listingCards.count();
  const hrefs = [];

  for (let cardIndex = 0; cardIndex < cardCount; cardIndex += 1) {
    const href = await listingCards.nth(cardIndex).getAttribute('href');
    if (href) {
      hrefs.push(href);
    }
  }

  return hrefs;
}

/**
 * @param {import('@playwright/test').Page} page
 * @returns {Promise<{ name: string }>}
 */
async function openFirstInStockProduct(page) {
  for (let pageIndex = 0; pageIndex < MAX_LISTING_PAGES; pageIndex += 1) {
    await openProductsListingPage(page, pageIndex);
    const productHrefs = await collectInStockProductHrefs(page);

    for (const productHref of productHrefs) {
      await page.goto(productHref);

      const addToCartButton = page.getByTestId('add-to-cart');
      await addToCartButton.waitFor({ state: 'visible' });

      if (await addToCartButton.isEnabled()) {
        const name = (await page.getByTestId('product-name').innerText()).trim();
        return { name };
      }
    }
  }

  throw new Error(
    `No purchasable in-stock product found after checking up to ${MAX_LISTING_PAGES} listing pages.`
  );
}

/**
 * @param {import('@playwright/test').Page} page
 * @returns {Promise<{ name: string }>}
 */
async function addFirstInStockProductToCart(page) {
  const { name } = await openFirstInStockProduct(page);
  await page.getByTestId('add-to-cart').click();
  return { name };
}

module.exports = {
  openFirstInStockProduct,
  addFirstInStockProductToCart,
};
