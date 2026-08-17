const { BasePage } = require('./BasePage');

class ProductDetailPage extends BasePage {
  constructor(page) {
    super(page);
    this.productName = page.getByTestId('product-name');
    this.productDescription = page.getByTestId('product-description');
    this.quantityInput = page.getByTestId('quantity');
    this.decreaseQuantity = page.getByTestId('decrease-quantity');
    this.increaseQuantity = page.getByTestId('increase-quantity');
    this.addToCartButton = page.getByTestId('add-to-cart');
  }

  async addToCart() {
    await this.addToCartButton.click();
  }
}

module.exports = { ProductDetailPage };
