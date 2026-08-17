# Regression Test Cases — Practice Software Testing Toolshop

**AUT:** https://practicesoftwaretesting.com/ (Sprint 5)  
**Source basis:** Assessment rules, Scope & Risk Analysis, Live UI Locator Inspection, verified Playwright exploration  
**Locator note:** Application uses `data-test` attributes (not `data-testid`).

---

## REG-001 — Out-of-Stock Product Cannot Be Added to Cart

| Field | Details |
|-------|---------|
| **Test Case ID** | REG-001 |
| **Test Type** | Regression / Negative / Error Handling |
| **Module** | Product Detail / Cart |
| **Scenario** | Verify add-to-cart is blocked for out-of-stock products |
| **Objective** | Prevent checkout attempts with unavailable inventory |
| **Preconditions** | Application is reachable; at least one product displays `Out of stock` on listing (verified on live catalog) |
| **Test Data** | Dynamically select any product card on `/#/products` that displays `Out of stock` at execution time (stock status is not stable across runs) |
| **Test Steps** | 1. Open `/#/products`.<br>2. Identify a product card containing `Out of stock` text.<br>3. Open that product's detail page.<br>4. Locate **Add to cart**: `[data-test="add-to-cart"]`.<br>5. Verify the button is **disabled** (verified during inspection for an out-of-stock product). |
| **Expected Result** | **Verified (live execution 2026-08-07):** **Add to cart** (`[data-test="add-to-cart"]`) is **disabled** on the product detail page for an out-of-stock product (example: Long Nose Pliers). **Verified (live execution 2026-08-07):** Cart navigation (`[data-test="nav-cart"]`) remains absent after interaction attempt on disabled add-to-cart (count 0 before and after; no add-to-cart toast). |
| **Priority** | P1 |
| **Requirement/Risk Traceability** | AC-04 (negative); NE-01 adjacent; FR-03; Scope risk DS-06 (stock) |
| **Automation Candidate** | Yes — assert `[data-test="add-to-cart"]` is disabled on out-of-stock detail page; assert `[data-test="nav-cart"]` count unchanged after interaction (dynamically select any OOS product — do not hard-code product name) |

---

## REG-002 — Single Confirm Does Not Complete Invoice (Intermediate State)

| Field | Details |
|-------|---------|
| **Test Case ID** | REG-002 |
| **Test Type** | Regression / Negative / Critical E2E |
| **Module** | Checkout / Payment / Invoice |
| **Scenario** | Verify the intermediate checkout state after the **first** Confirm — before the second Confirm finalizes the invoice |
| **Objective** | Validate assessment **double Confirm** requirement (negative path); negative companion to SMK-005 |
| **Preconditions** | User reaches the active Payment step with valid billing and payment method selected (per SMK-005 steps 1–9) |
| **Test Data** | Same guest and billing data as SMK-005; **Cash on Delivery** |
| **Test Steps** | 1. Complete checkout through payment method selection (SMK-005 steps 1–9).<br>2. Click **Confirm** once: `[data-test="finish"]` — **first Confirm only**.<br>3. Verify **Payment was successful** is visible (verified intermediate message).<br>4. Verify **Confirm** (`[data-test="finish"]`) remains visible and enabled for a second click (verified).<br>5. Verify `#order-confirmation` is **not** visible.<br>6. Verify text `Thanks for your order` is **not** visible.<br>7. **Stop test here** — do **not** click Confirm a second time. |
| **Expected Result** | **Verified intermediate state (live execution 2026-08-07, after first Confirm only):**<br>a) **Payment was successful** is displayed.<br>b) **Confirm** (`[data-test="finish"]`) remains visible and enabled for a second click.<br>c) `#order-confirmation` is **not** displayed.<br>d) `Thanks for your order` is **not** displayed.<br><br>This case validates the pre-finalization state documented in SMK-005 before the second Confirm completes invoice generation. |
| **Priority** | P1 |
| **Requirement/Risk Traceability** | AC-05 (negative); IR-01, NE-09; assessment double Confirm rule; companion to SMK-005 |
| **Automation Candidate** | Yes — after first `[data-test="finish"]` click: assert `Payment was successful`, `finish` enabled, `#order-confirmation` hidden, no `Thanks for your order` text |

---

## REG-003 — Invalid Login Credentials Rejected

