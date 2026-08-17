# Smoke Test Cases — Practice Software Testing Toolshop

**AUT:** https://practicesoftwaretesting.com/ (Sprint 5)  
**Source basis:** Assessment rules, Scope & Risk Analysis, Live UI Locator Inspection, verified Playwright exploration  
**Locator note:** Application uses `data-test` attributes (not `data-testid`).

---

## SMK-001 — Home Page Loads with Product Catalog

| Field | Details |
|-------|---------|
| **Test Case ID** | SMK-001 |
| **Test Type** | Smoke / Positive |
| **Module** | Home / Catalog |
| **Scenario** | Verify the application home page loads and displays the product catalog |
| **Objective** | Confirm AUT availability and that users can reach the primary shopping entry point |
| **Preconditions** | Browser available; network access to `https://practicesoftwaretesting.com/` |
| **Test Data** | None |
| **Test Steps** | 1. Navigate to `https://practicesoftwaretesting.com/`.<br>2. Wait for the page to finish loading.<br>3. Verify the page title contains `Toolshop`.<br>4. Verify the navigation bar is visible using `[data-test="nav-home"]`.<br>5. Verify at least one product card is visible using `a.card[data-test^="product-"]`.<br>6. Verify at least one product name is visible using `[data-test="product-name"]`. |
| **Expected Result** | Home page loads successfully. Page title is `Practice Software Testing - Toolshop - v5.0` (verified during inspection). Navigation and product catalog grid are displayed. |
| **Priority** | P1 |
| **Requirement/Risk Traceability** | AC-04 (positive); FR-10 availability; BF-01 Product discovery |
| **Automation Candidate** | Yes — `page.goto('/')`, `toHaveTitle`, `locator('[data-test="nav-home"]')`, `locator('a.card[data-test^="product-"]')` |

---

## SMK-002 — Product Listing Page Is Accessible

| Field | Details |
|-------|---------|
| **Test Case ID** | SMK-002 |
| **Test Type** | Smoke / Positive |
| **Module** | Product Listing |
| **Scenario** | Verify the dedicated products listing route displays products with sort and search controls |
| **Objective** | Confirm users can browse the full product listing view |
| **Preconditions** | Application is reachable |
| **Test Data** | None |
| **Test Steps** | 1. Navigate to `https://practicesoftwaretesting.com/#/products`.<br>2. Verify at least one product card link is visible: `a.card[data-test^="product-"]`.<br>3. Verify a product name is displayed: `[data-test="product-name"]`.<br>4. Verify a product price is displayed: `[data-test="product-price"]`.<br>5. Verify the search input is visible: `[data-test="search-query"]` or `getByPlaceholder('Search')`.<br>6. Verify the sort control is visible: `[data-test="sort"]` or `getByLabel('sort')`. |
| **Expected Result** | Products listing page loads at `/#/products`. Product cards, names, prices, search, and sort controls are visible. |
| **Priority** | P1 |
| **Requirement/Risk Traceability** | AC-04 (positive); BF-01 Product discovery |
| **Automation Candidate** | Yes — direct navigation + visibility assertions on stable `data-test` locators |

---

## SMK-003 — Add In-Stock Product to Cart

| Field | Details |
|-------|---------|
| **Test Case ID** | SMK-003 |
| **Test Type** | Smoke / Positive |
| **Module** | Product Detail / Cart |
| **Scenario** | Add an in-stock product to the cart from the product detail page |
| **Objective** | Verify core add-to-cart functionality for a purchasable product |
| **Preconditions** | Application is reachable; at least one in-stock product exists in the catalog |
| **Test Data** | Dynamically select any product card on `/#/products` that does **not** display `Out of stock` at execution time (stock status is not stable across runs) |
| **Test Steps** | 1. Open `/#/products`.<br>2. Select the first product card that does **not** contain `Out of stock`: `a.card[data-test^="product-"]` filtered by visible card text.<br>3. On the product detail page, verify the product name heading: `h1[data-test="product-name"]`.<br>4. Verify **Add to cart** is enabled: `[data-test="add-to-cart"]` / `getByRole('button', { name: 'Add to cart' })`.<br>5. Click **Add to cart**.<br>6. Verify success feedback: `getByRole('alert', { name: 'Product added to shopping cart.' })` (verified message).<br>7. Verify cart badge appears/updates: `[data-test="nav-cart"]` and/or `[data-test="cart-quantity"]`. |
| **Expected Result** | Product is added to cart. Toast/alert shows **Product added to shopping cart.** Cart navigation badge reflects item count (e.g., `1`). |
| **Priority** | P1 |
| **Requirement/Risk Traceability** | AC-04 (positive E2E prerequisite); FR-03; BF-02 Cart management |
| **Automation Candidate** | Yes — filter in-stock card, click `[data-test="add-to-cart"]`, assert alert and cart badge |

