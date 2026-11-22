import React, { useState, useEffect } from 'react';
import { 
  Sliders, 
  Sparkles, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  DollarSign, 
  Users, 
  HeartHandshake,
  TrendingDown,
  RotateCcw
} from 'lucide-react';
import { predictCustomerChurn } from '../services/api';

export default function ChurnRiskSimulator({ initialCustomer }) {
  const [params, setParams] = useState({
    mrr_usd: initialCustomer?.mrr_usd || 8400,
    tenure_months: initialCustomer?.tenure_months || 18,
    contract_type: initialCustomer?.contract_type || 'Annual',
    support_tickets_30d: initialCustomer?.support_tickets_30d || 12,
    usage_decline_pct: initialCustomer?.usage_decline_pct || 38.5,
    nps_score: initialCustomer?.nps_score || 4
  });

  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);

  const calculateChurn = async () => {
    setLoading(true);
    const res = await predictCustomerChurn(params);
    setPrediction(res);
    setLoading(false);
  };

  useEffect(() => {
    calculateChurn();
  }, [params]);

  const handleChange = (field, val) => {
    setParams(prev => ({
      ...prev,
      [field]: field === 'contract_type' ? val : parseFloat(val)
    }));
  };

  const applyPreset = (type) => {
    if (type === 'anchor') {
      setParams({
        mrr_usd: 14500,
        tenure_months: 36,
        contract_type: 'Annual',
        support_tickets_30d: 2,
        usage_decline_pct: 2.0,
        nps_score: 10
      });
    } else if (type === 'friction') {
      setParams({
        mrr_usd: 2500,
        tenure_months: 3,
        contract_type: 'Monthly',
        support_tickets_30d: 6,
        usage_decline_pct: 48.0,
        nps_score: 4
      });
    } else if (type === 'critical') {
      setParams({
        mrr_usd: 18000,
        tenure_months: 12,
        contract_type: 'Annual',
        support_tickets_30d: 14,
        usage_decline_pct: 42.0,
        nps_score: 3
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Sliders className="w-5 h-5 text-purple-400" />
            Interactive Churn Risk & Retention Simulator
          </h2>
          <p className="text-xs text-slate-400">
            Model customer friction points, predict churn hazard probabilities, and simulate retention impact.
          </p>
        </div>

        {/* Presets */}
        <div className="flex items-center space-x-2">
          <span className="text-xs text-slate-400 font-mono">Load Cohorts:</span>
          <button
            onClick={() => applyPreset('anchor')}
            className="px-2.5 py-1 rounded bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-medium transition-colors"
          >
            Healthy Anchor
          </button>
          <button
            onClick={() => applyPreset('friction')}
            className="px-2.5 py-1 rounded bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-medium transition-colors"
          >
            Onboarding Friction
          </button>
          <button
            onClick={() => applyPreset('critical')}
            className="px-2.5 py-1 rounded bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-medium transition-colors"
          >
            Enterprise Risk
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sliders (7 cols) */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-purple-400" />
              Customer Health Telemetry Parameters
            </h3>
            <span className="text-xs text-slate-400 font-mono">Input Predictors</span>
          </div>

          {/* Monthly Recurring Revenue */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <label className="text-slate-300 font-medium">Monthly Recurring Revenue (MRR)</label>
              <span className="font-mono font-bold text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20">
                ${params.mrr_usd.toLocaleString()}/mo
              </span>
            </div>
            <input
              type="range"
              min="500"
              max="30000"
              step="500"
              value={params.mrr_usd}
              onChange={(e) => handleChange('mrr_usd', e.target.value)}
              className="w-full accent-purple-400 bg-slate-800 h-2 rounded-lg cursor-pointer"
            />
          </div>

          {/* Platform Usage Decline % */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <label className="text-slate-300 font-medium">Platform Usage Decline Rate (30d)</label>
              <span className="font-mono font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
                -{params.usage_decline_pct}%
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="75"
              step="1"
              value={params.usage_decline_pct}
              onChange={(e) => handleChange('usage_decline_pct', e.target.value)}
              className="w-full accent-rose-400 bg-slate-800 h-2 rounded-lg cursor-pointer"
            />
          </div>

          {/* Support Tickets (30d) */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <label className="text-slate-300 font-medium">Support Escalation Tickets (Last 30 Days)</label>
              <span className="font-mono font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                {params.support_tickets_30d} tickets
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="20"
              step="1"
              value={params.support_tickets_30d}
              onChange={(e) => handleChange('support_tickets_30d', e.target.value)}
              className="w-full accent-amber-400 bg-slate-800 h-2 rounded-lg cursor-pointer"
            />
          </div>

          {/* NPS Score */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <label className="text-slate-300 font-medium">Customer Net Promoter Score (NPS 0-10)</label>
              <span className="font-mono font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                {params.nps_score} / 10
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="10"
              step="1"
              value={params.nps_score}
              onChange={(e) => handleChange('nps_score', e.target.value)}
              className="w-full accent-cyan-400 bg-slate-800 h-2 rounded-lg cursor-pointer"
            />
          </div>

          {/* Contract Type & Tenure */}
          <div className="grid grid-cols-2 gap-4 pt-2">
            <div>
              <label className="text-xs text-slate-300 font-medium block mb-1">Contract Duration</label>
              <select
                value={params.contract_type}
                onChange={(e) => handleChange('contract_type', e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
              >
                <option value="Annual">Annual Commitment (Lower Risk)</option>
                <option value="Monthly">Month-to-Month (Higher Elasticity)</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-slate-300 font-medium block mb-1">Account Tenure (Months)</label>
              <input
                type="number"
                min="1"
                max="60"
                value={params.tenure_months}
                onChange={(e) => handleChange('tenure_months', e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-purple-500 font-mono"
              />
            </div>
          </div>
        </div>

        {/* Prediction Results (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  Live ML Churn Risk Output
                </h3>
                <span className="text-[11px] font-mono text-purple-400/90">Inference: &lt;5ms</span>
              </div>

              {/* Churn Risk Display */}
              <div className="text-center p-5 bg-slate-950/80 rounded-xl border border-slate-800/80">
                <div className="text-xs font-mono text-slate-400 uppercase tracking-wider mb-1">
                  Estimated Churn Probability
                </div>
                <div className={`text-4xl font-black font-mono tracking-tight ${
                  prediction?.risk_tier === 'CRITICAL'
                    ? 'text-rose-400'
                    : prediction?.risk_tier === 'HIGH_RISK'
                      ? 'text-amber-400'
                      : 'text-emerald-400'
                }`}>
                  {prediction ? `${prediction.churn_risk_pct}%` : 'Calculating...'}
                </div>
                <div className="text-xs text-slate-400 mt-2 font-mono">
                  Risk Tier:{' '}
                  <span className={`font-bold ${
                    prediction?.risk_tier === 'CRITICAL'
                      ? 'text-rose-400'
                      : prediction?.risk_tier === 'HIGH_RISK'
                        ? 'text-amber-400'
                        : 'text-emerald-400'
                  }`}>
                    {prediction?.risk_tier}
                  </span>
                </div>
              </div>

              {/* CLV */}
              <div className="mt-4 p-3.5 bg-slate-950/50 rounded-lg border border-slate-800/60 flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400">Projected Customer Lifetime Value</span>
                <span className="font-bold text-white text-sm">
                  ${prediction?.customer_lifetime_value_usd.toLocaleString()}
                </span>
              </div>

              {/* Feature Attribution Driver */}
              <div className="mt-4 p-3.5 bg-slate-950/50 rounded-lg border border-slate-800/60 text-xs">
                <span className="text-slate-500 block text-[10px] uppercase font-mono">Primary Churn Driver</span>
                <span className="font-bold text-rose-400 font-mono text-sm block mt-0.5">
                  {prediction?.primary_risk_driver}
                </span>
              </div>

              {/* Prescribed Playbook */}
              <div className="mt-4 p-4 bg-purple-950/20 rounded-lg border border-purple-500/30 text-xs">
                <div className="text-[11px] font-bold text-purple-300 mb-1 flex items-center gap-1.5">
                  <HeartHandshake className="w-3.5 h-3.5 text-purple-400" />
                  Prescribed Retention Strategy
                </div>
                <p className="text-slate-200 leading-relaxed font-medium">
                  {prediction?.prescribed_playbook}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