| Field | Details |
|-------|---------|
| **Test Case ID** | REG-003 |
| **Test Type** | Regression / Negative / Error Handling |
| **Module** | Authentication |
| **Scenario** | Execute invalid login submission on checkout Sign In step and record application response |
| **Objective** | Verify invalid login is rejected on checkout Sign In step and user does not advance to billing |
| **Preconditions** | Cart contains at least one item; user is on checkout Sign In step (`proceed-1` completed) |
| **Test Data** | Email: `invalid.user@example.com`; Password: `InvalidPassword123` |
| **Test Steps** | 1. Add an in-stock product and open checkout Sign In step.<br>2. On the Sign In step, locate the login form fields: `[data-test="email"]`, `[data-test="password"]`, and `[data-test="login-submit"]`.<br>3. Enter invalid email in `[data-test="email"]`.<br>4. Enter invalid password in `[data-test="password"]`.<br>5. Submit via `[data-test="login-submit"]`.<br>6. Observe and record the application response. |
| **Expected Result** | **Verified (live execution 2026-08-07):** Login form controls (`email`, `password`, `login-submit`) are present and accept input on the checkout Sign In step.<br><br>**Verified (live execution 2026-08-07):**<br>- Login is rejected for invalid credentials (`invalid.user@example.com` / `InvalidPassword123`).<br>- Error message displayed: **Invalid email or password**.<br>- User remains on checkout Sign In step (`/checkout`; Sign in tab visible).<br>- Billing step is not reached (`proceed-2-guest` not visible; billing `country` field not visible). |
| **Priority** | P2 |
| **Requirement/Risk Traceability** | AC-04 (negative, error handling); NE-02, AR-01; BF-03 Authentication |
| **Automation Candidate** | Yes — invalid login shows **Invalid email or password** and remains on Sign In step |

---

## REG-004 — Guest Fields Not Available Without Continue as Guest Tab

| Field | Details |
|-------|---------|
| **Test Case ID** | REG-004 |
| **Test Type** | Regression / Validation |
| **Module** | Checkout / Guest |
| **Scenario** | Verify guest checkout fields are not interactable until **Continue as Guest** tab is selected |
| **Objective** | Confirm correct wizard tab behavior on Sign In step |
| **Preconditions** | Cart has items; user is on checkout Sign In step |
| **Test Data** | None |
| **Test Steps** | 1. Reach Sign In step via `[data-test="proceed-1"]`.<br>2. Without selecting **Continue as Guest**, verify `[data-test="guest-email"]` is not visible/interactable (verified: fill failed until tab selected).<br>3. Select `getByRole('tab', { name: /^Continue as Guest$/i })`.<br>4. Verify `[data-test="guest-email"]`, `[data-test="guest-first-name"]`, `[data-test="guest-last-name"]`, and `[data-test="guest-submit"]` become visible. |
| **Expected Result** | Guest form fields are hidden on default Sign in tab. After selecting **Continue as Guest**, guest fields and submit control become available. |
| **Priority** | P2 |
| **Requirement/Risk Traceability** | AC-04 (validation); BF-07 Guest checkout; G-04 |
| **Automation Candidate** | Yes — visibility assertions before/after guest tab click |

---

## REG-005 — Billing Address Required Fields Block Payment Progression

| Field | Details |
|-------|---------|
| **Test Case ID** | REG-005 |
| **Test Type** | Regression / Validation / Error Handling |
| **Module** | Checkout / Billing |
| **Scenario** | Verify incomplete billing address blocks progression to Payment |
| **Objective** | Confirm empty billing prevents reaching Payment step |
| **Preconditions** | Guest checkout submitted; user is on Billing Address step (after `proceed-2-guest`) |
| **Test Data** | Guest data per SMK-005; leave billing fields empty |
| **Test Steps** | 1. Complete guest submission through `proceed-2-guest` to reach Billing Address.<br>2. Do **not** fill billing fields (`country`, `postal_code`, `house_number`, `street`, `city`, `state` — placeholders marked with `*` observed during inspection).<br>3. Observe `[data-test="proceed-3"]` (**Proceed to checkout**).<br>4. Attempt to proceed to Payment.<br>5. Record whether Payment step is reached and any validation feedback shown. |
| **Expected Result** | **Verified (live execution 2026-08-07):** Billing fields and `proceed-3` control are present on the Billing Address step with empty values (`country`, `postal_code`, `house_number`, `street`, `city`, `state` all empty).<br><br>**Verified (live execution 2026-08-07):**<br>- Progression to Payment is blocked with incomplete/empty billing (`[data-test="payment-method"]` not visible).<br>- `[data-test="proceed-3"]` is **disabled** when billing fields are empty.<br>- User remains on Billing Address step (Billing Address heading visible; Payment heading not shown).<br>- No field-level validation message text was observed on screen during this execution. |
| **Priority** | P2 |
| **Requirement/Risk Traceability** | AC-04 (validation); NE-03, IR-03; BF-04 |
| **Automation Candidate** | Yes — assert `proceed-3` disabled with empty billing; payment step not visible |