---

## SMK-004 — Cart Displays Line Item and Total

| Field | Details |
|-------|---------|
| **Test Case ID** | SMK-004 |
| **Test Type** | Smoke / Positive / Validation |
| **Module** | Cart |
| **Scenario** | Verify cart page shows added product, quantity, line price, and cart total |
| **Objective** | Confirm cart state is correctly presented before checkout |
| **Preconditions** | SMK-003 completed (cart contains at least one item) |
| **Test Data** | Same in-stock product used in SMK-003 |
| **Test Steps** | 1. Click cart navigation: `[data-test="nav-cart"]` / `getByRole('link', { name: 'cart' })`.<br>2. Verify URL is `/checkout` and wizard shows step **Cart** (title case; text visible in page).<br>3. Verify line item title: `[data-test="product-title"]`.<br>4. Verify quantity input: `[data-test="product-quantity"]`.<br>5. Verify line price: `[data-test="line-price"]`.<br>6. Verify cart total: `[data-test="cart-total"]`.<br>7. Verify **Proceed to checkout** is enabled: `[data-test="proceed-1"]`. |
| **Expected Result** | Cart page lists the added product with quantity, line price, and total. **Proceed to checkout** (`proceed-1`) is visible and enabled. |
| **Priority** | P1 |
| **Requirement/Risk Traceability** | AC-04 (validation); FR-02, FR-03; BF-02 |
| **Automation Candidate** | Yes — cart page assertions on `product-title`, `line-price`, `cart-total`, `proceed-1` |

---

## SMK-005 — Guest Checkout E2E with Double Confirm (Invoice Generation)

| Field | Details |
|-------|---------|
| **Test Case ID** | SMK-005 |
| **Test Type** | Smoke / Positive / Critical E2E |
| **Module** | Checkout / Payment / Invoice |
| **Scenario** | Complete guest checkout and generate an invoice by clicking **Confirm** twice |
| **Objective** | Verify the full verified checkout path and the assessment **double Confirm** requirement |
| **Preconditions** | SMK-004 completed (cart has one in-stock item) |
| **Test Data** | Guest email: `guest.test@example.com`; First name: `Test`; Last name: `Guest`; Country/postcode/house number for billing lookup; Payment method: **Cash on Delivery** (verified option) |
| **Test Steps** | 1. On cart page, click `[data-test="proceed-1"]` (**Proceed to checkout**).<br>2. On Sign In step, select `getByRole('tab', { name: /^Continue as Guest$/i })`.<br>3. Fill `[data-test="guest-email"]`, `[data-test="guest-first-name"]`, `[data-test="guest-last-name"]`.<br>4. Submit guest form: `[data-test="guest-submit"]`.<br>5. Verify guest summary text containing `Continuing as guest:` (verified during inspection).<br>6. Click `[data-test="proceed-2-guest"]`.<br>7. On Billing Address step, select country via `[data-test="country"]`, enter `[data-test="postal_code"]` and `[data-test="house_number"]`; complete `[data-test="street"]`, `[data-test="city"]`, `[data-test="state"]` if not auto-filled by postcode lookup.<br>8. Click `[data-test="proceed-3"]`.<br>9. On Payment step, select **Cash on Delivery** via `[data-test="payment-method"]`.<br>10. Click **Confirm** (`[data-test="finish"]`) — **first Confirm**.<br>11. Verify message **Payment was successful** is displayed (verified).<br>12. Verify **Confirm** (`[data-test="finish"]`) remains visible and enabled.<br>13. Click **Confirm** (`[data-test="finish"]`) — **second Confirm**.<br>14. Verify order confirmation container `#order-confirmation` is displayed.<br>15. Verify message matches pattern: `Thanks for your order! Your invoice number is INV-` followed by digits (verified format). |
| **Expected Result** | After first Confirm: **Payment was successful** shown; invoice not yet finalized. After second Confirm: confirmation block `#order-confirmation` displays **Thanks for your order! Your invoice number is INV-XXXXXXXX.** |
| **Priority** | P1 |
| **Requirement/Risk Traceability** | AC-05 (double Confirm); IR-01, IR-11; BF-05 Invoice generation; BF-07 Guest checkout |
| **Automation Candidate** | Yes — highest-priority E2E; use wizard `proceed-*` and `finish` locators |

