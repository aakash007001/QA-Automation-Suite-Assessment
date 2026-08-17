const { BasePage } = require('./BasePage');

class ProductListingPage extends BasePage {
  constructor(page) {
    super(page);
    this.productCards = page.locator('a.card[data-test^="product-"]');
    this.productNames = page.getByTestId('product-name');
    this.productPrices = page.getByTestId('product-price');
    this.searchInput = page.getByTestId('search-query');
    this.searchSubmit = page.getByTestId('search-submit');
    this.sortControl = page.getByTestId('sort');
  }
}

module.exports = { ProductListingPage };
