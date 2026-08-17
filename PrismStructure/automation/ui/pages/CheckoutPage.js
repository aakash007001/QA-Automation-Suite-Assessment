const { billingAddress, guestCheckout, paymentMethods } = require('../ui-test-data');

class CheckoutPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // Guest checkout
    this.continueAsGuestTab = page.getByRole('tab', {
      name: /^Continue as Guest$/i,
    });
    this.guestEmail = page.getByTestId('guest-email');
    this.guestFirstName = page.getByTestId('guest-first-name');
    this.guestLastName = page.getByTestId('guest-last-name');
    this.guestSubmit = page.getByTestId('guest-submit');
    this.proceedAfterGuest = page.getByTestId('proceed-2-guest');

    // Billing
    this.country = page.getByTestId('country');
    this.postalCode = page.getByTestId('postal_code');
    this.houseNumber = page.getByTestId('house_number');
    this.street = page.getByTestId('street');
    this.city = page.getByTestId('city');
    this.state = page.getByTestId('state');
    this.proceedToPayment = page.getByTestId('proceed-3');

    // Payment
    this.paymentMethod = page.getByTestId('payment-method');
    this.confirmButton = page.getByTestId('finish');

    // Order confirmation
    this.orderConfirmation = page.locator('#order-confirmation');
  }

  async selectContinueAsGuestTab() {
    await this.continueAsGuestTab.click();
  }

  /**
   * @param {{ email: string, firstName: string, lastName: string }} [guest]
   */
  async fillAndSubmitGuestForm(guest = guestCheckout) {
    await this.guestEmail.fill(guest.email);
    await this.guestFirstName.fill(guest.firstName);
    await this.guestLastName.fill(guest.lastName);
    await this.guestSubmit.click();
  }

  async proceedFromGuestStep() {
    await this.proceedAfterGuest.click();
  }

  /**
   * @param {typeof billingAddress} [address]
   */
  async fillBillingAddress(address = billingAddress) {
    await this.selectBillingCountry();

    await this.postalCode.fill(address.postalCode);
    await this.houseNumber.fill(address.houseNumber);

    if (!(await this.street.inputValue())) {
      await this.street.fill(address.street);
    }

    if (!(await this.city.inputValue())) {
      await this.city.fill(address.city);
    }

    if (!(await this.state.inputValue())) {
      await this.state.fill(address.state);
    }
  }

  async selectBillingCountry() {
    const options = await this.country.locator('option').evaluateAll((nodes) =>
      nodes.map((node) => ({
        value: node.value,
        text: (node.textContent || '').trim(),
      }))
    );

    const unitedStates = options.find(
      (option) =>
        option.text === 'United States' ||
        option.text === 'United States (the)' ||
        option.text === 'United States of America'
    );

    if (unitedStates?.value) {
      await this.country.selectOption(unitedStates.value);
      return;
    }

    const fallback = options.find(
      (option) => /^United States/i.test(option.text) && option.value
    );

    if (fallback?.value) {
      await this.country.selectOption(fallback.value);
    }
  }

  async proceedFromBillingStep() {
    await this.proceedToPayment.click();
  }

  async selectCashOnDelivery() {
    await this.paymentMethod.selectOption(
      paymentMethods.cashOnDelivery.value
    );
  }

  async clickConfirm() {
    await this.confirmButton.click();
  }
}

module.exports = { CheckoutPage };