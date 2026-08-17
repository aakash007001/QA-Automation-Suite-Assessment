# AI-Assisted QA Workflow

This directory documents the AI-assisted workflow used during the QA AI Practical Assessment.

The prompt history is organized by work phase:

| Phase | File | Coverage |
|---|---|---|
| Requirements & Planning | `requirements-and-planning.md` | Assessment scope, application understanding, requirements and risks |
| Test Design | `test-design.md` | Manual smoke/regression test design, review, refinement and TBV validation |
| Automation & Debugging | `automation-and-debugging.md` | Playwright UI/API automation, locator strategy and execution/debugging |
| Test Data | `test-data.md` | Dynamic product selection, credentials and test-data handling |

## Documentation Format

Each phase records:

1. Prompt / request
2. AI response summary
3. Validation notes
4. Resulting QA artifact or decision

Where the original conversational wording is not available verbatim, the prompt is explicitly identified as reconstructed from the actual assessment workflow.

No fabricated test execution results, credentials, application behavior, or AI interactions are represented as actual evidence.

## Overall AI-Assisted Workflow

The AI-assisted workflow covered:

- Understanding the assessment scope and acceptance criteria
- Identifying functional and negative risks
- Designing smoke and regression scenarios
- Reviewing test cases against live locator/inspection evidence
- Identifying unsupported assumptions and marking them TBV
- Executing and documenting TBV scenarios against the live application
- Designing Playwright UI automation using Page Object Model
- Designing Playwright API automation using reusable helpers
- Handling dynamic product stock
- Validating automation execution results
- Identifying remaining coverage gaps and submission-readiness issues