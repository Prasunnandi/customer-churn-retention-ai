# ChurnShield AI — SaaS Customer Churn & Retention Intelligence Engine

[![License: MIT](https://img.shields.io/badge/License-MIT-purple.svg)](LICENSE)
[![Python](https://img.shields.io/badge/Python-v3.11-3776ab.svg)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-v0.110-009688.svg)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-v18.x-blue.svg)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-v3.x-38bdf8.svg)](https://tailwindcss.com/)
[![Dataset: Kaggle](https://img.shields.io/badge/Dataset-Kaggle%20SaaS%20Churn%20Benchmark-orange.svg)](data/kaggle_customer_churn_retention_benchmark.csv)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED.svg)](https://www.docker.com/)

ChurnShield AI is a predictive customer retention and revenue protection platform for B2B subscription software businesses. Powered by machine learning models trained on SaaS customer retention benchmarks, it predicts churn hazard probabilities, isolates primary friction drivers, quantifies Customer Lifetime Value (CLV) at risk, and triggers automated executive retention playbooks before accounts cancel.

---

## 📸 System Dashboard & Customer Churn Cohorts

![ChurnShield Dashboard](docs/screenshots/dashboard.png)

---

## 🌟 Key Capabilities & Standout Features

- **Predictive Churn Hazard Scoring**: Continuous evaluation of platform usage drop rates, support escalation ticket volumes, NPS detractor feedback, contract commitments, and tenure cohorts.
- **Explainable Feature Attribution**: Pinpoints the exact operational factor driving churn risk (e.g., severe integration ticket escalation vs. seat under-utilization).
- **Customer Lifetime Value (CLV) Protection**: Quantifies monetary impact in Monthly Recurring Revenue (MRR) and portfolio lifetime value.
- **Interactive Churn Risk Simulator**: Real-time workbench allowing Customer Success teams to simulate retention strategies, pricing modifications, and usage recovery scenarios.
- **Automated Retention Playbooks**: Action hub that orchestrates executive interventions, automated in-app re-engagement modals, and targeted commercial incentives.

---

## 🏛 Architecture Overview

```mermaid
graph TD
    SaaS[Billing & Product Telemetry Ingestion]
    Client[React + Tailwind Customer Success Suite]
    API[Python FastAPI Churn Scoring Engine]
    ML[Logistic / Gradient Boosting Churn Predictor]
    Playbooks[(Intervention & Retention Action Hub)]
    Benchmark[(Kaggle SaaS Churn Benchmark Dataset)]

    SaaS -->|Telemetry Streams| API
    Client -->|Simulate Churn & Dispatch Actions| API
    API -->|Features X| ML
    ML -->|Risk % & Drivers| API
    API -->|Trigger Action| Playbooks
    API -->|Benchmark Scoring| Benchmark
```

---

## 📊 Dataset Benchmark

The repository includes a curated benchmark in [`data/kaggle_customer_churn_retention_benchmark.csv`](data/kaggle_customer_churn_retention_benchmark.csv) covering:
- `customer_id` & `company_name`: SaaS account identifier and enterprise customer name
- `industry` & `contract_type`: Market vertical and Annual vs. Monthly billing structure
- `mrr_usd` & `tenure_months`: Monthly recurring revenue and account age
- `support_tickets_30d` & `usage_decline_pct`: Operational telemetry signals
- `nps_score`: Net Promoter Score sentiment (0–10)
- `churn_risk_pct` & `risk_tier`: ML risk rating (`HEALTHY`, `LOW_RISK`, `HIGH_RISK`, `CRITICAL`)
- `clv_usd`: Projected Customer Lifetime Value
- `primary_risk_driver` & `prescribed_playbook`: Actionable retention intervention

---

## 🔌 API Reference

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/health` | `GET` | Health check & service readiness |
| `/api/v1/analytics/churn-summary` | `GET` | Portfolio metrics: Total MRR, MRR at risk, and cohort distribution |
| `/api/v1/customers` | `GET` | List all accounts with live risk ratings and playbooks |
| `/api/v1/customers/{customer_id}` | `GET` | Retrieve detailed telemetry and friction analysis for a specific customer |
| `/api/v1/customers/{customer_id}/trigger-playbook` | `POST` | Dispatch prescriptive retention playbook action |
| `/api/v1/predict-churn` | `POST` | Execute live ML inference on raw customer metrics; returns risk %, CLV, and driver attribution |

---

## 🚀 Quickstart Guide

### Option 1: Docker Compose (Recommended)

```bash
docker-compose up --build
```
- Web Application: `http://localhost:3006`
- FastAPI Interactive Swagger: `http://localhost:8002/docs`

### Option 2: Local Development

#### 1. Backend Service
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: .\venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8002
```

#### 2. Frontend Application
```bash
cd frontend
npm install
npm run dev
```

---

## 📄 License
This project is licensed under the MIT License.
