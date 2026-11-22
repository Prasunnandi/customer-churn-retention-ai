from typing import List, Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(
    title="Customer Churn & Retention Intelligence Engine",
    description="ML-powered SaaS Churn Risk Scoring, CLV Analytics, and Prescriptive Retention Playbooks",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

CUSTOMERS_STORE = [
    {
        "customer_id": "CUST-SaaS-101",
        "company_name": "AcroCloud Technologies",
        "industry": "FinTech SaaS",
        "mrr_usd": 8400.0,
        "tenure_months": 18,
        "contract_type": "Annual",
        "support_tickets_30d": 12,
        "usage_decline_pct": 38.5,
        "nps_score": 4,
        "churn_risk_pct": 82.4,
        "risk_tier": "CRITICAL",
        "clv_usd": 151200.0,
        "primary_risk_driver": "Support Escalation & API Error Spikes",
        "prescribed_playbook": "Executive CS Outreach & Dedicated Solutions Engineer",
        "playbook_status": "TRIGGERED"
    },
    {
        "customer_id": "CUST-SaaS-104",
        "company_name": "Starlight Analytics",
        "industry": "HealthTech",
        "mrr_usd": 4200.0,
        "tenure_months": 6,
        "contract_type": "Monthly",
        "support_tickets_30d": 7,
        "usage_decline_pct": 45.2,
        "nps_score": 5,
        "churn_risk_pct": 76.8,
        "risk_tier": "CRITICAL",
        "clv_usd": 25200.0,
        "primary_risk_driver": "Sharp Platform Usage Decline (-45%)",
        "prescribed_playbook": "In-App Re-Engagement Campaign & 20% Annual Contract Offer",
        "playbook_status": "PENDING"
    },
    {
        "customer_id": "CUST-SaaS-122",
        "company_name": "Nexus Supply Chain AI",
        "industry": "Logistics",
        "mrr_usd": 12500.0,
        "tenure_months": 32,
        "contract_type": "Annual",
        "support_tickets_30d": 2,
        "usage_decline_pct": 4.1,
        "nps_score": 9,
        "churn_risk_pct": 8.5,
        "risk_tier": "HEALTHY",
        "clv_usd": 400000.0,
        "primary_risk_driver": "Nominal High-Usage Cohort",
        "prescribed_playbook": "Automated Upsell to Enterprise Multi-Region Cluster",
        "playbook_status": "ACTIVE"
    },
    {
        "customer_id": "CUST-SaaS-135",
        "company_name": "FinVantage Capital",
        "industry": "Investment Banking",
        "mrr_usd": 19800.0,
        "tenure_months": 14,
        "contract_type": "Annual",
        "support_tickets_30d": 9,
        "usage_decline_pct": 28.0,
        "nps_score": 6,
        "churn_risk_pct": 64.2,
        "risk_tier": "HIGH_RISK",
        "clv_usd": 277200.0,
        "primary_risk_driver": "Unresolved Integration Tickets & License Seat Under-utilization",
        "prescribed_playbook": "Quarterly Business Review (QBR) & On-Site Training",
        "playbook_status": "PENDING"
    },
    {
        "customer_id": "CUST-SaaS-210",
        "company_name": "OmniRetail Logistics",
        "industry": "Wholesale & Distribution",
        "mrr_usd": 9400.0,
        "tenure_months": 29,
        "contract_type": "Annual",
        "support_tickets_30d": 3,
        "usage_decline_pct": 2.5,
        "nps_score": 9,
        "churn_risk_pct": 6.2,
        "risk_tier": "HEALTHY",
        "clv_usd": 272600.0,
        "primary_risk_driver": "High Retention Anchor Account",
        "prescribed_playbook": "Invite to Customer Advisory Board & Beta Program",
        "playbook_status": "ACTIVE"
    }
]

class ChurnPredictRequest(BaseModel):
    mrr_usd: float
    tenure_months: int
    contract_type: str = "Annual"
    support_tickets_30d: int
    usage_decline_pct: float
    nps_score: int

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "Customer Churn & Retention Intelligence Engine",
        "version": "1.0.0"
    }

