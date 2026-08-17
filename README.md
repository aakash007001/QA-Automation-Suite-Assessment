# QA AI Practical Assessment — Practice Software Testing Toolshop

Playwright + JavaScript test assets for the QA AI Practical Assessment against the **Practice Software Testing Toolshop** (Sprint 5).

## Project overview

This repository documents and automates UI and API testing for the Toolshop e-commerce application. Deliverables include manual smoke/regression cases, API scenario documentation, Playwright automation, live execution evidence, and traceability from requirements through risks to tests and evidence.

**Assessment rule (invoice generation):** Checkout requires **Confirm** (`data-test="finish"`) to be performed **twice** — once after payment success (intermediate state) and again to finalize the invoice.

## Application Under Test (AUT)

**Practice Software Testing Toolshop** — Sprint 5

| Surface | URL |
|---------|-----|
| **UI** | https://practicesoftwaretesting.com |
| **API** | https://api.practicesoftwaretesting.com |
| **OpenAPI** | https://api.practicesoftwaretesting.com/api/documentation (v5.0.0) |

## Framework

- **Test runner:** [Playwright](https://playwright.dev/)
- **Language:** JavaScript (CommonJS)
- **Locator convention:** `data-test` attributes (`testIdAttribute: 'data-test'` in Playwright config)

## Repository structure

```
qa-ai-practical-assessment/
├── .Cursor/Rules/qa-assessment.mdc   # Assessment project rules
├── manual-test-cases/                # 7 smoke + 8 regression manual cases
├── api-test-scenarios/               # 16 API scenarios (documented)
├── automation/
│   ├── ui/                           # Page objects, helpers, test data
│   ├── api/                          # API helpers and test data
│   └── tests/
│       ├── ui/                       # 8 UI Playwright specs
│       └── api/                      # 1 chained API spec
├── scripts/                          # Inspection + TBV live execution evidence
├── docs/                             # Scope & risk analysis
├── project-info.md                   # AI workflow retrospective summary
├── ai-prompts/                       # Prompt workflow notes (retrospective)
├── playwright.config.js
├── package.json
└── .env.example                      # Environment template (no secrets)
```

## Prerequisites

- **Node.js** (LTS recommended)
- **npm**
- **Playwright Chromium** (installed via command below)

## Installation

```bash
npm ci
npx playwright install chromium
```

## Environment setup

Copy `.env.example` to `.env` and set values locally:

| Variable | Purpose |
|----------|---------|
| `TOOLSHOP_UI_BASE_URL` | UI base URL (default: `https://practicesoftwaretesting.com`) |
| `TOOLSHOP_API_BASE_URL` | API base URL (default: `https://api.practicesoftwaretesting.com`) |
| `TOOLSHOP_USER_EMAIL` | Customer login email (API tests; official Sprint 5 credentials) |
| `TOOLSHOP_USER_PASSWORD` | Customer login password (API tests) |

**Do not commit `.env`.** It is listed in `.gitignore`. Use environment variables or CI secrets only.

Official customer credentials are documented at: https://github.com/testsmith-io/practice-software-testing

## Test commands

```bash
# UI assessment suite (8 specs, ui-chromium project)
npm run test:ui

# API assessment suite (requires credentials in .env)
npm run test:api

# UI with single worker (recommended for checkout stability)
npx playwright test --project=ui-chromium --workers=1
```

## Manual test cases

| Suite | Location | Count |
|-------|----------|-------|
| Smoke | `manual-test-cases/smoke-test-cases.md` | 7 |
| Regression | `manual-test-cases/regression-test-cases.md` | 8 |

## API scenarios

- `api-test-scenarios/api-test-scenarios.md` — **16** scenarios (API-001 through API-016)

## Automation

| Type | Helpers / pages | Tests |
|------|-----------------|-------|
| UI | `automation/ui/` | `automation/tests/ui/` |
| API | `automation/api/` | `automation/tests/api/` |

**Automated UI cases:** SMK-001, SMK-002, SMK-003, SMK-004, SMK-005, SMK-007, REG-004, REG-008

**Automated API flow:** API-001 → API-007 → API-008 → API-009 (login, create cart, add product, get cart)

## Evidence locations

| Artifact | Path |
|----------|------|
| UI locator inspection | `scripts/inspection-output.json` |
| TBV live UI execution | `scripts/tbv-execution-results.json` |
| TBV reruns | `scripts/tbv-execution-results-rerun.json`, `scripts/tbv-execution-results-rerun-2.json` |

## Reporting

Playwright generates these directories on test runs:

- `playwright-report/` — HTML report
- `test-results/` — traces, screenshots, artifacts

Both are **generated artifacts** and are listed in `.gitignore`. Do not commit them.

## Current execution evidence

| Suite | Result |
|-------|--------|
| **UI automation** | **8 passed** (`npm run test:ui` / `--project=ui-chromium --workers=1`) |
| **API automation** | **1 chained test passed** (`npm run test:api`) |
| **TBV live UI execution** | **7/7** scenarios executed (`scripts/tbv-live-execution*.js` → JSON results) |

## Known limitations

| Area | Gap |
|------|-----|
| **REG-007** | Only **Price (Low–High)** on the first results page fully verified |
| **REG-006** | Empty-results / no-match search behavior not tested |
| **REG-005** | Field-level validation message text was not observed (progression blocked via disabled `proceed-3`) |
| **API** | Negative scenarios documented (API-002, API-012, etc.) but not all automated |
| **Stock** | Product in-stock / out-of-stock status is dynamic — tests select products at runtime |
| **Manual vs automation** | REG-001, REG-002, REG-003, REG-005, REG-006, REG-007, SMK-006 have live/manual evidence but no UI automation (by design for this submission) |

## Security

- **Never commit `.env`** or real credentials.
- Credentials are supplied only through environment variables (local `.env` or CI secrets).
- Do not log tokens, passwords, or personal data in tests or documentation.

## CI status and limitations

GitHub Actions workflow: `.github/workflows/playwright.yml`

| Behavior | Detail |
|----------|--------|
| **UI tests** | Always run via `npm run test:ui` (Chromium only) |
| **API tests** | Run only when repository secrets `TOOLSHOP_USER_EMAIL` and `TOOLSHOP_USER_PASSWORD` are configured |
| **Default Playwright example** | `tests/example.spec.js` is **not** run in CI (only `ui-chromium` and conditional `api` projects) |

**CI limitations:**

- API job is skipped if secrets are not configured — this is intentional.
- CI has not been independently verified in this document; configure secrets and inspect the Actions run to confirm green status.
- UI checkout tests may be sensitive to AUT availability and dynamic stock.

## Reviewer verification commands

```bash
cd qa-ai-practical-assessment
npm ci
npx playwright install chromium
cp .env.example .env   # then set credentials locally for API
npm run test:ui
npm run test:api       # requires valid credentials in .env
```

Optional manual/TBV evidence review:

```bash
node scripts/tbv-live-execution.js   # requires network; writes scripts/tbv-execution-results.json
```

## Related documentation

- `docs/scope-and-risk-analysis.md` — scope, risks, traceability
- `project-info.md` — AI-assisted workflow retrospective
- `.Cursor/Rules/qa-assessment.mdc` — assessment rules
