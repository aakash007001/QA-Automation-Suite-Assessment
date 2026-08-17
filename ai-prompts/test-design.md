\# Test Design — AI Prompt History



\## 1. Initial Manual Test Case Design



\### Prompt / Request

Actual workflow request: create smoke and regression test cases for the Toolshop assessment based on the identified stories, requirements and risks, following the established test-case structure.



\### AI Response Summary

Manual smoke and regression scenarios were created covering:



\- Home/catalog availability

\- Product listing

\- Add to cart

\- Cart validation

\- Guest checkout

\- Double Confirm invoice generation

\- Payment gating

\- Product detail

\- Out-of-stock handling

\- Invalid login

\- Guest-tab behavior

\- Billing validation

\- Search

\- Sorting

\- Cart navigation



The suites were maintained within the required range of 5–8 cases per suite.



\### Validation Notes

The initial test cases were not treated as automatically verified. They were subsequently compared with live locator inspection and application behavior.



\---



\## 2. Strict QA Review of Manual Cases



\### Prompt / Request

Actual workflow request: perform a strict QA review of the generated manual test cases against inspection evidence and identify unsupported behavior, unstable locators, duplicate coverage, incorrect mappings and gaps.



\### AI Response Summary

The review identified several cases where the expected result exceeded the available inspection evidence.



Examples included:



\- SMK-003 fixed product examples despite dynamic stock

\- SMK-006 payment-state assumptions

\- SMK-007 overlap with add-to-cart coverage

\- REG-001 dynamic OOS behavior

\- REG-002 dependency on the double Confirm flow

\- REG-003 invalid-login outcome not yet executed

\- REG-005 billing validation not yet executed

\- REG-006 search behavior not yet executed

\- REG-007 sorting behavior not yet executed



\### Validation Notes

Unsupported claims were removed or marked To Be Validated. Test cases were revised to distinguish:



\- Verified behavior

\- To Be Validated behavior

\- Exploratory coverage

\- Dynamic test-data dependencies



\---



\## 3. Manual Test Case Refinement



\### Prompt / Request

Actual workflow request: update the manual test cases based on the strict QA review while preserving the approved smoke/regression coverage.



\### AI Response Summary

The following cases were refined:



\- SMK-003 — dynamic in-stock selection

\- SMK-006 — payment selection and Confirm state

\- SMK-007 — reduced overlap

\- REG-001 — dynamic OOS selection

\- REG-002 — first Confirm intermediate state

\- REG-003 — invalid-login outcome marked for validation

\- REG-005 — billing validation scope narrowed

\- REG-006 — search behavior separated from control presence

\- REG-007 — sorting behavior separated from option presence



Final suite counts remained:



\- Smoke: 7

\- Regression: 8



\### Validation Notes

The modified cases were reviewed for consistency between steps, expected results, traceability and available evidence.



\---



\## 4. Live TBV Execution



\### Prompt / Request

Actual workflow request: execute the remaining To Be Validated scenarios against the live Toolshop application and record the exact observed behavior.



\### AI Response Summary

The following scenarios were executed:



\- REG-001 — Out-of-stock add-to-cart

\- REG-002 — First Confirm intermediate state

\- REG-003 — Invalid login

\- REG-005 — Empty billing

\- REG-006 — Search

\- REG-007 — Sort

\- SMK-006 — Confirm before payment selection



Observed behavior included:



\- OOS Add to Cart remained disabled and cart count remained unchanged

\- First Confirm displayed `Payment was successful` while order confirmation was not displayed

\- Invalid login displayed `Invalid email or password`

\- Empty billing kept Proceed disabled and prevented payment progression

\- Search for `Pliers` reduced the visible product list to matching products

\- Price Low–High sorting changed the listing and produced ascending visible prices

\- Confirm remained disabled before payment selection and became enabled after Cash on Delivery selection



\### Validation Notes

The live results were incorporated into the manual test cases.



REG-007 remained partially covered because only Price Low–High on the first page was verified.



REG-006 remained partially covered because empty-result behavior was not exercised.



REG-005 remained partially covered because field-level validation-message behavior was not observed.



\---



\## 5. Final Manual Coverage Review



\### Prompt / Request

Reconstructed from the assessment workflow: review the final manual suite for unsupported claims, duplication, traceability and remaining coverage gaps.



\### AI Response Summary

The final manual suite contained:



\- 7 smoke cases

\- 8 regression cases



The core verified coverage included:



\- Catalog

\- Product discovery

\- Cart

\- Guest checkout

\- Double Confirm

\- Payment gating

\- OOS behavior

\- Invalid login

\- Billing progression

\- Search

\- Sorting

\- Cart navigation



\### Validation Notes

Remaining limitations were documented rather than presented as verified functionality.

