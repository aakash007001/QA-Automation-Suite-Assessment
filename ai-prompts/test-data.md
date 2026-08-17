\# Test Data — AI Prompt History



\## 1. Dynamic Product Test Data



\### Prompt / Request

Actual workflow requirement: product stock is dynamic, so test automation should not depend on a fixed product being in stock.



\### AI Response Summary

The automation was designed to resolve an available product at runtime and verify the Add to Cart control before using the product.



\### Validation Notes

This prevented failures caused solely by stock changes in the public demo environment.



\---



\## 2. Out-of-Stock Test Data



\### Prompt / Request

Reconstructed from the live TBV workflow: identify an out-of-stock product dynamically and validate the disabled Add to Cart behavior.



\### AI Response Summary

The live application was searched for an OOS product. During one execution, Long Nose Pliers was identified as OOS and its Add to Cart control was disabled.



\### Validation Notes

The product name was not hard-coded into the reusable automation because stock status can change between executions.



\---



\## 3. Guest Checkout Data



\### Prompt / Request

Reconstructed from the UI automation workflow: use verified guest and billing data for the checkout flow.



\### AI Response Summary

Guest and billing data was maintained in a dedicated UI test-data module rather than being distributed across test specifications.



\### Validation Notes

The checkout data was used for the guest checkout and double Confirm flow. Postcode lookup behavior was treated as environment-dependent where auto-fill was not deterministic.



\---



\## 4. API Credentials



\### Prompt / Request

Actual workflow requirement: do not hard-code API credentials in automation.



\### AI Response Summary

The API automation uses:



\- `TOOLSHOP\_USER\_EMAIL`

\- `TOOLSHOP\_USER\_PASSWORD`



Credentials are supplied through environment variables / local `.env`.



\### Validation Notes

`.env` is excluded through `.gitignore`.



`.env.example` contains placeholders only and does not contain real credentials.



\---



\## 5. API Product Resolution



\### Prompt / Request

Reconstructed from the API automation workflow: resolve a valid product dynamically before adding it to the cart.



\### AI Response Summary

The automation uses the products endpoint to obtain a product ID instead of relying on a permanently hard-coded product ID.



\### Validation Notes

This reduces dependency on a specific catalog record and allows the API flow to operate against the live catalog.

