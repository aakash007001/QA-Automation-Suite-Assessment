const { test, expect } = require('@playwright/test');
const {
  getApiBaseUrl,
  defaultHeaders,
} = require('../../api/api-test-data');

test.describe('Payment API', () => {

  test('API-011 - Valid payment check - Cash on Delivery', async ({ request }) => {
    // API-011
    // POST /payment/check
    // Valid Cash on Delivery payment check

    const response = await request.post(
      `${getApiBaseUrl()}/payment/check`,
      {
        headers: defaultHeaders.json,
        data: {
          payment_method: 'cash-on-delivery',
        },
      }
    );

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body).toBeTruthy();
    expect(typeof body).toBe('object');
  });

});