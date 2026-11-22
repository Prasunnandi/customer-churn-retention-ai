import React from 'react';
import { 
  Users, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  DollarSign, 
  TrendingDown, 
  ShieldAlert, 
  Sparkles,
  ArrowRight,
  Send,
  Building2
} from 'lucide-react';

export default function CustomerCohortDashboard({ customers, onSelectForSim, onTriggerPlaybook }) {
  const getRiskBadge = (tier, pct) => {
    switch (tier) {
      case 'CRITICAL':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold font-mono bg-rose-500/20 text-rose-300 border border-rose-500/30">
            <AlertTriangle className="w-3 h-3 mr-1 text-rose-400" />
            CRITICAL ({pct}%)
          </span>
        );
      case 'HIGH_RISK':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold font-mono bg-amber-500/20 text-amber-300 border border-amber-500/30">
            <Clock className="w-3 h-3 mr-1 text-amber-400" />
            HIGH RISK ({pct}%)
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-400" />
            HEALTHY ({pct}%)
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-purple-400" />
            B2B SaaS Customer Churn & Health Cohorts
          </h2>
          <p className="text-xs text-slate-400">
            Machine learning churn probability scoring, feature attribution, and automated retention playbooks.
          </p>
        </div>

        <div className="text-xs font-mono text-slate-400 bg-slate-900 px-3 py-1.5 rounded border border-slate-800">
          Trained on Kaggle SaaS Churn & Retention Benchmark
        </div>
      </div>

      {/* Customer Account Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {customers.map((c) => {
          const isCritical = c.risk_tier === 'CRITICAL';
          const isHigh = c.risk_tier === 'HIGH_RISK';

          return (
            <div 
              key={c.customer_id}
              className={`bg-slate-900 rounded-xl border p-5 flex flex-col justify-between shadow-sm transition-all hover:border-slate-700 ${
                isCritical 
                  ? 'border-rose-500/40 bg-gradient-to-b from-slate-900 to-rose-950/10' 
                  : isHigh 
                    ? 'border-amber-500/40' 
                    : 'border-slate-800'
              }`}
            >
              <div>
                {/* Header */}
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                    {c.customer_id}
                  </span>
                  {getRiskBadge(c.risk_tier, c.churn_risk_pct)}
                </div>

                <h3 className="text-base font-bold text-white mt-1">{c.company_name}</h3>
                <p className="text-[11px] text-slate-400">{c.industry} • {c.contract_type} Contract</p>

                {/* MRR & CLV Panel */}
                <div className="mt-4 p-3 bg-slate-950/60 rounded-lg border border-slate-800/80">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 font-mono">Monthly Recurring Rev</span>
                    <span className="font-mono font-bold text-white text-sm">
                      ${c.mrr_usd.toLocaleString('en-US', { minimumFractionDigits: 2 })}/mo
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-xs mt-1.5 pt-1.5 border-t border-slate-800/60">
                    <span className="text-slate-400 font-mono">Customer Lifetime Value</span>
                    <span className="font-mono font-bold text-purple-400">
                      ${c.clv_usd.toLocaleString()}
                    </span>
                  </div>

                  {/* Churn Progress */}
                  <div className="mt-3">
                    <div className="flex justify-between text-[11px] mb-1 font-mono">
                      <span className="text-slate-400">Estimated Churn Hazard</span>
                      <span className={`font-bold ${isCritical ? 'text-rose-400' : isHigh ? 'text-amber-400' : 'text-emerald-400'}`}>
                        {c.churn_risk_pct}%
                      </span>
                    </div>
                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${
                          isCritical ? 'bg-rose-500' : isHigh ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${c.churn_risk_pct}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                {/* Health Metrics Chips */}
                <div className="grid grid-cols-3 gap-2 mt-3 text-xs font-mono text-center">
                  <div className="p-2 bg-slate-950/40 rounded border border-slate-800/60">
                    <span className="text-slate-400 block text-[10px]">Tenure</span>
                    <span className="font-bold text-white">{c.tenure_months}m</span>
                  </div>
                  <div className="p-2 bg-slate-950/40 rounded border border-slate-800/60">
                    <span className="text-slate-400 block text-[10px]">Tickets (30d)</span>
                    <span className={`font-bold ${c.support_tickets_30d > 8 ? 'text-rose-400' : 'text-white'}`}>
                      {c.support_tickets_30d}
                    </span>
                  </div>
                  <div className="p-2 bg-slate-950/40 rounded border border-slate-800/60">
                    <span className="text-slate-400 block text-[10px]">Usage Drop</span>
                    <span className={`font-bold ${c.usage_decline_pct > 20 ? 'text-rose-400' : 'text-emerald-400'}`}>
                      -{c.usage_decline_pct}%
                    </span>
                  </div>
                </div>

                {/* Primary Risk Driver */}
                <div className="mt-3 p-2.5 bg-slate-950/40 rounded border border-slate-800/60 text-xs">
                  <div className="text-[10px] text-slate-400 font-mono uppercase tracking-wider mb-0.5">
                    Primary Risk Attribution
                  </div>
                  <p className="text-slate-200 text-[11px] font-medium leading-tight">{c.primary_risk_driver}</p>
                </div>

                {/* Prescribed Retention Playbook */}
                <div className="mt-2.5 p-2.5 bg-purple-950/20 rounded border border-purple-500/30 text-xs">
                  <div className="text-[10px] text-purple-300 font-bold uppercase tracking-wider mb-0.5 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-purple-400" /> Prescribed Playbook
                  </div>
                  <p className="text-purple-200/90 text-[11px] font-medium leading-tight">{c.prescribed_playbook}</p>
                </div>
              </div>

              {/* Actions */}
              <div className="mt-4 pt-3 border-t border-slate-800 flex items-center gap-2">
                <button
                  onClick={() => onTriggerPlaybook(c.customer_id)}
                  disabled={c.playbook_status === 'TRIGGERED'}
                  className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center space-x-1 ${
                    c.playbook_status === 'TRIGGERED'
                      ? 'bg-slate-800 text-slate-500 border border-slate-700/50 cursor-not-allowed'
                      : 'bg-purple-600 hover:bg-purple-500 text-white shadow'
                  }`}
                >
                  <Send className="w-3 h-3" />
                  <span>{c.playbook_status === 'TRIGGERED' ? 'Playbook Dispatched' : 'Trigger Playbook'}</span>
                </button>

                <button
                  onClick={() => onSelectForSim(c)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors"
                  title="Simulate in Churn Lab"
                >
                  <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
