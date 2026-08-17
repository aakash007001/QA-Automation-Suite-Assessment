const { BasePage } = require('./BasePage');

class HomePage extends BasePage {
  constructor(page) {
    super(page);
    this.productCards = page.locator('a.card[data-test^="product-"]');
    this.productNames = page.getByTestId('product-name');
  }
}

module.exports = { HomePage };
