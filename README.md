# Fraud Detection Platform

<p align="center">
  <strong>Interactive fraud monitoring dashboard for transaction risk scoring, analyst alerts, and explainable fraud review workflows.</strong>
</p>

<p align="center">
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-App%20Router-black">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-React-blue">
  <img alt="AI" src="https://img.shields.io/badge/AI-Fraud%20Detection-red">
  <img alt="XAI" src="https://img.shields.io/badge/XAI-Explainability-0f766e">
</p>

---

## Overview

This repository contains a frontend product prototype for a fraud detection operations platform. It is designed to demonstrate how analysts, admins, and risk teams could monitor transaction streams, review AI-scored fraud alerts, inspect explainability signals, and manage investigation workflows from a modern dashboard.

The project is part of Arun Kumar Gharami's AI engineering portfolio across fraud detection, trustworthy AI, explainable AI, predictive analytics, and applied financial technology.

## Problem Solved

Fraud review teams need more than a probability score. They need a workflow that helps them understand what happened, why a transaction was flagged, who should review it, and what action was taken.

This prototype focuses on the product layer around fraud detection:

- Real-time transaction visibility
- Fraud probability scoring display
- Alert triage and case review
- Analyst assignment and status tracking
- Explainability-style feature contribution signals
- Admin controls for fraud threshold settings

## Current Status

This is a portfolio/product prototype with simulated data. It is not connected to a production payment processor, banking data feed, or live machine learning backend yet.

The current implementation is useful for demonstrating fraud analytics UI patterns, analyst workflows, and how explainability can be presented in a risk operations product.

## Features

| Feature | Description |
|---|---|
| Dashboard | Shows key fraud monitoring metrics and recent transaction activity |
| Transaction Table | Displays masked card IDs, amounts, locations, merchant categories, and risk status |
| Fraud Alerts | Surfaces high-risk transactions for analyst review |
| Transaction Detail | Shows fraud probability, transaction metadata, and risk explanation signals |
| Analytics | Provides time-series and distribution views for fraud activity |
| Admin View | Supports fraud threshold and operations configuration concepts |
| Demo Data | Generates synthetic transaction and alert data for product demonstration |

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js App Router |
| UI | React, TypeScript, shadcn/ui-style components |
| Styling | Tailwind CSS |
| State/data | Local demo data and client-side store patterns |
| Charts/visualization | Reusable chart components |
| Deployment target | Vercel or any Next.js-compatible host |

## Architecture

```text
v0.5-fraud-detection-platform/
├── app/                    # Next.js routes
│   ├── admin/
│   ├── alerts/
│   ├── analytics/
│   ├── login/
│   └── page.tsx
├── components/             # Feature and UI components
│   ├── admin/
│   ├── alerts/
│   ├── analytics/
│   ├── dashboard/
│   └── ui/
├── hooks/                  # Reusable React hooks
├── lib/                    # Fraud demo data, store, and utilities
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js 18+
- npm, pnpm, or yarn

### Install dependencies

```bash
git clone https://github.com/Arungharami/v0.5-fraud-detection-platform.git
cd v0.5-fraud-detection-platform
npm install
```

### Run locally

```bash
npm run dev
```

Open the local app:

```text
http://localhost:3000
```

If port `3000` is busy, Next.js may offer another local port.

## Usage Examples

Typical review flow:

1. Open the dashboard to review current transaction activity.
2. Inspect flagged transactions and fraud probability scores.
3. Open a transaction detail view to review risk factors and explanation signals.
4. Use the alerts view to triage open, reviewed, or dismissed alerts.
5. Review analytics to understand risk distribution and fraud trends.
6. Use admin settings as a concept area for threshold and workflow configuration.

## Screenshots

Screenshots should be added after the UI is finalized.

Suggested screenshot set:

```text
assets/screenshots/
├── dashboard.png
├── alerts.png
├── transaction-detail.png
├── analytics.png
└── admin-settings.png
```

## Roadmap

### Phase 1: Portfolio documentation

- Replace starter README with product documentation
- Add screenshots
- Add repository topics
- Add deployment link if available

### Phase 2: Product prototype depth

- Improve alert case management workflow
- Add analyst notes and activity timeline
- Add deterministic demo data for repeatable demos
- Add responsive screenshots and demo walkthrough

### Phase 3: AI and data integration

- Connect to a real model inference API or mock FastAPI backend
- Add SHAP/LIME-style explainability payload support
- Add model performance metrics such as precision, recall, F1, PR-AUC, and calibration
- Add fraud threshold experiments and review capacity simulation

### Phase 4: Trustworthy AI layer

- Add model card or risk card documentation
- Add audit logs for AI-assisted decisions
- Add human-in-the-loop review controls
- Add limitations, bias, and reliability notes

## Security Notes

- This repository currently uses simulated transaction data.
- Do not commit real cardholder data, customer PII, private fraud labels, API keys, or production banking/payment credentials.
- Use environment variables and platform-managed secrets for future backend integrations.
- Keep demo data clearly marked as synthetic.

## Related Work

- Lead.AI: https://www.lead-ai.us
- Hugging Face: https://huggingface.co/arun-gharami
- Lead.AI Labs: https://huggingface.co/lead-ai-labs
- Google Scholar: https://scholar.google.com/citations?user=uy4i5soAAAAJ&hl=en

## Author

**Arun Kumar Gharami**  
AI Engineer · Applied Researcher · QA Automation Engineer

Focus areas: trustworthy AI, explainable AI, fraud detection, predictive analytics, AI SaaS platforms, business automation, and QA automation.

## License

Add a license file before external reuse or production distribution. If this project is intended to be open source, MIT is a suitable default for a frontend portfolio prototype.