@app.get("/api/v1/analytics/churn-summary")
def get_churn_summary():
    total_mrr = sum(c["mrr_usd"] for c in CUSTOMERS_STORE)
    mrr_at_risk = sum(c["mrr_usd"] for c in CUSTOMERS_STORE if c["risk_tier"] in ["CRITICAL", "HIGH_RISK"])
    critical_count = sum(1 for c in CUSTOMERS_STORE if c["risk_tier"] == "CRITICAL")
    healthy_count = sum(1 for c in CUSTOMERS_STORE if c["risk_tier"] == "HEALTHY")
    avg_churn_risk = round(sum(c["churn_risk_pct"] for c in CUSTOMERS_STORE) / len(CUSTOMERS_STORE), 1)

    return {
        "total_portfolio_mrr_usd": total_mrr,
        "mrr_at_risk_usd": mrr_at_risk,
        "critical_accounts_count": critical_count,
        "healthy_accounts_count": healthy_count,
        "portfolio_average_churn_risk_pct": avg_churn_risk
    }

@app.get("/api/v1/customers")
def list_customers():
    return CUSTOMERS_STORE

@app.get("/api/v1/customers/{customer_id}")
def get_customer(customer_id: str):
    cust = next((c for c in CUSTOMERS_STORE if c["customer_id"].upper() == customer_id.upper()), None)
    if not cust:
        raise HTTPException(status_code=404, detail="Customer not found")
    return cust

@app.post("/api/v1/customers/{customer_id}/trigger-playbook")
def trigger_playbook(customer_id: str):
    cust = next((c for c in CUSTOMERS_STORE if c["customer_id"].upper() == customer_id.upper()), None)
    if not cust:
        raise HTTPException(status_code=404, detail="Customer not found")
    cust["playbook_status"] = "TRIGGERED"
    return {"message": f"Retention playbook dispatched for {cust['company_name']}", "customer": cust}

@app.post("/api/v1/predict-churn")
def predict_churn(req: ChurnPredictRequest):
    # Simulated ML Scoring Model (Logistic Regression / Gradient Boosting proxy)
    # Weights: usage decline (40%), support tickets (25%), NPS (20%), tenure (15%)
    usage_factor = min(1.0, max(0.0, req.usage_decline_pct / 50.0))
    ticket_factor = min(1.0, max(0.0, req.support_tickets_30d / 12.0))
    nps_factor = min(1.0, max(0.0, (10 - req.nps_score) / 9.0))
    tenure_factor = min(1.0, max(0.0, (24 - min(24, req.tenure_months)) / 24.0))
    contract_penalty = 0.15 if req.contract_type.lower() == "monthly" else 0.0

    risk = (
        0.35 * usage_factor +
        0.25 * ticket_factor +
        0.20 * nps_factor +
        0.10 * tenure_factor +
        contract_penalty
    )

    risk_pct = round(min(98.5, max(2.5, risk * 100)), 1)
    
    if risk_pct >= 70:
        tier = "CRITICAL"
        action = "Urgent Executive CS Outreach & Customized Commercial Discount"
    elif risk_pct >= 40:
        tier = "HIGH_RISK"
        action = "Schedule Quarterly Business Review (QBR) & Target Feature Enablement"
    elif risk_pct >= 20:
        tier = "LOW_RISK"
        action = "Send Product Adoption Digest & Automated Health Check Survey"
    else:
        tier = "HEALTHY"
        action = "Nominal Account. Trigger Automated Enterprise Expansion Playbook"

    # Driver attribution
    drivers = {
        "Usage Drop Rate": usage_factor,
        "Support Escalation Vol": ticket_factor,
        "NPS Detractor Sentiment": nps_factor,
        "Early Tenure Window": tenure_factor
    }
    primary_driver = max(drivers, key=drivers.get)

    clv = req.mrr_usd * max(6, int(req.tenure_months * 1.5))

    return {
        "churn_risk_pct": risk_pct,
        "risk_tier": tier,
        "customer_lifetime_value_usd": clv,
        "primary_risk_driver": primary_driver,
        "prescribed_playbook": action
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8002, reload=True)
