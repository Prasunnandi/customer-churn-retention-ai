import React, { useState, useMemo } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  DollarSign,
  Filter,
  Flame,
  Layers,
  Search,
  ShieldAlert,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  UserCheck,
  Users,
  Zap
} from 'lucide-react';

const DEFAULT_ACCOUNTS = [
  {
    id: 'acc-101',
    name: 'AcroCorp Industries',
    planTier: 'ENTERPRISE',
    mrr: 12500,
    ltv: 89000,
    churnProbability: 0.82,
    tenureMonths: 18,
    primaryRiskFactor: 'Support escalation unaddressed for 14 days',
    healthScore: 32,
    assignedCsm: 'Sarah Miller'
  },
  {
    id: 'acc-102',
    name: 'Nexus FinTech Labs',
    planTier: 'ENTERPRISE',
    mrr: 9800,
    ltv: 72000,
    churnProbability: 0.74,
    tenureMonths: 24,
    primaryRiskFactor: 'Seat utilization dropped from 85% to 32%',
    healthScore: 41,
    assignedCsm: 'Alex Rivera'
  },
  {
    id: 'acc-103',
    name: 'Vanguard Global Logistics',
    planTier: 'ENTERPRISE',
    mrr: 15400,
    ltv: 110000,
    churnProbability: 0.18,
    tenureMonths: 36,
    primaryRiskFactor: 'Stable high-frequency API usage',
    healthScore: 94,
    assignedCsm: 'Sarah Miller'
  },
  {
    id: 'acc-104',
    name: 'CloudSync Solutions',
    planTier: 'GROWTH',
    mrr: 4200,
    ltv: 38000,
    churnProbability: 0.68,
    tenureMonths: 9,
    primaryRiskFactor: 'Key champion left company 3 weeks ago',
    healthScore: 45,
    assignedCsm: 'David Chen'
  },
  {
    id: 'acc-105',
    name: 'Hyperion BioPharma',
    planTier: 'ENTERPRISE',
    mrr: 11200,
    ltv: 95000,
    churnProbability: 0.22,
    tenureMonths: 28,
    primaryRiskFactor: 'Expanding contract by +40 seats next month',
    healthScore: 91,
    assignedCsm: 'Alex Rivera'
  },
  {
    id: 'acc-106',
    name: 'MetricFlow Analytics',
    planTier: 'GROWTH',
    mrr: 3800,
    ltv: 34000,
    churnProbability: 0.29,
    tenureMonths: 14,
    primaryRiskFactor: 'Healthy recurring workflow triggers',
    healthScore: 82,
    assignedCsm: 'David Chen'
  },
  {
    id: 'acc-107',
    name: 'Starlight E-Commerce',
    planTier: 'STARTER',
    mrr: 1200,
    ltv: 14500,
    churnProbability: 0.88,
    tenureMonths: 5,
    primaryRiskFactor: 'Zero logins recorded in last 30 days',
    healthScore: 22,
    assignedCsm: 'Unassigned (Automated)'
  },
  {
    id: 'acc-108',
    name: 'Beacon Health Systems',
    planTier: 'ENTERPRISE',
    mrr: 14000,
    ltv: 104000,
    churnProbability: 0.65,
    tenureMonths: 22,
    primaryRiskFactor: 'Security compliance review pending SOC 2 update',
    healthScore: 48,
    assignedCsm: 'Sarah Miller'
  },
  {
    id: 'acc-109',
    name: 'Apex Robotics Inc',
    planTier: 'GROWTH',
    mrr: 4500,
    ltv: 42000,
    churnProbability: 0.15,
    tenureMonths: 19,
    primaryRiskFactor: 'High feature adoption across team',
    healthScore: 96,
    assignedCsm: 'David Chen'
  },
  {
    id: 'acc-110',
    name: 'Horizon Digital Media',
    planTier: 'STARTER',
    mrr: 950,
    ltv: 9500,
    churnProbability: 0.35,
    tenureMonths: 8,
    primaryRiskFactor: 'Moderate weekly usage',
    healthScore: 78,
    assignedCsm: 'Unassigned (Automated)'
  }
];

