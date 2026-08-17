# Scope & Risk Analysis — Practice Software Testing Toolshop

**Assessment:** QA AI Practical Assessment (Sprint 5)  
**AUT:** Practice Software Testing Toolshop  
**Sources:** `.Cursor/Rules/qa-assessment.mdc`, official Toolshop documentation, OpenAPI v5.0.0, live UI inspection (`scripts/inspection-output.json`), TBV execution (`scripts/tbv-execution-results*.json`), manual test cases, API scenario document

**Legend**

- **Documented** — stated in assessment rules, official docs, or OpenAPI contract
- **Verified** — confirmed via live inspection or test execution in this repository
- **TBV (To Be Validated)** — not yet fully verified; do not treat as tested

---

## 1. Application scope

| Dimension | Scope |
|-----------|-------|
| AUT | Practice Software Testing **Toolshop** (Sprint 5) |
| UI URL | `https://practicesoftwaretesting.com` |
| API URL | `https://api.practicesoftwaretesting.com` |
| Test types | **UI** and **API** |
| Framework | **Playwright**, **JavaScript** |
| Categories | **Smoke** (7 cases), **Regression** (8 cases) |
| API scenarios | **16** documented (API-001–016) |
| Coverage dimensions | Positive, negative, validation, error handling, critical E2E (guest checkout + invoice) |

---

## 2. In-scope / out-of-scope

### In-scope (Documented)

- Product discovery (home, listing, search, sort, product detail)
- Cart management (add, view, totals, navigation badge)
- Guest checkout wizard (Sign In → Guest → Billing → Payment → Confirm ×2 → Invoice)
- Checkout authentication step (invalid login negative path)
- Out-of-stock add-to-cart blocking
- API auth, products, cart, payment check, invoice endpoints per OpenAPI v5.0.0
- Assessment **double Confirm** rule for invoice finalization

### Out-of-scope (this assessment pass)

- Admin, reports, TOTP, user registration, favorites, contact forms (API and UI)
- Full pagination/sort matrix across all six sort options (REG-007 partial only)
- Logged-in checkout E2E (guest path verified; authenticated checkout TBV for full E2E)
- Exhaustive API negative/error-body coverage (documented, partially automated)
- Mobile browsers, cross-browser matrix (Chromium only for assessment automation)
- Performance, security penetration, accessibility audit

---

## 3. UI scope

| Area | In scope | Evidence |
|------|----------|----------|
| Home / catalog | Load, nav, product cards | SMK-001 (automated) |
| Product listing | Cards, search, sort controls | SMK-002, REG-006, REG-007 |
| Product detail | Description, quantity, add-to-cart | SMK-003, SMK-007 (automated) |
| Cart | Line items, totals, proceed | SMK-004 (automated) |
| Checkout wizard | Cart → Sign In → Billing → Payment | SMK-005, REG-004, REG-005 (partial) |
| Guest tab | Continue as Guest is a **tab**, not a button | REG-004 (automated), SMK-005 |
| Invoice | Double Confirm, INV- pattern | SMK-005 (automated), REG-002 (live) |
| OOS products | Disabled add-to-cart | REG-001 (live) |
| Invalid login | Error message, stay on Sign In | REG-003 (live) |
| Cart nav visibility | Hidden until item added | REG-008 (automated) |
| Payment gating | Confirm disabled until payment selected | SMK-006 (live) |

**Locator note (Verified):** Application uses `data-test` attributes, not `data-testid`.

---

## 4. API scope

Per `api-test-scenarios/api-test-scenarios.md` and OpenAPI v5.0.0:

| Area | Endpoints | Automation status |
|------|-----------|-------------------|
| Authentication | `POST /users/login`, `GET /users/me` | API-001 automated; API-002 documented |
| Products | `GET /products`, `GET /products/{productId}` | Used in flow; API-003/004 documented |
| Cart | `POST /carts`, `POST /carts/{id}`, `GET /carts/{cartId}` | API-007–009 automated |
| Payment | `POST /payment/check` | Documented (API-010+) |
| Invoice | `POST /invoices`, `POST /invoices/guest`, `GET /invoices/{invoiceId}` | Documented; not fully automated |

**Automated chain:** login → create cart → add product → get cart (`automation/tests/api/cart-flow.spec.js`).

---

## 5. Acceptance criteria

