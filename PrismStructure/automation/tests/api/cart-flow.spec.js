// @ts-check
/**
 * Chained API flow: login → create cart → add product → retrieve cart.
 *
 * Traceability:
 * - API-001: POST /users/login
 * - API-007: POST /carts
 * - API-008: POST /carts/{id}
 * - API-009: GET /carts/{cartId}
 */
const { test, expect } = require('@playwright/test');
const { login, extractAccessToken } = require('../../api/auth.api');
const { createCart, addProductToCart, getCart, extractCartId } = require('../../api/cart.api');
const { resolveProductId } = require('../../api/api-test-data');

test.describe('Cart API flow @api @smoke', () => {
  test('API-001/007/008/009: login, create cart, add product, retrieve cart', async ({
    request,
  }) => {
    // API-001 — Valid user login (OpenAPI: 200 TokenResponse)
    const loginResponse = await login(request);
    expect(loginResponse.status(), 'API-001: login HTTP status').toBe(200);

    const loginBody = await loginResponse.json();
    const accessToken = extractAccessToken(loginBody);
    expect(accessToken, 'API-001: access_token present').toBeTruthy();
    expect(typeof loginBody.token_type, 'API-001: token_type').toBe('string');
    expect(typeof loginBody.expires_in, 'API-001: expires_in').toBe('number');

    const authOptions = { accessToken };

    // API-007 — Create cart (OpenAPI: 201, body.id)
    const createCartResponse = await createCart(request, authOptions);
    expect(createCartResponse.status(), 'API-007: create cart HTTP status').toBe(201);

    const createCartBody = await createCartResponse.json();
    const cartId = extractCartId(createCartBody);
    expect(cartId, 'API-007: cart id returned').toBeTruthy();

    // Resolve product from catalog (API-008 precondition; catalog per API-005)
    const productId = await resolveProductId(request);

    // API-008 — Add product to cart (OpenAPI: 200, CartItemAddedResponse.result)
    const addItemResponse = await addProductToCart(request, cartId, productId, 1, authOptions);
    expect(addItemResponse.status(), 'API-008: add to cart HTTP status').toBe(200);

    const addItemBody = await addItemResponse.json();
    expect(addItemBody, 'API-008: add-item response body').toHaveProperty('result');
    expect(typeof addItemBody.result, 'API-008: result field type').toBe('string');
    // OpenAPI example documents "item added or updated"; exact message not asserted beyond type (TBV if wording varies).

    // API-009 — Retrieve cart (OpenAPI: 200 CartResponse.id)
    const getCartResponse = await getCart(request, cartId, authOptions);
    expect(getCartResponse.status(), 'API-009: get cart HTTP status').toBe(200);

    const cartBody = await getCartResponse.json();
    expect(cartBody, 'API-009: cart response body').toHaveProperty('id');
    expect(cartBody.id, 'API-009: retrieved cart id matches created cart id').toBe(cartId);

    // TBV: OpenAPI CartResponse documents only `id`. Line-item details are not in the contract — no assertions on cart contents.
  });
});
