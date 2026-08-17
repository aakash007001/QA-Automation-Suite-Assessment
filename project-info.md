# Project Info — QA AI Capability Assessment

## 1. Project Overview

This project is an AI-assisted QA assessment for the Practice Software Testing Toolshop application.

The primary focus is end-to-end ecommerce testing across UI and API layers, including product discovery, cart management, guest checkout, payment selection, invoice generation, authentication, API cart lifecycle, negative scenarios, and execution evidence.

The assessment also demonstrates how AI was used throughout the QA lifecycle for requirement analysis, risk identification, test design, test data planning, automation design, debugging, documentation, and review.

---

## 2. Primary AI Tools Used

- Cursor AI — primary development and automation environment
- ChatGPT — requirement analysis, QA strategy, test design, review, debugging assistance, and documentation support

---

## 3. Application Under Test

**Application:** Practice Software Testing — Toolshop

**UI:**
https://practicesoftwaretesting.com/

**API:**
https://api.practicesoftwaretesting.com/

**API Documentation:**
https://api.practicesoftwaretesting.com/api/documentation

### Primary Scope

- Product browsing
- Product search and sorting
- Product details
- Cart creation and management
- Quantity handling
- Guest checkout
- Billing
- Cash on Delivery payment
- Double Confirm invoice-generation flow
- Authentication
- API product and cart operations
- API negative scenarios
- Error handling
- Test execution and evidence

---

## 4. Requirement Analysis

The assessment requirements were converted into:

1. Functional requirements
2. Acceptance criteria
3. Business risks
4. Negative scenarios
5. Edge cases
6. Smoke scenarios
7. Regression scenarios
8. API scenarios
9. Automation candidates

The high-level UI acceptance criteria were interpreted around:

- User registration/login
- Product browsing
- Multiple products in cart
- Quantity update
- Guest checkout
- Cash on Delivery
- Invoice generation
- My Invoices verification

The invoice-generation requirement was specifically validated against the application's two-step Confirm behavior.

---

## 5. Test Planning and Strategy

Testing was divided into three layers:

### Manual Testing

Manual functional scenarios were created for the key business flows.

Suites:

- Smoke: 7 cases
- Regression: 8 cases

### UI Automation

Playwright was used for stable, high-value UI flows.

The UI suite uses:

- Page Object Model
- Reusable helpers
- `data-test` locators
- Dynamic product selection
- Centralized checkout actions
- Traceability comments

### API Testing

API testing was designed from the available OpenAPI contract.

Coverage includes:

- Authentication
- Bearer token handling
- Products
- Cart creation
- Add item
- Cart retrieval
- Invoice scenarios
- Negative/error scenarios

---

## 6. Manual Test Case Design

Manual scenarios were designed to include:

- Positive scenarios
- Negative scenarios
- Edge cases
- Validation scenarios
- State transitions
- Checkout behavior
- Search and sorting
- Authentication failures
- Out-of-stock behavior
- Payment state transitions

Each test case contains traceability and execution-oriented expected results.

The final manual suite contains:

- 7 Smoke cases
- 8 Regression cases

The assessment limit of 5–8 cases per type is respected.

---

## 7. Test Data Strategy

Test data was separated from test logic wherever practical.

### UI Test Data

Centralized in:

```text
automation/ui/ui-test-data.js