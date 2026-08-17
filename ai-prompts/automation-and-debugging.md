\# Automation \& Debugging — AI Prompt History



\## 1. UI Automation Planning



\### Prompt / Request

Reconstructed from the automation workflow: implement Playwright UI automation for the approved smoke/regression scenarios using Page Object Model and verified `data-test` locators.



\### AI Response Summary

A reusable UI automation structure was implemented with:



\- BasePage

\- HomePage

\- ProductListingPage

\- ProductDetailPage

\- CartPage

\- CheckoutPage

\- UI test data

\- Dynamic product helper



Automation was mapped to the approved manual scenarios.



\### Validation Notes

The application was inspected before relying on locators. The Playwright project was configured to use:



`data-test`



as the Playwright test ID attribute.



\---



\## 2. Dynamic Product Handling



\### Prompt / Request

Actual workflow requirement: avoid hard-coded product examples because product stock changes dynamically between runs.



\### AI Response Summary

A product helper was implemented to:



1\. Identify candidate products from the listing

2\. Navigate to the product detail page

3\. Verify that Add to Cart is enabled

4\. Use the verified in-stock product for the test



\### Validation Notes

This approach was used instead of depending on a fixed product name.



The same dynamic-stock concern was retained in the documented test-data and risk sections.



\---



\## 3. Guest Checkout and Double Confirm



\### Prompt / Request

Actual workflow requirement: automate the critical guest checkout flow and preserve the application's double Confirm invoice-generation behavior.



\### AI Response Summary

The CheckoutPage centralized the checkout flow including:



\- Guest selection

\- Guest information

\- Billing information

\- Payment selection

\- First Confirm

\- Second Confirm

\- Order confirmation

\- Invoice number verification



The first Confirm was verified through the intermediate `Payment was successful` state and the second Confirm through the order-confirmation page.



\### Validation Notes

The double Confirm behavior was preserved as a critical assessment requirement.



\---



\## 4. UI Automation Execution



\### Prompt / Request

Reconstructed from execution workflow: execute the implemented UI automation suite and verify failures, locators and test stability.



\### AI Response Summary

The UI automation suite was executed with Chromium.



Result:



`8 passed`



The suite covered:



\- SMK-001

\- SMK-002

\- SMK-003

\- SMK-004

\- SMK-005

\- SMK-007

\- REG-004

\- REG-008



\### Validation Notes

No XPath locators were required in the automation suite. Dynamic stock handling was retained.



\---



\## 5. API Automation Planning



\### Prompt / Request

Reconstructed from the API automation workflow: implement Playwright API automation using reusable authentication and cart helpers with environment-based credentials and contract-based assertions.



\### AI Response Summary

The API automation structure included:



\- API test data

\- Authentication helper

\- Cart helper

\- Chained API test



The implemented flow was:



`POST /users/login`

→ obtain access token

→ `POST /carts`

→ resolve product

→ add product to cart

→ `GET /carts/{cartId}`



\### Validation Notes

Credentials were provided through environment variables rather than source code.



Contract-supported status and response-property assertions were used without inventing undocumented response bodies.



\---



\## 6. API Automation Execution



\### Prompt / Request

Reconstructed from execution workflow: execute the API automation and verify authentication, cart creation, product addition and cart retrieval.



\### AI Response Summary

The API chain passed successfully.



Assertions included:



\- Login status 200

\- Access token present

\- Token type present

\- Expiry value present

\- Cart creation status 201

\- Cart ID present

\- Product addition status 200

\- Cart retrieval status 200

\- Retrieved cart ID matched the created cart ID



\### Validation Notes

Cart line-item details and exact response message text were intentionally not asserted where the available contract evidence was insufficient.

