# Incandor Public Clean-Room Demo

This repository contains an original TypeScript demo for the assigned `incandor-public` scope: behavioral intelligence infrastructure for anti-fraud operations. It is a clean-room public concept using synthetic data, mocked integrations, and original UI/logic.

## What It Shows

- Synthetic behavioral sessions, events, devices, payment instruments, and app context.
- Rule and model-style risk signals with explainable summaries.
- Review queues, policy thresholds, analyst workflow steps, and manual action proposals.
- Mocked identity, payment, and application integrations with no credentials or live calls.
- Privacy and fairness notices for non-regulated, non-production use.

## Clean-Room Disclaimer

This demo does not use proprietary code, private data, protected branding, copied product designs, private customer workflows, access-control bypasses, or real fraud labels. All data is synthetic and all integrations are mocked.

This is not a real fraud determination system. It must not be used for surveillance, regulated identity verification, credit decisions, insurance decisions, employment decisions, law-enforcement decisions, or other regulated eligibility decisions. It is not a substitute for privacy, fairness, legal, compliance, or security review.

## Setup

Install dependencies:

```bash
npm install
```

Run the local app:

```bash
npm run dev
```

Build the production bundle:

```bash
npm run build
```

Run validation tests:

```bash
npm run test
```

## Validation Coverage

The validation script checks that:

- Risk scoring remains bounded and deterministic for the synthetic sample data.
- Review queue routing respects policy thresholds.
- Manual action proposals are never automatic enforcement decisions.
- Required clean-room, privacy, fairness, and non-regulated-use disclaimers are present.
- Mock integrations contain no credentials and make no live network calls.
- Seed entities use synthetic identifiers.

## Project Structure

- `PLAN.md`: clean-room scope, milestones, and validation plan.
- `src/data/seed.ts`: synthetic sessions, devices, payments, integrations, policies, and workflow data.
- `src/riskEngine.ts`: original scoring, queue routing, explainability, and proposal logic.
- `src/main.ts`: TypeScript UI for the operations workspace.
- `src/validation.test.ts`: validation script for scoring, data integrity, and disclaimers.
