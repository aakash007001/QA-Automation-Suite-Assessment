/**
 * Non-sensitive UI test configuration (guest/billing sample data from verified inspection).
 */

const DEFAULT_UI_BASE_URL = 'https://practicesoftwaretesting.com';

const routes = {
  home: '/',
  products: '/#/products',
  checkout: '/checkout',
};

const pageTitle = {
  home: /Toolshop/i,
  productDetail: /Toolshop/i,
};

const guestCheckout = {
  email: 'guest.test@example.com',
  firstName: 'Test',
  lastName: 'Guest',
};

const billingAddress = {
  postalCode: '62704',
  houseNumber: '123',
  street: '123 Main Street',
  city: 'Springfield',
  state: 'Illinois',
};

const paymentMethods = {
  cashOnDelivery: {
    value: 'cash-on-delivery',
    label: 'Cash on Delivery',
  },
};

const messages = {
  addToCartSuccess: 'Product added to shopping cart.',
  paymentSuccessful: 'Payment was successful',
  guestSummaryPrefix: 'Continuing as guest:',
  orderConfirmationPattern: /Thanks for your order! Your invoice number is INV-\d+/,
};

function getUiBaseUrl() {
  return process.env.TOOLSHOP_UI_BASE_URL || DEFAULT_UI_BASE_URL;
}

module.exports = {
  routes,
  pageTitle,
  guestCheckout,
  billingAddress,
  paymentMethods,
  messages,
  getUiBaseUrl,
};
