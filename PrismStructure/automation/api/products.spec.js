const { test, expect } = require('@playwright/test');
const {
  getApiBaseUrl,
  endpoints,
  defaultHeaders,
} = require('../../api/api-test-data');

test.describe('Products API', () => {

  test('API-005 - List products', async ({ request }) => {
    // API-005
    // GET /products

    const response = await request.get(
      `${getApiBaseUrl()}${endpoints.products}`,
      {
        headers: defaultHeaders.accept,
      }
    );

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body).toBeTruthy();
    expect(typeof body).toBe('object');

    // OpenAPI documents the product collection under `data`.
    expect(Array.isArray(body.data)).toBeTruthy();
  });

  test('API-006 - Get non-existent product', async ({ request }) => {
    // API-006
    // GET /products/{id} with a non-existent product ID

    const nonExistentProductId =
      '00000000-0000-0000-0000-000000000000';

    const response = await request.get(
      `${getApiBaseUrl()}${endpoints.products}/${nonExistentProductId}`,
      {
        headers: defaultHeaders.accept,
      }
    );

    expect(response.status()).toBe(404);
  });

});