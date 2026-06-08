# Incandor Public Clean-Room Plan

## Assignment Confirmation

- Repository: `incandor-public`
- Company scope: Incandor
- Public concept: behavioral intelligence infrastructure for anti-fraud
- Remote: `https://github.com/PalmerMichaels/incandor-public.git`

## Clean-Room Scope

Build an original TypeScript demo for a fraud-operations and behavioral-risk workspace using only synthetic data, mocked integrations, and new copy. The implementation will not use proprietary code, private datasets, private customer flows, protected branding, copied product designs, or marketing language from any source.

The demo will show a public-product concept only:

- Synthetic behavioral sessions, events, devices, identities, payments, and app telemetry.
- Rule and model-style signals derived from synthetic inputs.
- Review queues with explainable risk summaries and analyst actions.
- Policy controls for thresholds and queue routing.
- Mocked identity, payment, and app integrations.
- Privacy and fairness notices that state this is not a real fraud determination system and must not be used for regulated identity verification, surveillance, credit, insurance, employment, or other regulated decisions.

## Milestones

1. Scaffold a runnable TypeScript web app with a minimal Vite setup.
2. Define synthetic seed data for sessions, behavioral events, devices, integrations, rules, policies, and review cases.
3. Implement original risk scoring, queue routing, explainability, search/filtering, and mocked integration status logic.
4. Build an original dashboard UI for fraud operations, policy controls, session review, graph-style context, and action proposals.
5. Add validation tests/scripts that exercise scoring, routing, disclaimers, and data integrity.
6. Add README setup instructions and clear clean-room/non-regulated disclaimers.
7. Run validation, commit to `main`, push to `origin main`, and report results.

## Validation Plan

- `npm run test`: run TypeScript validation scripts against synthetic seed data and risk logic.
- `npm run build`: type-check and produce a runnable production bundle.
- `npm run dev`: start the local web app for manual review if needed.
- Confirm no private data, real fraud labels, proprietary assets, access-control bypasses, or regulated decision claims are present.
