const { test, expect } = require('@playwright/test');
const {
  getApiBaseUrl,
  endpoints,
  defaultHeaders,
} = require('../../api/api-test-data');

test.describe('Cart Negative API', () => {

  test('API-010 - Get non-existent cart', async ({ request }) => {
    // API-010
    // GET /carts/{id} with a non-existent cart ID

    const nonExistentCartId =
      '00000000-0000-0000-0000-000000000000';

    const response = await request.get(
      `${getApiBaseUrl()}${endpoints.carts}/${nonExistentCartId}`,
      {
        headers: defaultHeaders.accept,
      }
    );

    expect(response.status()).toBe(404);
  });

});