---

## REG-006 — Search Controls Available on Product Listing

| Field | Details |
|-------|---------|
| **Test Case ID** | REG-006 |
| **Test Type** | Regression / Positive |
| **Module** | Product Listing / Search |
| **Scenario** | Verify search input and submit controls are available and accept input |
| **Objective** | Confirm search UI controls exist and are interactable at input level |
| **Preconditions** | Application is reachable |
| **Test Data** | Search query `Pliers` (verified live execution example); empty-results behavior not tested |
| **Test Steps** | 1. Navigate to `/#/products`.<br>2. Verify search input is visible: `[data-test="search-query"]` / `getByPlaceholder('Search')`.<br>3. Enter sample text into the search input.<br>4. Verify submit control is visible: `[data-test="search-submit"]` / `getByRole('button', { name: 'Search' })`.<br>5. Click `[data-test="search-submit"]`.<br>6. Record any listing change observed. |
| **Expected Result** | **Verified:** Search input (`search-query`) and submit button (`search-submit`) are visible on `/#/products`. Search input accepts text entry.<br><br>**Verified (live execution 2026-08-07):**<br>- Submitting search updates the product listing (example: query `Pliers` reduced visible results from 9 to 4 product cards).<br>- Returned product names matched the query (all visible names contained `Pliers`).<br>- No empty-results message was displayed for this query during execution.<br><br>**To Be Validated:** Empty-results / no-match search behavior and any error or empty-state messaging. |
| **Priority** | P3 |
| **Requirement/Risk Traceability** | AC-04 (positive); BF-01 Product discovery |
| **Automation Candidate** | Yes — submit search and assert filtered product names contain query |

---

## REG-007 — Sort Dropdown Options Present on Listing

| Field | Details |
|-------|---------|
| **Test Case ID** | REG-007 |
| **Test Type** | Regression / Positive / Validation |
| **Module** | Product Listing / Sort |
| **Scenario** | Verify sort dropdown is present with documented options |
| **Objective** | Confirm sort UI control and option list are available for catalog browsing |
| **Preconditions** | Application is reachable |
| **Test Data** | None required for option presence check |
| **Test Steps** | 1. Navigate to `/#/products`.<br>2. Locate sort control: `[data-test="sort"]` / `getByLabel('sort')`.<br>3. Verify the following options are present (verified during inspection): `Name (A - Z)`, `Name (Z - A)`, `Price (High - Low)`, `Price (Low - High)`, `CO₂ Rating (A - E)`, `CO₂ Rating (E - A)`.<br>4. Select any option (e.g., `Price (Low - High)`).<br>5. Record any listing order change observed. |
| **Expected Result** | **Verified:** Sort control (`sort`) is visible and contains the six option labels listed above.<br><br>**Verified (live execution 2026-08-07):**<br>- Selecting **Price (Low - High)** changes the visible product listing order.<br>- Visible prices on the first results page were in ascending order after selecting **Price (Low - High)** (example first prices: `$3.55`, `$3.95`, `$4.65`, `$4.92`, `$5.55`).<br><br>**To Be Validated:** Correctness of sort order for all six sort options across full catalog/pagination. |
| **Priority** | P3 |
| **Requirement/Risk Traceability** | AC-04 (validation); BF-01 Product discovery |
| **Automation Candidate** | Yes — assert listing order/price sequence changes for selected sort option |

---

## REG-008 — Cart Navigation Not Visible Before Adding Items

| Field | Details |
|-------|---------|
| **Test Case ID** | REG-008 |
| **Test Type** | Regression / Validation |
| **Module** | Navigation / Cart |
| **Scenario** | Verify cart navigation link is absent until an item is added |
| **Objective** | Confirm cart badge visibility reflects cart state |
| **Preconditions** | Fresh browser session; no items in cart |
| **Test Data** | None |
| **Test Steps** | 1. Open `https://practicesoftwaretesting.com/` in a new session.<br>2. Check navigation for `[data-test="nav-cart"]`.<br>3. Add an in-stock product to cart (SMK-003).<br>4. Re-check navigation for `[data-test="nav-cart"]` and `[data-test="cart-quantity"]`. |
| **Expected Result** | Before add-to-cart: `[data-test="nav-cart"]` is not present (verified on home before cart add). After add-to-cart: cart link and quantity badge appear. |
| **Priority** | P3 |
| **Requirement/Risk Traceability** | AC-04 (validation); FR-03; BF-02 |
| **Automation Candidate** | Yes — `not.toBeVisible()` then `toBeVisible()` on `[data-test="nav-cart"]` |

---

**Regression test case count: 8**