| ID | Criterion | Status |
|----|-----------|--------|
| **AC-04** | UI covers positive, negative, validation, and error-handling scenarios within smoke/regression limits | **Met** — 7 smoke + 8 regression cases |
| **AC-05** | Invoice generation requires **Confirm twice** | **Verified** — SMK-005, REG-002 |
| **AC-06** | API scenarios cover auth, cart, payment, invoice paths | **Partial** — 16 documented, 4-step chain automated |
| **AC-07** | Traceability Requirement → Risk → Case → Automation → Evidence | **Met** — see Section 13 |

---

## 6. Functional risks

| ID | Risk | Priority | Mitigation / coverage |
|----|------|----------|----------------------|
| **FR-01** | Invoice not generated if Confirm clicked only once | P1 | SMK-005 (double Confirm), REG-002 (intermediate state) — **Verified** |
| **FR-02** | Incorrect cart line totals or cart total | P1 | SMK-004 — **Automated** |
| **FR-03** | UI cart state out of sync (badge, quantity) | P1 | SMK-003, REG-008 — **Automated**; API cart sync **TBV** |
| **FR-04** | Payment method not selected → Confirm enabled incorrectly | P1 | SMK-006 — **Verified live**; SMK-005 — **Automated** |
| **FR-05** | Guest vs authenticated checkout paths diverge | P2 | SMK-005 guest E2E — **Automated**; logged-in path **TBV** |
| **FR-06** | Quantity changes not persisted in cart | P2 | SMK-004 shows quantity control — **Automated**; change persistence **TBV** |
| **FR-08** | Postcode lookup fails or incomplete address auto-fill | P2 | SMK-005 uses billing fields — **Automated** with manual postcode data |
| **FR-09** | API token expiry mid-flow breaks chained tests | P2 | API-001 login per run — **Automated**; expiry edge **TBV** |
| **FR-10** | Application unavailable | P1 | SMK-001 — **Automated** |

---

## 7. Negative / edge risks

| ID | Risk | Priority | Coverage | Tested? |
|----|------|----------|----------|---------|
| **NE-01** | Out-of-stock product added to cart | P1 | REG-001 | **Yes** (live) |
| **NE-02** | Invalid login credentials accepted | P2 | REG-003 | **Yes** (live) — message: *Invalid email or password* |
| **NE-03** | Missing billing fields allow payment step | P2 | REG-005 | **Partial** — `proceed-3` disabled; field messages **not observed** |
| **NE-09** | Premature invoice / order confirmation after single Confirm | P1 | REG-002 | **Yes** (live) |

---

## 8. Invoice-generation risks

Assessment rule: **Confirm must be performed twice.**

| ID | Risk | Coverage | Tested? |
|----|------|----------|---------|
| **IR-01** | Single Confirm shows success but does not finalize invoice | SMK-005, REG-002 | **Yes** |
| **IR-02** | Second Confirm skipped after payment success | SMK-005 negative path implied | **TBV** as dedicated case |
| **IR-03** | Billing incomplete but payment/confirm reachable | REG-005 | **Partial** — blocked at billing |
| **IR-04** | Payment method empty but Confirm enabled | SMK-006 | **Yes** (live) |
| **IR-05** | Invoice number format incorrect | SMK-005 | **Yes** — `INV-` + digits |
| **IR-06** | Order confirmation block not shown after second Confirm | SMK-005 | **Yes** — `#order-confirmation` |
| **IR-07** | Guest invoice API path differs from UI flow | API scenarios | **TBV** |
| **IR-08** | Authenticated invoice API requires bearer token | API-013+ documented | **TBV** |
| **IR-09** | Duplicate Confirm after finalization | Not in scope | **Not tested** |
| **IR-10** | Cart empty at checkout | Not in scope | **Not tested** |
| **IR-11** | Intermediate "Payment was successful" message missing | SMK-005, REG-002 | **Yes** |
| **IR-12** | API invoice creation without prior payment check | API scenarios | **TBV** |

---

## 9. Dependencies

| Dependency | Notes |
|------------|-------|
| Network access to AUT (UI + API) | Required for all execution |
| Official Sprint 5 customer credentials | API tests; env vars only |
| Node.js + npm + Playwright Chromium | Local and CI |
| Dynamic product catalog | Stock and listing order change over time |
| OpenAPI v5.0.0 contract | API expected statuses documented there |
| GitHub Actions secrets | Optional for CI API job |

