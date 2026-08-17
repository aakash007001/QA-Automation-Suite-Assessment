# Execution Reports

This directory is reserved for Playwright execution evidence and reports for the PrismStructure automation suite.

## UI Execution

Command:

npm run test:ui

Verified execution:
- 8 UI tests passed
- Browser: Chromium
- Workers: 1 recommended for live AUT stability

## API Execution

Command:

npm run test:api

Verified execution:
- 1 chained API test passed

## Evidence

Detailed exploratory/TBV execution evidence is maintained under:

- `scripts/inspection-output.json`
- `scripts/tbv-execution-results.json`
- `scripts/tbv-execution-results-rerun.json`
- `scripts/tbv-execution-results-rerun-2.json`

Generated HTML reports are intentionally not committed.