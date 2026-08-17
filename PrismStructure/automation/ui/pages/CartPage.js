const { BasePage } = require('./BasePage');

class CartPage extends BasePage {
  constructor(page) {
    super(page);
    this.productTitle = page.getByTestId('product-title');
    this.productQuantity = page.getByTestId('product-quantity');
    this.linePrice = page.getByTestId('line-price');
    this.cartTotal = page.getByTestId('cart-total');
    this.proceedToCheckout = page.getByTestId('proceed-1');
  }

  async proceedFromCartStep() {
    await this.proceedToCheckout.click();
    await this.page.getByRole('tab', { name: /^Sign in$/i }).waitFor({ state: 'visible' });
  }
}

module.exports = { CartPage };
