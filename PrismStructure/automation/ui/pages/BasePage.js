/**
 * Base page with shared navigation locators from inspection-output.json.
 */
class BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.navHome = page.getByTestId('nav-home');
    this.navCart = page.getByTestId('nav-cart');
  }

  async gotoHome() {
    await this.page.goto('/');
  }

  async gotoProducts() {
    await this.page.goto('/#/products');
  }

  async openCart() {
    await this.navCart.click();
  }
}

module.exports = { BasePage };
