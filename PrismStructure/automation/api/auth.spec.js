import { test, expect } from '@playwright/test';
import {
  API_BASE_URL,
  getAuthHeaders,
} from '../../api/api-test-data.js';
import { login, extractAccessToken } from '../../api/auth.api.js';

test.describe('Authentication API', () => {

  test('API-003 - Get current authenticated user', async ({ request }) => {
    // API-003
    // GET /users/me with a valid Bearer token

    const loginResponse = await login(request);

    expect(loginResponse.status()).toBe(200);

    const token = extractAccessToken(loginResponse);
    expect(token).toBeTruthy();

    const response = await request.get(
      `${API_BASE_URL}/users/me`,
      {
        headers: getAuthHeaders(token),
      }
    );

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body).toBeTruthy();
    expect(typeof body).toBe('object');
  });

  test('API-004 - Reject request with invalid Bearer token', async ({ request }) => {
    // API-004
    // GET /users/me with an invalid Bearer token

    const response = await request.get(
      `${API_BASE_URL}/users/me`,
      {
        headers: {
          Authorization: 'Bearer invalid-token',
          Accept: 'application/json',
        },
      }
    );

    expect(response.status()).toBe(401);
  });

});