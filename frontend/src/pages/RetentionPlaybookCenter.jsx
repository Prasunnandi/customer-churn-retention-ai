import React from 'react';
import { 
  HeartHandshake, 
  Send, 
  CheckCircle2, 
  Clock, 
  ShieldCheck, 
  Sparkles, 
  FileText,
  Zap
} from 'lucide-react';

export default function RetentionPlaybookCenter({ customers, onTriggerPlaybook }) {
  const playbooks = [
    {
      id: 'PB-01',
      title: 'Executive CS Outreach & Dedicated Engineer',
      targetTier: 'CRITICAL',
      timing: 'Immediate within 4 hours',
      actionType: 'Human Escalation',
      description: 'Assign VP of Customer Success and Lead Solutions Architect to address chronic API errors and SLA escalations.'
    },
    {
      id: 'PB-02',
      title: 'In-App Re-Engagement & 20% Annual Contract Offer',
      targetTier: 'CRITICAL / HIGH',
      timing: 'Triggered upon -30% usage drop',
      actionType: 'Automated Commercial In-App',
      description: 'Deliver targeted walkthrough modals showing unused platform modules with a pre-approved 20% discount on 1-year prepayment.'
    },
    {
      id: 'PB-03',
      title: 'Quarterly Business Review (QBR) & On-Site Training',
      targetTier: 'HIGH_RISK',
      timing: 'Bi-annual schedule',
      actionType: 'Customer Success Review',
      description: 'Conduct strategic ROI analysis with customer executive sponsors and provide team-wide training for inactive seat holders.'
    },
    {
      id: 'PB-04',
      title: 'Customer Advisory Board & Beta Cluster Expansion',
      targetTier: 'HEALTHY',
      timing: 'Ongoing',
      actionType: 'Expansion & Advocacy',
      description: 'Invite high-health anchor accounts to early roadmap councils and propose multi-region infrastructure upsells.'
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <HeartHandshake className="w-5 h-5 text-purple-400" />
          Automated Retention Playbooks & Intervention Hub
        </h2>
        <p className="text-xs text-slate-400">
          Standardized retention interventions triggered automatically when accounts enter high-risk thresholds.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {playbooks.map(pb => (
          <div key={pb.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                {pb.id}
              </span>
              <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                pb.targetTier.includes('CRITICAL')
                  ? 'bg-rose-500/10 text-rose-300 border-rose-500/20'
                  : pb.targetTier.includes('HIGH')
                    ? 'bg-amber-500/10 text-amber-300 border-amber-500/20'
                    : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
              }`}>
                {pb.targetTier}
              </span>
            </div>

            <h3 className="text-base font-bold text-white">{pb.title}</h3>
            <p className="text-xs text-slate-300 leading-relaxed">{pb.description}</p>

            <div className="pt-2 border-t border-slate-800 flex justify-between text-xs font-mono text-slate-400">
              <span>SLA: {pb.timing}</span>
              <span className="text-purple-400 font-medium">{pb.actionType}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
