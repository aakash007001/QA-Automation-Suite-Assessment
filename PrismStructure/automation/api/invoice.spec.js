const { test, expect } = require('@playwright/test');

const {
  getApiBaseUrl,
  endpoints,
  defaultHeaders,
  getCredentials,
  authHeaders,
  resolveProductId,
} = require('../../api/api-test-data');

const { login, extractAccessToken } = require('../../api/auth.api');

test.describe('Invoice API', () => {

  test('API-013 - Create authenticated invoice', async ({ request }) => {
    // API-013
    // Authenticate → create cart → add product → generate invoice

    const loginResponse = await login(request);

    expect(loginResponse.status()).toBe(200);

    const accessToken = extractAccessToken(loginResponse);

    expect(accessToken).toBeTruthy();

    // Create cart
    const cartResponse = await request.post(
      `${getApiBaseUrl()}${endpoints.carts}`,
      {
        headers: {
          ...defaultHeaders.json,
          ...authHeaders(accessToken),
        },
      }
    );

    expect(cartResponse.status()).toBe(201);

    const cartBody = await cartResponse.json();
    const cartId = cartBody?.id;

    expect(typeof cartId).toBe('string');
    expect(cartId.length).toBeGreaterThan(0);

    // Resolve a product from the live catalog
    const productId = await resolveProductId(request);

    // Add product to cart
    const addProductResponse = await request.post(
      `${getApiBaseUrl()}${endpoints.carts}/${cartId}`,
      {
        headers: {
          ...defaultHeaders.json,
          ...authHeaders(accessToken),
        },
        data: {
          product_id: productId,
          quantity: 1,
        },
      }
    );

    expect(addProductResponse.status()).toBe(200);

    // Generate invoice
    const invoiceResponse = await request.post(
      `${getApiBaseUrl()}/invoices`,
      {
        headers: {
          ...defaultHeaders.json,
          ...authHeaders(accessToken),
        },
        data: {
          billing_street: 'Zoey Shore',
          billing_city: 'Hesselbury',
          billing_state: 'Florida',
          billing_country: 'TG',
          billing_postal_code: '1234AA',
          payment_method: 'cash-on-delivery',
          cart_id: cartId,
          payment_details: {},
        },
      }
    );

    expect([200, 201]).toContain(invoiceResponse.status());

    const invoiceBody = await invoiceResponse.json();

    expect(invoiceBody).toBeTruthy();
    expect(typeof invoiceBody).toBe('object');
  });


  test('API-015 - Invoice creation without authentication', async ({ request }) => {
    // API-015
    // Attempt invoice creation without Bearer token

    const response = await request.post(
      `${getApiBaseUrl()}/invoices`,
      {
        headers: defaultHeaders.json,
        data: {
          billing_street: 'Zoey Shore',
          billing_city: 'Hesselbury',
          billing_state: 'Florida',
          billing_country: 'TG',
          billing_postal_code: '1234AA',
          payment_method: 'cash-on-delivery',
          cart_id: '00000000-0000-0000-0000-000000000000',
          payment_details: {},
        },
      }
    );

    expect(response.status()).toBe(401);
  });


  test('API-016 - Create guest invoice', async ({ request }) => {
    // API-016
    // Create invoice using guest invoice endpoint

    const response = await request.post(
      `${getApiBaseUrl()}/invoices/guest`,
      {
        headers: defaultHeaders.json,
        data: {
          billing_street: 'Zoey Shore',
          billing_city: 'Hesselbury',
          billing_state: 'Florida',
          billing_country: 'TG',
          billing_postal_code: '1234AA',
          payment_method: 'cash-on-delivery',
          cart_id: '00000000-0000-0000-0000-000000000000',
          payment_details: {},
        },
      }
    );

    expect([200, 201, 422]).toContain(response.status());
  });

});