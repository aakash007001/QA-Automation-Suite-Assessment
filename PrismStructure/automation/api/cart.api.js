/**
 * Cart API helpers.
 * Traceability: API-007 (POST /carts), API-008 (POST /carts/{id}), API-009 (GET /carts/{cartId})
 */

const {
  endpoints,
  defaultHeaders,
  authHeaders,
  defaultAddToCartQuantity,
} = require('./api-test-data');

/**
 * @param {import('@playwright/test').APIRequestContext} request
 * @param {{ accessToken?: string }} [options]
 * @returns {Promise<import('@playwright/test').APIResponse>}
 */
async function createCart(request, options = {}) {
  return request.post(endpoints.carts, {
    headers: {
      ...defaultHeaders.accept,
      ...authHeaders(options.accessToken),
    },
  });
}

/**
 * @param {import('@playwright/test').APIRequestContext} request
 * @param {string} cartId
 * @param {string} productId
 * @param {number} [quantity]
 * @param {{ accessToken?: string }} [options]
 * @returns {Promise<import('@playwright/test').APIResponse>}
 */
async function addProductToCart(
  request,
  cartId,
  productId,
  quantity = defaultAddToCartQuantity,
  options = {}
) {
  return request.post(`${endpoints.carts}/${cartId}`, {
    headers: {
      ...defaultHeaders.json,
      ...authHeaders(options.accessToken),
    },
    data: {
      product_id: productId,
      quantity,
    },
  });
}

/**
 * @param {import('@playwright/test').APIRequestContext} request
 * @param {string} cartId
 * @param {{ accessToken?: string }} [options]
 * @returns {Promise<import('@playwright/test').APIResponse>}
 */
async function getCart(request, cartId, options = {}) {
  return request.get(`${endpoints.carts}/${cartId}`, {
    headers: {
      ...defaultHeaders.accept,
      ...authHeaders(options.accessToken),
    },
  });
}

/**
 * Parse documented cart creation response (CartResponse: id).
 *
 * @param {unknown} body
 * @returns {string} cart id
 */
function extractCartId(body) {
  if (!body || typeof body !== 'object') {
    throw new Error('Create cart response body is not a JSON object.');
  }

  const { id } = /** @type {Record<string, unknown>} */ (body);

  if (typeof id !== 'string' || id.length === 0) {
    throw new Error('Create cart response missing documented id string.');
  }

  return id;
}

module.exports = {
  createCart,
  addProductToCart,
  getCart,
  extractCartId,
};
