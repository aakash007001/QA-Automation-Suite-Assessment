/**
 * Non-sensitive API test configuration.
 * Credentials are read from environment variables only.
 */

const DEFAULT_API_BASE_URL =
  'https://api.practicesoftwaretesting.com';

const ENV_KEYS = {
  apiBaseUrl: 'TOOLSHOP_API_BASE_URL',
  userEmail: 'TOOLSHOP_USER_EMAIL',
  userPassword: 'TOOLSHOP_USER_PASSWORD',
};

const endpoints = {
  login: '/users/login',
  products: '/products',
  carts: '/carts',
};

const defaultHeaders = {
  accept: {
    Accept: 'application/json',
  },
  json: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
};

/** Default quantity for add-to-cart (API-008). */
const defaultAddToCartQuantity = 1;

/**
 * @returns {string}
 */
function getApiBaseUrl() {
  return process.env[ENV_KEYS.apiBaseUrl] || DEFAULT_API_BASE_URL;
}

/**
 * @returns {{ email: string, password: string }}
 */
function getCredentials() {
  const email = process.env[ENV_KEYS.userEmail];
  const password = process.env[ENV_KEYS.userPassword];

  if (!email || !password) {
    throw new Error(
      `Missing API credentials. Set ${ENV_KEYS.userEmail} and ${ENV_KEYS.userPassword} environment variables.`
    );
  }

  return { email, password };
}

/**
 * Build Authorization header when a bearer token is available.
 *
 * @param {string} [accessToken]
 * @returns {Record<string, string>}
 */
function authHeaders(accessToken) {
  if (!accessToken) {
    return {};
  }

  return {
    Authorization: `Bearer ${accessToken}`,
  };
}

/**
 * Alias for authentication API tests.
 *
 * @param {string} [accessToken]
 * @returns {Record<string, string>}
 */
function getAuthHeaders(accessToken) {
  return authHeaders(accessToken);
}

/**
 * Resolve a product ID from the catalog (supports API-008 precondition / API-005).
 * OpenAPI: GET /products returns PaginatedProductResponse with `data` array.
 *
 * @param {import('@playwright/test').APIRequestContext} request
 * @returns {Promise<string>}
 */
async function resolveProductId(request) {
  const response = await request.get(endpoints.products, {
    headers: defaultHeaders.accept,
  });

  if (!response.ok()) {
    throw new Error(
      `Failed to resolve product ID: GET ${endpoints.products} returned ${response.status()}`
    );
  }

  const body = await response.json();
  const products = body?.data;

  if (!Array.isArray(products) || products.length === 0) {
    throw new Error('No products available in catalog to add to cart.');
  }

  const productId = products[0]?.id;

  if (typeof productId !== 'string' || productId.length === 0) {
    throw new Error('First product in catalog has no valid string id.');
  }

  return productId;
}

module.exports = {
  ENV_KEYS,
  endpoints,
  defaultHeaders,
  defaultAddToCartQuantity,
  getApiBaseUrl,
  getCredentials,
  authHeaders,
  getAuthHeaders,
  resolveProductId,
};