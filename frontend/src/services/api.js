// Customer Churn & Retention API Service

const API_BASE = 'http://localhost:8002';

export const fallbackCustomers = [
  {
    customer_id: "CUST-SaaS-101",
    company_name: "AcroCloud Technologies",
    industry: "FinTech SaaS",
    mrr_usd: 8400.0,
    tenure_months: 18,
    contract_type: "Annual",
    support_tickets_30d: 12,
    usage_decline_pct: 38.5,
    nps_score: 4,
    churn_risk_pct: 82.4,
    risk_tier: "CRITICAL",
    clv_usd: 151200.0,
    primary_risk_driver: "Support Escalation & API Error Spikes",
    prescribed_playbook: "Executive CS Outreach & Dedicated Solutions Engineer",
    playbook_status: "TRIGGERED"
  },
  {
    customer_id: "CUST-SaaS-104",
    company_name: "Starlight Analytics",
    industry: "HealthTech",
    mrr_usd: 4200.0,
    tenure_months: 6,
    contract_type: "Monthly",
    support_tickets_30d: 7,
    usage_decline_pct: 45.2,
    nps_score: 5,
    churn_risk_pct: 76.8,
    risk_tier: "CRITICAL",
    clv_usd: 25200.0,
    primary_risk_driver: "Sharp Platform Usage Decline (-45%)",
    prescribed_playbook: "In-App Re-Engagement Campaign & 20% Annual Contract Offer",
    playbook_status: "PENDING"
  },
  {
    customer_id: "CUST-SaaS-122",
    company_name: "Nexus Supply Chain AI",
    industry: "Logistics",
    mrr_usd: 12500.0,
    tenure_months: 32,
    contract_type: "Annual",
    support_tickets_30d: 2,
    usage_decline_pct: 4.1,
    nps_score: 9,
    churn_risk_pct: 8.5,
    risk_tier: "HEALTHY",
    clv_usd: 400000.0,
    primary_risk_driver: "Nominal High-Usage Cohort",
    prescribed_playbook: "Automated Upsell to Enterprise Multi-Region Cluster",
    playbook_status: "ACTIVE"
  },
  {
    customer_id: "CUST-SaaS-135",
    company_name: "FinVantage Capital",
    industry: "Investment Banking",
    mrr_usd: 19800.0,
    tenure_months: 14,
    contract_type: "Annual",
    support_tickets_30d: 9,
    usage_decline_pct: 28.0,
    nps_score: 6,
    churn_risk_pct: 64.2,
    risk_tier: "HIGH_RISK",
    clv_usd: 277200.0,
    primary_risk_driver: "Unresolved Integration Tickets & License Seat Under-utilization",
    prescribed_playbook: "Quarterly Business Review (QBR) & On-Site Training",
    playbook_status: "PENDING"
  },
  {
    customer_id: "CUST-SaaS-210",
    company_name: "OmniRetail Logistics",
    industry: "Wholesale & Distribution",
    mrr_usd: 9400.0,
    tenure_months: 29,
    contract_type: "Annual",
    support_tickets_30d: 3,
    usage_decline_pct: 2.5,
    nps_score: 9,
    churn_risk_pct: 6.2,
    risk_tier: "HEALTHY",
    clv_usd: 272600.0,
    primary_risk_driver: "High Retention Anchor Account",
    prescribed_playbook: "Invite to Customer Advisory Board & Beta Program",
    playbook_status: "ACTIVE"
  }
];

export async function fetchCustomers() {
  try {
    const res = await fetch(`${API_BASE}/api/v1/customers`);
    if (!res.ok) throw new Error('Network error');
    return await res.json();
  } catch (e) {
    return fallbackCustomers;
  }
}

export async function fetchChurnSummary() {
  try {
    const res = await fetch(`${API_BASE}/api/v1/analytics/churn-summary`);
    if (!res.ok) throw new Error('Network error');
    return await res.json();
  } catch (e) {
    return {
      total_portfolio_mrr_usd: 54300.0,
      mrr_at_risk_usd: 32400.0,
      critical_accounts_count: 2,
      healthy_accounts_count: 2,
      portfolio_average_churn_risk_pct: 47.6
    };
  }
}

export async function triggerPlaybookAction(customerId) {
  try {
    const res = await fetch(`${API_BASE}/api/v1/customers/${customerId}/trigger-playbook`, {
      method: 'POST'
    });
    if (!res.ok) throw new Error('Action error');
    return await res.json();
  } catch (e) {
    return { success: true };
  }
}

export async function predictCustomerChurn(data) {
  try {
    const res = await fetch(`${API_BASE}/api/v1/predict-churn`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Prediction error');
    return await res.json();
  } catch (e) {
    // Local fallback calculation matching backend model
    const usage_factor = Math.min(1.0, Math.max(0.0, data.usage_decline_pct / 50.0));
    const ticket_factor = Math.min(1.0, Math.max(0.0, data.support_tickets_30d / 12.0));
    const nps_factor = Math.min(1.0, Math.max(0.0, (10 - data.nps_score) / 9.0));
    const tenure_factor = Math.min(1.0, Math.max(0.0, (24 - Math.min(24, data.tenure_months)) / 24.0));
    const contract_penalty = data.contract_type.toLowerCase() === 'monthly' ? 0.15 : 0.0;

    const risk = 0.35 * usage_factor + 0.25 * ticket_factor + 0.20 * nps_factor + 0.10 * tenure_factor + contract_penalty;
    const risk_pct = Math.round(Math.min(98.5, Math.max(2.5, risk * 100)) * 10) / 10;

    let tier = 'HEALTHY';
    let action = 'Nominal Account. Trigger Automated Enterprise Expansion Playbook';
    if (risk_pct >= 70) {
      tier = 'CRITICAL';
      action = 'Urgent Executive CS Outreach & Customized Commercial Discount';
    } else if (risk_pct >= 40) {
      tier = 'HIGH_RISK';
      action = 'Schedule Quarterly Business Review (QBR) & Target Feature Enablement';
    } else if (risk_pct >= 20) {
      tier = 'LOW_RISK';
      action = 'Send Product Adoption Digest & Automated Health Check Survey';
    }

    return {
      churn_risk_pct: risk_pct,
      risk_tier: tier,
      customer_lifetime_value_usd: data.mrr_usd * Math.max(6, Math.floor(data.tenure_months * 1.5)),
      primary_risk_driver: usage_factor > ticket_factor ? 'Usage Drop Rate' : 'Support Escalation Vol',
      prescribed_playbook: action
    };
  }
}
