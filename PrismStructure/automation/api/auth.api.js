/**
 * Authentication API helpers.
 * Traceability: API-001 (POST /users/login)
 */

const { endpoints, defaultHeaders, getCredentials } = require('./api-test-data');

/**
 * Log in and return the raw Playwright API response.
 * Caller is responsible for status/body assertions (OpenAPI: 200 TokenResponse).
 *
 * @param {import('@playwright/test').APIRequestContext} request
 * @returns {Promise<import('@playwright/test').APIResponse>}
 */
async function login(request) {
  const { email, password } = getCredentials();

  return request.post(endpoints.login, {
    headers: defaultHeaders.json,
    data: { email, password },
  });
}

/**
 * Parse and validate documented TokenResponse fields from a login response body.
 * OpenAPI TokenResponse: access_token, token_type, expires_in.
 *
 * @param {unknown} body
 * @returns {string} access_token
 */
function extractAccessToken(body) {
  if (!body || typeof body !== 'object') {
    throw new Error('Login response body is not a JSON object.');
  }

  const { access_token, token_type, expires_in } = /** @type {Record<string, unknown>} */ (body);

  if (typeof access_token !== 'string' || access_token.length === 0) {
    throw new Error('Login response missing documented access_token string.');
  }
  if (typeof token_type !== 'string') {
    throw new Error('Login response missing documented token_type string.');
  }
  if (typeof expires_in !== 'number') {
    throw new Error('Login response missing documented expires_in number.');
  }

  return access_token;
}

module.exports = {
  login,
  extractAccessToken,
};