---

## SMK-006 — Payment Method Selection Enables Confirm Button

| Field | Details |
|-------|---------|
| **Test Case ID** | SMK-006 |
| **Test Type** | Smoke / Validation |
| **Module** | Checkout / Payment |
| **Scenario** | Verify **Confirm** becomes enabled after a payment method is selected on the active Payment step |
| **Objective** | Confirm verified payment-step readiness before order confirmation |
| **Preconditions** | User has reached the active Payment step (step 4) with billing completed per SMK-005 steps 1–8; **do not** click Confirm yet |
| **Test Data** | Valid billing address (same as SMK-005 steps 7–8); payment method: **Cash on Delivery** (verified option) |
| **Test Steps** | 1. Navigate to the active Payment step per SMK-005 steps 1–8 without selecting a payment method or confirming.<br>2. Verify the payment method control is visible: `[data-test="payment-method"]` / `getByLabel('Payment Method')`.<br>3. Observe **Confirm**: `[data-test="finish"]` on the active Payment step.<br>4. Select **Cash on Delivery** from `[data-test="payment-method"]`.<br>5. Verify **Confirm** (`[data-test="finish"]`) is visible and enabled (verified during inspection after payment selection). |
| **Expected Result** | **Verified (live execution 2026-08-07):** On the active Payment step with billing completed, **Confirm** (`[data-test="finish"]`) is **disabled** before a payment method is selected (`payment-method` value empty). After selecting **Cash on Delivery**, **Confirm** becomes **enabled** and visible. |
| **Priority** | P2 |
| **Requirement/Risk Traceability** | AC-04 (validation); FR-04; BF-04 Checkout & payment |
| **Automation Candidate** | Yes — on active Payment step: assert `finish` disabled before `selectOption`, enabled after Cash on Delivery |

---

## SMK-007 — Product Detail Page Displays Unique Detail Content

| Field | Details |
|-------|---------|
| **Test Case ID** | SMK-007 |
| **Test Type** | Smoke / Positive |
| **Module** | Product Detail |
| **Scenario** | Verify product detail page exposes description, quantity controls, and route pattern not covered by SMK-003 |
| **Objective** | Confirm product detail view provides supplementary purchase context beyond add-to-cart |
| **Preconditions** | Application is reachable |
| **Test Data** | Any product card from `/#/products` (in-stock or out-of-stock — this case does not exercise add-to-cart) |
| **Test Steps** | 1. From `/#/products`, open any product card: `a.card[data-test^="product-"]`.<br>2. Verify URL matches `/product/{id}` pattern (verified during inspection).<br>3. Verify product description is displayed: `[data-test="product-description"]` / `#description`.<br>4. Verify quantity input is displayed: `[data-test="quantity"]` / `getByLabel('Quantity')`.<br>5. Verify quantity adjustment controls: `[data-test="decrease-quantity"]` / `getByLabel('Decrease quantity')` and `[data-test="increase-quantity"]` / `getByLabel('Increase quantity')`. |
| **Expected Result** | Product detail page loads at `/product/{id}`. Description, quantity input, and increase/decrease controls are visible. *(Product name and add-to-cart are covered by SMK-003.)* |
| **Priority** | P2 |
| **Requirement/Risk Traceability** | AC-04 (positive); BF-01 Product discovery |
| **Automation Candidate** | Yes — URL pattern, `#description`, `[data-test="quantity"]`, decrease/increase quantity locators |

---

**Smoke test case count: 7**
