# API Test Scenarios — Practice Software Testing Toolshop

**Assessment:** QA AI Practical Assessment (Sprint 5)  
**API base URL:** `https://api.practicesoftwaretesting.com`  
**OpenAPI contract:** [Toolshop API documentation](https://api.practicesoftwaretesting.com/api/documentation) (OpenAPI **v5.0.0**)  
**Last updated:** 2026-08-07

This document defines a focused API test suite (16 scenarios) for later Playwright API automation. Expected HTTP statuses and response fields are limited to what the published OpenAPI contract documents. Anything else is marked **To Be Validated (TBV)**.

---

## 1. API Scope

| Area | Endpoints in scope | Documented success responses | Documented error responses |
|------|-------------------|------------------------------|----------------------------|
| Authentication | `POST /users/login`, `GET /users/me` | 200 (`TokenResponse`, `UserResponse`) | `GET /users/me`: 401 |
| Products | `GET /products`, `GET /products/{productId}` | 200 (`PaginatedProductResponse`, `ProductResponse`) | 404 (`ItemNotFoundResponse`) |
| Cart | `POST /carts`, `POST /carts/{id}`, `GET /carts/{cartId}` | 201 / 200 (`CartResponse`, add-item result) | 404, 422 |
| Payment | `POST /payment/check` | 200 (`PaymentResponse`) | *(none listed)* |
| Invoice | `POST /invoices`, `POST /invoices/guest`, `GET /invoices/{invoiceId}` | 200 (`InvoiceResponse`) | 401, 404, 422 |

**Out of scope for this suite:** Brands, categories, favorites, contact, reports, TOTP, user registration, invoice update/delete, and admin-only operations unless added in a future pass.

**Assessment alignment:** Covers checkout-critical paths (auth → catalog → cart → payment check → invoice) referenced in scope/risk analysis and manual smoke/regression cases (SMK-001–007, REG-001–008).

---

## 2. Authentication Strategy

1. Obtain a JWT via `POST /users/login` with `<VALID_USER_EMAIL>` / `<VALID_USER_PASSWORD>` (customer-role credentials from official Toolshop docs — store in environment variables, never in repo).
2. Pass the token on protected endpoints: `Authorization: Bearer <ACCESS_TOKEN>`.
3. OpenAPI `apiAuth` scheme: HTTP Bearer, JWT format.
4. Reuse token across dependent scenarios in the same test run where `expires_in` allows; refresh via login if expired.

**Protected endpoints used in this suite:** `GET /users/me`, `POST /invoices`, `GET /invoices/{invoiceId}`.

---

## 3. Common Headers

| Header | Value | When |
|--------|-------|------|
| `Content-Type` | `application/json` | All POST requests with a body |
| `Accept` | `application/json` | All requests |
| `Authorization` | `Bearer <ACCESS_TOKEN>` | Protected endpoints only |

No additional custom headers are required by the documented contract.

---

## 4. Test Data Strategy

| Placeholder | Source | Notes |
|-------------|--------|-------|
| `<VALID_USER_EMAIL>` | Official Toolshop test credentials (env var) | Customer role |
| `<VALID_USER_PASSWORD>` | Official Toolshop test credentials (env var) | Never commit or log |
| `<ACCESS_TOKEN>` | `POST /users/login` response `access_token` | Short-lived JWT |
| `<VALID_PRODUCT_ID>` | `GET /products` — first in-stock product `id` | Resolve at runtime |
| `<CART_ID>` | `POST /carts` response `id` | Created per test run |
| `<INVOICE_ID>` | `POST /invoices` or `/invoices/guest` response `id` | Created per test run |
| `<NON_EXISTENT_ULID>` | Fixed invalid ID, e.g. `01INVALID000000000000000000` | For 404 scenarios |
| Billing address | Static valid sample (e.g. street/city/state/country/postal from Toolshop examples) | Match `InvoiceRequest` required fields |

**Data hygiene:** Create carts/invoices in test setup; avoid relying on shared production-like data. Payment check uses `cash-on-delivery` with empty `payment_details` per `CashOnDeliveryDetails` schema unless a card scenario is added later.

---

## 5. Positive Scenarios

### API-001 — Valid user login

| Field | Value |
|-------|-------|
| **Test Case ID** | API-001 |
| **Test Scenario** | Authenticate with valid customer credentials |
| **Test Type** | API / Smoke |
| **API Method** | POST |
| **Endpoint** | `/users/login` |
| **Purpose** | Verify login returns a bearer token for downstream protected calls |
| **Preconditions** | Valid customer credentials configured in environment |
| **Request headers** | `Content-Type: application/json`, `Accept: application/json` |
| **Request body** | `{ "email": "<VALID_USER_EMAIL>", "password": "<VALID_USER_PASSWORD>" }` |
| **Steps** | 1. POST login with valid credentials. 2. Parse JSON body. |
| **Expected HTTP status** | **200** (documented) |
| **Expected response validation** | Body contains `access_token` (string), `token_type` (string), `expires_in` (integer) per `TokenResponse` |
| **Classification** | Positive |
| **Requirement / risk mapping** | REQ-AUTH-01 / RISK: blocked checkout flows without auth |
| **Test data considerations** | Credentials from env only |
| **Automation candidate** | Yes — token fixture for suite |
| **Status** | **Documented** |

---

### API-003 — Get current user profile (authenticated)

| Field | Value |
|-------|-------|
| **Test Case ID** | API-003 |
| **Test Scenario** | Retrieve authenticated user via `/users/me` |
| **Test Type** | API / Smoke |
| **API Method** | GET |
| **Endpoint** | `/users/me` |
| **Purpose** | Confirm token is accepted and user profile is returned |
| **Preconditions** | Valid `<ACCESS_TOKEN>` from API-001 |
| **Request headers** | `Accept: application/json`, `Authorization: Bearer <ACCESS_TOKEN>` |
| **Request body / parameters** | None |
| **Steps** | 1. Login (or reuse token). 2. GET `/users/me`. |
| **Expected HTTP status** | **200** (documented) |
| **Expected response validation** | Body matches `UserResponse` shape; `email` equals `<VALID_USER_EMAIL>` |
| **Classification** | Positive |
| **Requirement / risk mapping** | REQ-AUTH-02 / RISK: wrong user context in checkout |
| **Test data considerations** | Depends on API-001 token |
| **Automation candidate** | Yes |
| **Status** | **Documented** |

---

### API-005 — List products

| Field | Value |
|-------|-------|
| **Test Case ID** | API-005 |
| **Test Scenario** | Retrieve paginated product catalog |
| **Test Type** | API / Smoke |
| **API Method** | GET |
| **Endpoint** | `/products` |
| **Purpose** | Verify catalog is reachable and returns product data for cart/invoice setup |
| **Preconditions** | API is available |
| **Request headers** | `Accept: application/json` |
| **Request body / parameters** | Optional query: `page`, `per_page` (documented parameters) |
| **Steps** | 1. GET `/products`. 2. Assert pagination wrapper and at least one product. |
| **Expected HTTP status** | **200** (documented) |
| **Expected response validation** | Paginated structure with `data` array of `ProductResponse` items; each item has `id`, `name` |
| **Classification** | Positive |
| **Requirement / risk mapping** | REQ-CAT-01 / RISK: empty or broken catalog |
| **Test data considerations** | Capture `<VALID_PRODUCT_ID>` from response |
| **Automation candidate** | Yes — product ID resolver |
| **Status** | **Documented** |

---

### API-007 — Create cart

| Field | Value |
|-------|-------|
| **Test Case ID** | API-007 |
| **Test Scenario** | Create a new shopping cart |
| **Test Type** | API / Smoke |
| **API Method** | POST |
| **Endpoint** | `/carts` |
| **Purpose** | Obtain a cart ID for add-item and invoice flows |
| **Preconditions** | None |
| **Request headers** | `Accept: application/json` |
| **Request body / parameters** | Empty body (no required request schema documented) |
| **Steps** | 1. POST `/carts`. 2. Store returned cart `id`. |
| **Expected HTTP status** | **201** (documented) |
| **Expected response validation** | Body contains `id` (string) |
| **Classification** | Positive |
| **Requirement / risk mapping** | REQ-CART-01 / RISK: checkout cannot start without cart |
| **Test data considerations** | Save as `<CART_ID>` |
| **Automation candidate** | Yes — cart fixture |
| **Status** | **Documented** |

---

### API-008 — Add product to cart

| Field | Value |
|-------|-------|
| **Test Case ID** | API-008 |
| **Test Scenario** | Add a valid product with quantity to cart |
| **Test Type** | API / Regression |
| **API Method** | POST |
| **Endpoint** | `/carts/{id}` |
| **Purpose** | Populate cart before payment/invoice validation |
| **Preconditions** | `<CART_ID>` from API-007; `<VALID_PRODUCT_ID>` from API-005 |
| **Request headers** | `Content-Type: application/json`, `Accept: application/json` |
| **Request body** | `{ "product_id": "<VALID_PRODUCT_ID>", "quantity": 1 }` |
| **Steps** | 1. POST add-item to `/carts/<CART_ID>`. 2. Note response. |
| **Expected HTTP status** | **200** (documented) |
| **Expected response validation** | Body contains `result` with example value `"item added or updated"` per `CartItemAddedResponse` |
| **Classification** | Positive |
| **Requirement / risk mapping** | REQ-CART-02 / RISK: invoice created from empty cart |
| **Test data considerations** | Use in-stock product; OOS behavior is **TBV** for this endpoint |
| **Automation candidate** | Yes |
| **Status** | **Documented** (add-item message); cart line persistence **TBV** beyond GET `id` |

---

### API-009 — Retrieve cart after add-item

| Field | Value |
|-------|-------|
| **Test Case ID** | API-009 |
| **Test Scenario** | GET cart by ID after adding a product |
| **Test Type** | API / Regression |
| **API Method** | GET |
| **Endpoint** | `/carts/{cartId}` |
| **Purpose** | Confirm cart exists and is retrievable post add-item |
| **Preconditions** | API-007 and API-008 completed |
| **Request headers** | `Accept: application/json` |
| **Request body / parameters** | Path: `cartId` = `<CART_ID>` |
| **Steps** | 1. GET `/carts/<CART_ID>`. |
| **Expected HTTP status** | **200** (documented) |
| **Expected response validation** | Body contains `id` matching `<CART_ID>` per `CartResponse` |
| **Classification** | Positive |
| **Requirement / risk mapping** | REQ-CART-03 / RISK: cart state lost between steps |
| **Test data considerations** | OpenAPI `CartResponse` only documents `id`; line-item details are **TBV** |
| **Automation candidate** | Yes |
| **Status** | **Documented** (`id` only); line items **TBV** |

---

### API-011 — Valid payment check (cash on delivery)

| Field | Value |
|-------|-------|
| **Test Case ID** | API-011 |
| **Test Scenario** | Payment check with supported `cash-on-delivery` method |
| **Test Type** | API / Smoke |
| **API Method** | POST |
| **Endpoint** | `/payment/check` |
| **Purpose** | Validate payment method before invoice creation (mirrors checkout payment step) |
| **Preconditions** | None |
| **Request headers** | `Content-Type: application/json`, `Accept: application/json` |
| **Request body** | `{ "payment_method": "cash-on-delivery", "payment_details": {} }` |
| **Steps** | 1. POST `/payment/check` with CoD payload. |
| **Expected HTTP status** | **200** (documented) |
| **Expected response validation** | Body contains `message`; example documented: `"Success status"` |
| **Classification** | Positive |
| **Requirement / risk mapping** | REQ-PAY-01 / RISK: payment step blocks order completion |
| **Test data considerations** | `payment_method` enum: `bank-transfer`, `cash-on-delivery`, `credit-card`, `buy-now-pay-later`, `gift-card` |
| **Automation candidate** | Yes |
| **Status** | **Documented** |

---

### API-013 — Create and retrieve authenticated invoice

| Field | Value |
|-------|-------|
| **Test Case ID** | API-013 |
| **Test Scenario** | Create invoice for authenticated user, then retrieve it by ID |
| **Test Type** | API / Regression |
| **API Method** | POST, then GET |
| **Endpoint** | `/invoices`, then `/invoices/{invoiceId}` |
| **Purpose** | End-to-end API checkout and invoice persistence verification |
| **Preconditions** | `<ACCESS_TOKEN>`; cart with items (`<CART_ID>`); payment method validated (API-011 optional pre-step) |
| **Request headers** | `Content-Type: application/json`, `Accept: application/json`, `Authorization: Bearer <ACCESS_TOKEN>` |
| **Request body** | POST: `{ "billing_street": "<BILLING_STREET>", "billing_city": "<BILLING_CITY>", "billing_state": "<BILLING_STATE>", "billing_country": "<BILLING_COUNTRY>", "billing_postal_code": "<BILLING_POSTAL_CODE>", "payment_method": "cash-on-delivery", "payment_details": {}, "cart_id": "<CART_ID>" }` |
| **Steps** | 1. Ensure cart has items. 2. POST `/invoices` with all required `InvoiceRequest` fields. 3. Store `id` as `<INVOICE_ID>`. 4. GET `/invoices/<INVOICE_ID>`. |
| **Expected HTTP status** | **200** for POST and GET (documented) |
| **Expected response validation** | POST: `InvoiceResponse` with `id`, `invoice_number` (e.g. `INV-…`), `status` (example `COMPLETED`). GET: same `id` and `invoice_number` returned |
| **Classification** | Positive |
| **Requirement / risk mapping** | REQ-INV-01, REQ-INV-02 / RISK: invoice not created or not retrievable |
| **Test data considerations** | All eight required `InvoiceRequest` fields must be present |
| **Automation candidate** | Yes — full checkout + retrieval chain |
| **Status** | **Documented** (core fields); UI double-Confirm is UI-only **TBV** for API |

---

### API-016 — Create guest invoice (valid payload)

| Field | Value |
|-------|-------|
| **Test Case ID** | API-016 |
| **Test Scenario** | Guest checkout invoice without authentication |
| **Test Type** | API / Regression |
| **API Method** | POST |
| **Endpoint** | `/invoices/guest` |
| **Purpose** | Cover guest checkout path (manual REG/SMK guest flow) |
| **Preconditions** | Fresh `<CART_ID>` with items (API-007 + API-008) |
| **Request headers** | `Content-Type: application/json`, `Accept: application/json` |
| **Request body** | `InvoiceRequest` fields plus `guest_email`, `guest_first_name`, `guest_last_name` |
| **Steps** | 1. Create cart with items. 2. POST `/invoices/guest` with guest + billing + payment fields. |
| **Expected HTTP status** | **200** (documented) |
| **Expected response validation** | `InvoiceResponse` with `id` and `invoice_number` |
| **Classification** | Positive |
| **Requirement / risk mapping** | REQ-INV-03 / RISK: guest users cannot complete purchase |
| **Test data considerations** | No Bearer token; use disposable guest email placeholder |
| **Automation candidate** | Yes |
| **Status** | **Documented** |

---

## 6. Negative / Validation Scenarios

### API-002 — Invalid login credentials

| Field | Value |
|-------|-------|
| **Test Case ID** | API-002 |
| **Test Scenario** | Login with wrong password |
| **Test Type** | API / Regression |
| **API Method** | POST |
| **Endpoint** | `/users/login` |
| **Purpose** | Ensure invalid credentials are rejected |
| **Preconditions** | Known valid email, incorrect password |
| **Request headers** | `Content-Type: application/json`, `Accept: application/json` |
| **Request body** | `{ "email": "<VALID_USER_EMAIL>", "password": "<INVALID_PASSWORD>" }` |
| **Steps** | 1. POST login with invalid password. 2. Record status and body. |
| **Expected HTTP status** | **TBV** — OpenAPI lists only **200** for `/users/login`; no error response documented |
| **Expected response validation** | **TBV** — do not assert specific `message` until confirmed via live call |
| **Classification** | Negative |
| **Requirement / risk mapping** | REQ-AUTH-03 / RISK: unauthorized access |
| **Test data considerations** | Use obviously invalid password placeholder |
| **Automation candidate** | Yes (after TBV baseline) |
| **Status** | **To Be Validated** |

---

### API-004 — Missing or invalid Bearer token on protected endpoint

| Field | Value |
|-------|-------|
| **Test Case ID** | API-004 |
| **Test Scenario** | Reject `GET /users/me` when Bearer token is missing or invalid |
| **Test Type** | API / Smoke |
| **API Method** | GET |
| **Endpoint** | `/users/me` |
| **Purpose** | Verify protected resources require a valid JWT |
| **Preconditions** | None |
| **Request headers** | **Variant A:** `Accept: application/json` only. **Variant B:** `Accept: application/json`, `Authorization: Bearer invalid.token.value` |
| **Request body / parameters** | None |
| **Steps** | 1. GET `/users/me` without `Authorization` (Variant A). 2. GET `/users/me` with malformed Bearer token (Variant B). |
| **Expected HTTP status** | **401** for both variants (documented) |
| **Expected response validation** | Body contains `message`; example documented: `"Unauthorized"` per `UnauthorizedResponse` |
| **Classification** | Negative |
| **Requirement / risk mapping** | REQ-AUTH-04 / RISK: data exposure / token forgery |
| **Test data considerations** | Same pattern applies to `POST /invoices` and `GET /invoices/{invoiceId}` (see API-015) |
| **Automation candidate** | Yes — parameterized (missing vs invalid token) |
| **Status** | **Documented** |

---

### API-006 — Non-existent product ID

| Field | Value |
|-------|-------|
| **Test Case ID** | API-006 |
| **Test Scenario** | GET product by invalid ID |
| **Test Type** | API / Regression |
| **API Method** | GET |
| **Endpoint** | `/products/{productId}` |
| **Purpose** | Verify 404 for unknown product |
| **Preconditions** | None |
| **Request headers** | `Accept: application/json` |
| **Request body / parameters** | Path: `productId` = `<NON_EXISTENT_ULID>` |
| **Steps** | 1. GET `/products/<NON_EXISTENT_ULID>`. |
| **Expected HTTP status** | **404** (documented) |
| **Expected response validation** | `ItemNotFoundResponse` (body structure minimally specified in contract) |
| **Classification** | Negative |
| **Requirement / risk mapping** | REQ-CAT-02 / RISK: bad product references in cart |
| **Test data considerations** | Use ULID-format invalid ID |
| **Automation candidate** | Yes |
| **Status** | **Documented** (404); response body detail **TBV** |

---

### API-010 — Non-existent cart ID

| Field | Value |
|-------|-------|
| **Test Case ID** | API-010 |
| **Test Scenario** | GET cart with invalid cart ID |
| **Test Type** | API / Regression |
| **API Method** | GET |
| **Endpoint** | `/carts/{cartId}` |
| **Purpose** | Verify unknown cart returns not found |
| **Preconditions** | None |
| **Request headers** | `Accept: application/json` |
| **Request body / parameters** | Path: `cartId` = `<NON_EXISTENT_ULID>` |
| **Steps** | 1. GET `/carts/<NON_EXISTENT_ULID>`. |
| **Expected HTTP status** | **404** (documented) |
| **Expected response validation** | `ItemNotFoundResponse` |
| **Classification** | Negative |
| **Requirement / risk mapping** | REQ-CART-04 / RISK: stale cart references |
| **Test data considerations** | ID never created in test env |
| **Automation candidate** | Yes |
| **Status** | **Documented** |

---

### API-012 — Invalid payment method value

| Field | Value |
|-------|-------|
| **Test Case ID** | API-012 |
| **Test Scenario** | Payment check with unsupported `payment_method` |
| **Test Type** | API / Regression |
| **API Method** | POST |
| **Endpoint** | `/payment/check` |
| **Purpose** | Validate rejection of invalid payment method |
| **Preconditions** | None |
| **Request headers** | `Content-Type: application/json`, `Accept: application/json` |
| **Request body** | `{ "payment_method": "invalid-method", "payment_details": {} }` |
| **Steps** | 1. POST `/payment/check` with enum violation. |
| **Expected HTTP status** | **TBV** — contract documents only **200** for `/payment/check` |
| **Expected response validation** | **TBV** |
| **Classification** | Negative |
| **Requirement / risk mapping** | REQ-PAY-02 / RISK: invalid payment accepted |
| **Test data considerations** | Value outside documented enum |
| **Automation candidate** | Yes (after TBV) |
| **Status** | **To Be Validated** |

---

### API-014 — Create invoice with missing required field

| Field | Value |
|-------|-------|
| **Test Case ID** | API-014 |
| **Test Scenario** | POST `/invoices` omitting required `billing_city` |
| **Test Type** | API / Regression |
| **API Method** | POST |
| **Endpoint** | `/invoices` |
| **Purpose** | Verify server-side validation of `InvoiceRequest` |
| **Preconditions** | Valid `<ACCESS_TOKEN>`; valid `<CART_ID>` |
| **Request headers** | `Content-Type: application/json`, `Accept: application/json`, `Authorization: Bearer <ACCESS_TOKEN>` |
| **Request body** | Valid invoice payload **without** `billing_city` (other required fields present) |
| **Steps** | 1. POST incomplete invoice body. |
| **Expected HTTP status** | **422** (documented) |
| **Expected response validation** | `UnprocessableEntityResponse` — contract does not specify field-level error messages; assert status only unless TBV exploration adds schema |
| **Classification** | Negative |
| **Requirement / risk mapping** | REQ-INV-04 / RISK: orders with incomplete billing |
| **Test data considerations** | Omit one of eight required fields at a time |
| **Automation candidate** | Yes |
| **Status** | **Documented** (422); error body detail **TBV** |

---

### API-015 — Create invoice without authentication

| Field | Value |
|-------|-------|
| **Test Case ID** | API-015 |
| **Test Scenario** | POST `/invoices` without Bearer token |
| **Test Type** | API / Smoke |
| **API Method** | POST |
| **Endpoint** | `/invoices` |
| **Purpose** | Verify authenticated invoice endpoint rejects anonymous calls |
| **Preconditions** | Valid cart with items |
| **Request headers** | `Content-Type: application/json`, `Accept: application/json` (no `Authorization`) |
| **Request body** | Complete valid `InvoiceRequest` |
| **Steps** | 1. POST `/invoices` without token. |
| **Expected HTTP status** | **401** (documented) |
| **Expected response validation** | `UnauthorizedResponse` — `message` example `"Unauthorized"` |
| **Classification** | Negative |
| **Requirement / risk mapping** | REQ-INV-05 / RISK: unauthorized invoice creation |
| **Test data considerations** | Contrast with API-016 guest path |
| **Automation candidate** | Yes |
| **Status** | **Documented** |

---

## 7. Traceability: Requirement → Risk → API Test Case

| Requirement ID | Risk summary | API test cases |
|----------------|--------------|----------------|
| REQ-AUTH-01 | Cannot obtain token | API-001 |
| REQ-AUTH-02 | Token not honored | API-003 |
| REQ-AUTH-03 | Weak credential rejection | API-002 (TBV) |
| REQ-AUTH-04 | Unauthenticated access | API-004, API-015 |
| REQ-CAT-01 | Catalog unavailable | API-005 |
| REQ-CAT-02 | Invalid product handling | API-006 |
| REQ-CART-01 | Cart creation fails | API-007 |
| REQ-CART-02 | Items not added | API-008 |
| REQ-CART-03 | Cart state inconsistent | API-009 |
| REQ-CART-04 | Unknown cart handling | API-010 |
| REQ-PAY-01 | Valid payment not accepted | API-011 |
| REQ-PAY-02 | Invalid payment accepted | API-012 (TBV) |
| REQ-INV-01 | Invoice not created (auth) | API-013 |
| REQ-INV-02 | Invoice not retrievable | API-013 |
| REQ-INV-03 | Guest invoice fails | API-016 |
| REQ-INV-04 | Validation bypass | API-014 |
| REQ-INV-05 | Auth bypass on invoice | API-015 |

**Manual test alignment (representative):** SMK-001/002 → API-005/006; SMK-003/004 → API-007–009; SMK-005/006 → API-011; SMK-005/REG-002 → API-013/016; REG-003 → API-014 (API error vs UI validation TBV).

---

## 8. API Automation Opportunities

| Priority | Scenario IDs | Playwright pattern |
|----------|--------------|-------------------|
| P0 — Smoke chain | API-001 → 003 → 005 → 007 → 008 → 011 | `request` fixture, env-based credentials, shared `storageState` not needed for API |
| P1 — Checkout E2E | API-013 | Depends on cart fixture; assert `invoice_number` regex `INV-` |
| P1 — Guest path | API-016 | No auth header; parallel to UI guest wizard |
| P2 — Negative guards | API-004, API-006, API-010, API-014, API-015 | Parameterized status assertions |
| P3 — Post-TBV | API-002, API-012 | Add after exploratory API call records baseline |

**Suggested structure (future):** `tests/api/auth.spec.js`, `products.spec.js`, `cart.spec.js`, `payment.spec.js`, `invoice.spec.js`; helpers for `login()`, `createCartWithProduct()`, `buildInvoicePayload()`.

**Config:** `baseURL: 'https://api.practicesoftwaretesting.com'` in `playwright.config.js`; credentials via `process.env.TOOLSHOP_USER_EMAIL` / `TOOLSHOP_USER_PASSWORD`.

---

## 9. API Gaps / To Be Validated

| # | Gap | Affected scenarios | Action |
|---|-----|-------------------|--------|
| 1 | `/users/login` documents only **200** — no error response for invalid credentials | API-002 | Live POST; record actual status/body; update doc |
| 2 | `/payment/check` documents only **200** — no 422/401 for bad payload | API-012 | Live POST with invalid enum and incomplete body |
| 3 | `CartResponse` schema lists only `id` — line items not in contract | API-009 | Compare live GET response; extend validation if fields exist |
| 4 | `UnprocessableEntityResponse` body not fully specified | API-014 | Capture 422 body; document field errors if stable |
| 5 | `ItemNotFoundResponse` body not fully specified | API-006, API-010 | Capture 404 body shape |
| 6 | Add-to-cart with OOS / invalid `product_id` — 404 vs 422 behavior | API-008 (negative variant) | Optional future scenario after TBV |
| 7 | Credit-card `payment_details` required sub-fields for `/payment/check` and `/invoices` | Future | TBV against `CreditCardDetails` schema |
| 8 | Invoice creation with empty cart | Future | Contract lists 404 for invoice — TBV which condition triggers it |
| 9 | UI double-Confirm on payment (`finish` × 2) | N/A for API | UI-only; API single POST creates invoice |
| 10 | Rate limiting / CORS | Out of scope | Not in OpenAPI |

---

## Scenario Index

| ID | Title | Type | Status |
|----|-------|------|--------|
| API-001 | Valid user login | Positive | Documented |
| API-002 | Invalid login credentials | Negative | TBV |
| API-003 | GET /users/me (authenticated) | Positive | Documented |
| API-004 | Missing or invalid Bearer token | Negative | Documented |
| API-005 | List products | Positive | Documented |
| API-006 | Non-existent product ID | Negative | Documented |
| API-007 | Create cart | Positive | Documented |
| API-008 | Add product to cart | Positive | Documented |
| API-009 | Retrieve cart | Positive | Documented (+ line items TBV) |
| API-010 | Non-existent cart ID | Negative | Documented |
| API-011 | Valid payment check | Positive | Documented |
| API-012 | Invalid payment method | Negative | TBV |
| API-013 | Create and retrieve authenticated invoice | Positive | Documented |
| API-014 | Missing required invoice field | Negative | Documented (+ body TBV) |
| API-015 | Invoice without authentication | Negative | Documented |
| API-016 | Create guest invoice | Positive | Documented |

**Total scenarios:** 16 (9 positive, 7 negative).

---

*Self-review (2026-08-07): All documented HTTP statuses trace to OpenAPI v5.0.0. No secrets or real passwords in this file. Scenarios are independent enough for Playwright `request` context with chained fixtures. TBV items explicitly flagged where contract is silent.*