export default function ChurnRiskMatrix({
  accounts = DEFAULT_ACCOUNTS,
  onLaunchRescueCampaign
}) {
  const [selectedAccountId, setSelectedAccountId] = useState(accounts[0]?.id || null);
  const [tierFilter, setTierFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [minChurnProb, setMinChurnProb] = useState(0);

  const filteredAccounts = useMemo(() => {
    return accounts.filter(acc => {
      const matchTier = tierFilter === 'ALL' || acc.planTier === tierFilter;
      const matchSearch = !searchQuery || 
        acc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        acc.primaryRiskFactor.toLowerCase().includes(searchQuery.toLowerCase());
      const matchProb = acc.churnProbability >= minChurnProb;
      return matchTier && matchSearch && matchProb;
    });
  }, [accounts, tierFilter, searchQuery, minChurnProb]);

  const selectedAccount = useMemo(() => {
    return accounts.find(a => a.id === selectedAccountId) || accounts[0];
  }, [accounts, selectedAccountId]);

  // High-risk high-value calculation
  const metrics = useMemo(() => {
    const atRiskAccounts = accounts.filter(a => a.churnProbability >= 0.5);
    const criticalRescueAccounts = accounts.filter(a => a.churnProbability >= 0.5 && a.ltv >= 50000);
    const totalArrAtRisk = Math.round(atRiskAccounts.reduce((acc, a) => acc + (a.mrr * 12), 0));
    return {
      totalAtRiskCount: atRiskAccounts.length,
      criticalRescueCount: criticalRescueAccounts.length,
      totalArrAtRisk
    };
  }, [accounts]);

  // Coordinate mapper for SVG (viewBox: 800 x 450)
  // X: Churn probability 0.0 -> 1.0 (margin 60 to 760)
  // Y: LTV $0 -> $120,000 (margin 390 down to 40)
  const mapCoords = (churnProb, ltv) => {
    const x = 70 + (churnProb * 690);
    const clampedLtv = Math.min(120000, Math.max(0, ltv));
    const y = 390 - ((clampedLtv / 120000) * 350);
    return { x, y };
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-6 text-slate-100">
      {/* Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-white flex items-center space-x-2">
              <span>Customer Churn Risk vs. LTV Scatter Matrix</span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 font-mono font-normal">
                Predictive ML Radar
              </span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Multi-factor churn probability plotted against Customer Lifetime Value to triage high-touch retention campaigns
            </p>
          </div>
        </div>

        {/* Global At-Risk ARR Pill */}
        <div className="p-3 bg-slate-950/80 border border-slate-800 rounded-xl text-right">
          <span className="text-[10px] text-slate-400 uppercase tracking-wider block">ARR At Imminent Churn Risk</span>
          <span className="text-xl font-bold font-mono text-rose-400">
            ${(metrics.totalArrAtRisk / 1000).toFixed(0)}k <span className="text-xs text-slate-400 font-normal">({metrics.criticalRescueCount} Enterprise)</span>
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center space-x-2 bg-slate-950/60 border border-slate-800 px-3 py-1.5 rounded-xl flex-1 max-w-sm">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search account name or risk factor..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent border-none outline-none text-slate-200 placeholder-slate-500 w-full text-xs font-mono"
          />
        </div>

        <div className="flex items-center space-x-2">
          <div className="flex items-center space-x-1 bg-slate-950/60 border border-slate-800 p-1 rounded-xl">
            {['ALL', 'ENTERPRISE', 'GROWTH', 'STARTER'].map(tier => (
              <button
                key={tier}
                onClick={() => setTierFilter(tier)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors ${
                  tierFilter === tier
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tier}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* SVG Scatter Plot Canvas */}
      <div className="relative bg-slate-950 border border-slate-800 rounded-2xl p-4 overflow-hidden shadow-inner">
        <svg
          viewBox="0 0 800 450"
          className="w-full h-auto max-h-[440px] select-none"
        >
          {/* Quadrant Background Shading */}
          {/* Top-Right Quadrant: Critical Rescue (Red tint) */}
          <rect x="415" y="40" width="345" height="175" fill="rgba(244, 63, 94, 0.05)" />
          {/* Top-Left Quadrant: Core Champions (Emerald tint) */}
          <rect x="70" y="40" width="345" height="175" fill="rgba(16, 185, 129, 0.04)" />
          {/* Bottom-Right Quadrant: Low-Value Churn (Amber tint) */}
          <rect x="415" y="215" width="345" height="175" fill="rgba(245, 158, 11, 0.03)" />
          {/* Bottom-Left Quadrant: Safe Core (Blue tint) */}
          <rect x="70" y="215" width="345" height="175" fill="rgba(14, 165, 233, 0.02)" />

          {/* Grid lines */}
          <line x1="70" y1="215" x2="760" y2="215" stroke="#334155" strokeWidth="1" strokeDasharray="3,3" />
          <line x1="415" y1="40" x2="415" y2="390" stroke="#334155" strokeWidth="1" strokeDasharray="3,3" />

          {/* Quadrant Labels */}
          <text x="750" y="55" textAnchor="end" className="text-[10px] font-mono font-bold fill-rose-400/80 uppercase">
            QUADRANT I: CRITICAL RESCUE (HIGH LTV + HIGH CHURN)
          </text>
          <text x="80" y="55" textAnchor="start" className="text-[10px] font-mono font-bold fill-emerald-400/80 uppercase">
            QUADRANT II: CHAMPIONS & SAFE CORE
          </text>
          <text x="750" y="380" textAnchor="end" className="text-[10px] font-mono font-bold fill-amber-400/80 uppercase">
            QUADRANT IV: LOW-LTV CHURN DRIFT
          </text>
          <text x="80" y="380" textAnchor="start" className="text-[10px] font-mono font-bold fill-slate-500 uppercase">
            QUADRANT III: STANDARD ACTIVE
          </text>

          {/* Axes */}
          <line x1="70" y1="390" x2="760" y2="390" stroke="#475569" strokeWidth="1.5" />
          <line x1="70" y1="40" x2="70" y2="390" stroke="#475569" strokeWidth="1.5" />

          {/* Y Axis Ticks ($ LTV) */}
          {[0, 30000, 60000, 90000, 120000].map(val => {
            const y = 390 - ((val / 120000) * 350);
            return (
              <g key={`y-${val}`}>
                <line x1="65" y1={y} x2="70" y2={y} stroke="#64748b" strokeWidth="1" />
                <text x="60" y={y + 3} textAnchor="end" className="text-[9px] font-mono fill-slate-400">
                  ${(val / 1000)}k
                </text>
              </g>
            );
          })}

          {/* X Axis Ticks (Churn Prob) */}
          {[0, 0.25, 0.5, 0.75, 1.0].map(p => {
            const x = 70 + (p * 690);
            return (
              <g key={`x-${p}`}>
                <line x1={x} y1="390" x2={x} y2="395" stroke="#64748b" strokeWidth="1" />
                <text x={x} y="410" textAnchor="middle" className="text-[9px] font-mono fill-slate-400">
                  {Math.round(p * 100)}%
                </text>
              </g>
            );
          })}

          {/* Axis Titles */}
          <text x="415" y="435" textAnchor="middle" className="text-[10px] font-mono fill-slate-300 font-semibold uppercase tracking-wider">
            Predicted Churn Probability (%)
          </text>
          <text x="20" y="215" textAnchor="middle" transform="rotate(-90, 20, 215)" className="text-[10px] font-mono fill-slate-300 font-semibold uppercase tracking-wider">
            Customer Lifetime Value (LTV USD)
          </text>

          {/* Account Bubble Nodes */}
          {filteredAccounts.map(acc => {
            const { x, y } = mapCoords(acc.churnProbability, acc.ltv);
            const isSelected = selectedAccountId === acc.id;
            const isCritical = acc.churnProbability >= 0.5 && acc.ltv >= 50000;
            const isAtRisk = acc.churnProbability >= 0.5;

            // Radius scales with MRR (between 8 and 20 px)
            const radius = Math.max(8, Math.min(22, 6 + (acc.mrr / 1000)));

            const fillColor = isCritical 
              ? 'rgba(244, 63, 94, 0.65)' 
              : isAtRisk 
              ? 'rgba(245, 158, 11, 0.60)' 
              : 'rgba(16, 185, 129, 0.55)';
            const strokeColor = isCritical ? '#f43f5e' : (isAtRisk ? '#f59e0b' : '#10b981');

            return (
              <g
                key={acc.id}
                onClick={() => setSelectedAccountId(acc.id)}
                className="cursor-pointer group"
              >
                {/* Ping animation for critical accounts */}
                {isCritical && (
                  <circle
                    cx={x}
                    cy={y}
                    r={radius + 8}
                    fill="none"
                    stroke="#f43f5e"
                    strokeWidth="1.2"
                    className="animate-ping opacity-60"
                  />
                )}

                <circle
                  cx={x}
                  cy={y}
                  r={radius}
                  fill={fillColor}
                  stroke={isSelected ? '#ffffff' : strokeColor}
                  strokeWidth={isSelected ? '2.5' : '1.5'}
                  className="transition-transform duration-200 group-hover:scale-110"
                />

                {/* Account Name Label */}
                <text
                  x={x}
                  y={y - radius - 4}
                  textAnchor="middle"
                  className="text-[9px] font-mono fill-slate-300 group-hover:fill-white font-semibold pointer-events-none"
                >
                  {acc.name.split(' ')[0]}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected Account Deep-Dive Inspector */}
      {selectedAccount && (
        <div className="p-4 rounded-xl border border-slate-800 bg-slate-950/80 space-y-3.5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-bold text-white tracking-tight">{selectedAccount.name}</span>
                <span className="text-[10px] font-mono bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                  {selectedAccount.planTier}
                </span>
                <span className="text-[10px] font-mono text-slate-500">
                  {selectedAccount.id}
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">Assigned CSM: <strong className="text-slate-200">{selectedAccount.assignedCsm}</strong></p>
            </div>

            <div className="flex items-center space-x-2">
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                selectedAccount.churnProbability >= 0.5
                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                  : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
              }`}>
                {(selectedAccount.churnProbability * 100).toFixed(0)}% Churn Probability
              </span>

              {selectedAccount.churnProbability >= 0.5 && (
                <button
                  type="button"
                  onClick={() => onLaunchRescueCampaign && onLaunchRescueCampaign(selectedAccount)}
                  className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center space-x-1 shadow-sm transition-colors"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Launch Retention Playbook</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
            <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
              <span className="text-slate-500 text-[10px] block">Customer Lifetime Value (LTV)</span>
              <span className="text-base font-bold text-white mt-0.5 block">${selectedAccount.ltv.toLocaleString()}</span>
            </div>
            <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
              <span className="text-slate-500 text-[10px] block">Monthly Recurring Revenue (MRR)</span>
              <span className="text-base font-bold text-emerald-400 mt-0.5 block">${selectedAccount.mrr.toLocaleString()}</span>
            </div>
            <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
              <span className="text-slate-500 text-[10px] block">Account Tenure</span>
              <span className="text-base font-bold text-cyan-400 mt-0.5 block">{selectedAccount.tenureMonths} Months</span>
            </div>
            <div className="bg-slate-900/80 p-2.5 rounded-lg border border-slate-800">
              <span className="text-slate-500 text-[10px] block">Customer Health Score</span>
              <span className={`text-base font-bold mt-0.5 block ${selectedAccount.healthScore < 50 ? 'text-rose-400' : 'text-emerald-400'}`}>
                {selectedAccount.healthScore} / 100
              </span>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-xs flex items-start space-x-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <span className="text-slate-400 text-[10px] uppercase font-mono block">Primary ML Churn Attribution Factor:</span>
              <p className="text-slate-200 mt-0.5 font-medium">{selectedAccount.primaryRiskFactor}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