---

## 10. Assumptions

| Assumption | Status |
|------------|--------|
| `data-test` is the stable locator strategy | **Verified** (inspection) |
| Continue as Guest is a **tab** | **Verified** (REG-004, SMK-005) |
| Wizard cart step label is **Cart** (title case) | **Verified** (SMK-004) |
| Cash on Delivery is a valid payment method | **Verified** (SMK-005) |
| Search filters listing by query text | **Verified** for `Pliers` (REG-006) |
| Sort Price (Low–High) orders first page ascending | **Verified** (REG-007) |
| All six sort options correct across full catalog | **TBV** |
| Empty search results behavior | **TBV** (REG-006 gap) |
| API error response body shapes for all negatives | **TBV** |
| UI cart and API cart stay synchronized | **TBV** |

---

## 11. Current gaps / ambiguities

1. **REG-007** — Only Price (Low–High) / first page verified; other sort options TBV.
2. **REG-006** — Empty-results and no-match queries not tested.
3. **REG-005** — No field-level validation message text observed.
4. **API negatives** — API-002, API-012 and others documented but not automated.
5. **Dynamic stock** — OOS/in-stock product selection must be runtime (no hard-coded product IDs in OOS tests).
6. **Authenticated checkout E2E** — Not automated; guest path is the verified critical path.
7. **CI** — API job requires secrets; full green pipeline depends on secret configuration.

---

## 12. Risk priority and mitigation

| Priority | Risks | Mitigation strategy |
|----------|-------|---------------------|
| **P1** | FR-01, FR-02, FR-03, FR-04, FR-10, NE-01, NE-09, IR-01, IR-04–IR-06, IR-11 | Smoke E2E (SMK-005), automated cart/nav cases, live REG-002 |
| **P2** | FR-05, FR-06, FR-08, FR-09, NE-02, NE-03, IR-03, IR-07–IR-08 | Manual regression + API docs; automate when credentials/stable data allow |
| **P3** | Search/sort breadth (REG-006, REG-007) | Live verification + document partial coverage honestly |

---

## 13. Traceability (Requirement → Risk → Manual Case → Automation → Evidence)

| Requirement | Risk | Manual case | Automation | Evidence |
|-------------|------|-------------|------------|----------|
| AC-05 double Confirm | FR-01, IR-01, IR-11 | SMK-005, REG-002 | `smk-005-guest-checkout.spec.js` | UI pass; TBV REG-002 JSON |
| AC-04 cart totals | FR-02 | SMK-004 | `smk-004-cart.spec.js` | UI pass |
| AC-04 cart badge | FR-03 | SMK-003, REG-008 | `smk-003-add-to-cart.spec.js`, `reg-008-cart-nav.spec.js` | UI pass |
| AC-04 guest tab | FR-05, G-04 | REG-004, SMK-005 | `reg-004-guest-tab.spec.js`, SMK-005 | UI pass; inspection JSON |
| AC-04 OOS | NE-01, DS-06 | REG-001 | — | `tbv-execution-results*.json` |
| AC-04 invalid login | NE-02, AR-01 | REG-003 | — | TBV JSON |
| AC-04 billing required | NE-03, IR-03 | REG-005 | — | TBV JSON |
| AC-04 search | BF-01 | REG-006 | — | TBV JSON |
| AC-04 sort | BF-01 | REG-007 | — | TBV JSON (partial) |
| AC-04 payment gating | FR-04, IR-04 | SMK-006 | — | TBV JSON |
| AC-04 catalog/home | FR-10, BF-01 | SMK-001, SMK-002, SMK-007 | `smk-001-home.spec.js`, etc. | UI pass |
| API auth + cart | FR-09 | API-001, 007–009 | `cart-flow.spec.js` | API pass |
| API negatives | FR-09 | API-002, 012, … | — | Documented only |

**Business flow mapping:** BF-01 Product discovery (SMK-001/002/007, REG-006/007), BF-02 Cart (SMK-003/004, REG-008), BF-03 Authentication (REG-003), BF-04 Checkout & payment (SMK-005/006, REG-005), BF-05 Invoice (SMK-005, REG-002), BF-07 Guest checkout (SMK-005, REG-004).

---

*This document is a retrospective consolidation of analysis performed during the assessment workflow. Verified behaviors are backed by repository evidence; TBV items are explicitly not claimed as tested.*
