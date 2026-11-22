import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import CustomerCohortDashboard from './pages/CustomerCohortDashboard';
import ChurnRiskSimulator from './pages/ChurnRiskSimulator';
import RetentionPlaybookCenter from './pages/RetentionPlaybookCenter';
import { fetchCustomers, fetchChurnSummary, triggerPlaybookAction, fallbackCustomers } from './services/api';

export default function App() {
  const [activeTab, setActiveTab] = useState('cohorts');
  const [customers, setCustomers] = useState(fallbackCustomers);
  const [summary, setSummary] = useState({
    total_portfolio_mrr_usd: 54300.0,
    mrr_at_risk_usd: 32400.0,
    critical_accounts_count: 2,
    healthy_accounts_count: 2,
    portfolio_average_churn_risk_pct: 47.6
  });
  const [selectedForSim, setSelectedForSim] = useState(fallbackCustomers[0]);

  useEffect(() => {
    async function load() {
      const c = await fetchCustomers();
      if (c && c.length) setCustomers(c);
      const s = await fetchChurnSummary();
      if (s) setSummary(s);
    }
    load();
  }, []);

  const handleSelectForSim = (cust) => {
    setSelectedForSim(cust);
    setActiveTab('simulator');
  };

  const handleTriggerPlaybook = async (customerId) => {
    await triggerPlaybookAction(customerId);
    setCustomers(prev => prev.map(c => {
      if (c.customer_id === customerId) {
        return { ...c, playbook_status: 'TRIGGERED' };
      }
      return c;
    }));
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar summary={summary} />

        <main className="flex-1 p-8 overflow-y-auto">
          <div className="max-w-7xl mx-auto">
            {activeTab === 'cohorts' && (
              <CustomerCohortDashboard 
                customers={customers} 
                onSelectForSim={handleSelectForSim} 
                onTriggerPlaybook={handleTriggerPlaybook} 
              />
            )}
            {activeTab === 'simulator' && (
              <ChurnRiskSimulator 
                initialCustomer={selectedForSim} 
              />
            )}
            {activeTab === 'playbooks' && (
              <RetentionPlaybookCenter 
                customers={customers} 
                onTriggerPlaybook={handleTriggerPlaybook} 
              />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
