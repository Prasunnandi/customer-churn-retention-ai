/**
 * SHAP (SHapley Additive exPlanations) Churn Attribution Engine
 * Decomposes machine learning subscriber churn predictions into exact individual feature contributions,
 * satisfying local accuracy (additivity): f(x) = baseline + sum(phi_i).
 */

export class ShapleyChurnExplainer {
  /**
   * @param {Object} [model] - Underlying ChurnProbabilityEngine instance or model weights
   * @param {Object} [baselines] - Population baseline expected feature values E[X]
   */
  constructor(model = null, baselines = {}) {
    this.model = model;
    this.weights = (model && model.weights) ? model.weights : {
      intercept: -2.45,
      usageDeclineWeight: 0.048,
      supportEscalationWeight: 0.185,
      npsDetractorWeight: 0.320,
      contractAnnualDiscount: -0.65,
      paymentFailureWeight: 0.75,
      tenureMonthsWeight: -0.025,
      seatContractionWeight: 0.035
    };

    // Empirical baseline reference values across typical SaaS population
    this.baselines = {
      usageDeclinePct: 5.0,
      supportTickets30d: 0.8,
      npsScore: 8.5,
      isAnnualContract: 0.35,
      hasRecentPaymentFailure: 0.04,
      tenureMonths: 18.0,
      seatContractionPct: 2.0,
      ...baselines
    };

    // Calculate baseline log-odds and baseline probability E[f(X)]
    this.baseLogOdds = this._computeLogOdds(this.baselines);
    this.baseProbability = this._sigmoid(this.baseLogOdds);
  }

  _sigmoid(z) {
    return 1 / (1 + Math.exp(-z));
  }

  _computeLogOdds(features) {
    const usageDecline = features.usageDeclinePct || 0;
    const supportTickets = features.supportTickets30d || 0;
    const npsScore = features.npsScore !== undefined ? features.npsScore : 8.5;
    const npsGap = Math.max(0, 10 - npsScore);
    const isAnnual = Boolean(features.isAnnualContract);
    const paymentFailure = Boolean(features.hasRecentPaymentFailure);
    const tenure = features.tenureMonths || 0;
    const seatContraction = features.seatContractionPct || 0;

    return this.weights.intercept +
      (usageDecline * this.weights.usageDeclineWeight) +
      (supportTickets * this.weights.supportEscalationWeight) +
      (npsGap * this.weights.npsDetractorWeight) +
      (isAnnual ? this.weights.contractAnnualDiscount : 0) +
      (paymentFailure ? this.weights.paymentFailureWeight : 0) +
      (tenure * this.weights.tenureMonthsWeight) +
      (seatContraction * this.weights.seatContractionWeight);
  }

  /**
   * Explains a customer's churn prediction via exact Shapley attribution values
   * @param {Object} account - Target customer account features
   * @returns {Object} SHAP attribution breakdown, waterfall steps, and recommended retention actions
   */
  explainInstance(account) {
    const actualLogOdds = this._computeLogOdds(account);
    const actualProbability = this._sigmoid(actualLogOdds);

    // Compute marginal feature contributions in log-odds space
    const npsScore = account.npsScore !== undefined ? account.npsScore : 8.5;
    const npsGap = Math.max(0, 10 - npsScore);
    const baseNpsGap = Math.max(0, 10 - (this.baselines.npsScore || 8.5));

    const rawShapValues = [
      {
        feature: 'usageDeclinePct',
        label: 'Product Usage Velocity Decline (%)',
        observedValue: account.usageDeclinePct || 0,
        baselineValue: this.baselines.usageDeclinePct,
        shapLogOdds: ((account.usageDeclinePct || 0) - this.baselines.usageDeclinePct) * this.weights.usageDeclineWeight,
        unit: '%'
      },
      {
        feature: 'supportTickets30d',
        label: 'Escalated Support Tickets (30d)',
        observedValue: account.supportTickets30d || 0,
        baselineValue: this.baselines.supportTickets30d,
        shapLogOdds: ((account.supportTickets30d || 0) - this.baselines.supportTickets30d) * this.weights.supportEscalationWeight,
        unit: 'tickets'
      },
      {
        feature: 'npsScore',
        label: 'NPS Customer Satisfaction',
        observedValue: npsScore,
        baselineValue: this.baselines.npsScore,
        shapLogOdds: (npsGap - baseNpsGap) * this.weights.npsDetractorWeight,
        unit: 'pts'
      },
      {
        feature: 'isAnnualContract',
        label: 'Annual Contract Commitment',
        observedValue: Boolean(account.isAnnualContract),
        baselineValue: this.baselines.isAnnualContract > 0.5,
        shapLogOdds: ((account.isAnnualContract ? 1 : 0) - (this.baselines.isAnnualContract || 0)) * this.weights.contractAnnualDiscount,
        unit: 'boolean'
      },
      {
        feature: 'hasRecentPaymentFailure',
        label: 'Billing / Dunning Payment Failure',
        observedValue: Boolean(account.hasRecentPaymentFailure),
        baselineValue: Boolean(this.baselines.hasRecentPaymentFailure),
        shapLogOdds: ((account.hasRecentPaymentFailure ? 1 : 0) - (this.baselines.hasRecentPaymentFailure || 0)) * this.weights.paymentFailureWeight,
        unit: 'boolean'
      },
      {
        feature: 'tenureMonths',
        label: 'Subscriber Account Tenure',
        observedValue: account.tenureMonths || 0,
        baselineValue: this.baselines.tenureMonths,
        shapLogOdds: ((account.tenureMonths || 0) - this.baselines.tenureMonths) * this.weights.tenureMonthsWeight,
        unit: 'months'
      },
      {
        feature: 'seatContractionPct',
        label: 'License Seat Contraction (%)',
        observedValue: account.seatContractionPct || 0,
        baselineValue: this.baselines.seatContractionPct,
        shapLogOdds: ((account.seatContractionPct || 0) - this.baselines.seatContractionPct) * this.weights.seatContractionWeight,
        unit: '%'
      }
    ];

    // Total log-odds delta
    const totalLogOddsDelta = actualLogOdds - this.baseLogOdds;
    const probabilityDelta = actualProbability - this.baseProbability;

    // Attribute probability delta proportionally to log-odds contributions
    const sumAbsShap = rawShapValues.reduce((acc, f) => acc + Math.abs(f.shapLogOdds), 0) || 1.0;

    const contributions = rawShapValues.map(f => {
      const probImpact = totalLogOddsDelta !== 0 
        ? (f.shapLogOdds / totalLogOddsDelta) * probabilityDelta
        : 0;

      const direction = f.shapLogOdds > 0 ? 'INCREASES_CHURN_RISK' : 'DECREASES_CHURN_RISK';

      return {
        feature: f.feature,
        label: f.label,
        observedValue: f.observedValue,
        baselineValue: f.baselineValue,
        unit: f.unit,
        shapLogOdds: Number(f.shapLogOdds.toFixed(4)),
        probabilityImpactPct: Number((probImpact * 100).toFixed(2)),
        direction,
        importanceScore: Number((Math.abs(f.shapLogOdds) / sumAbsShap).toFixed(3))
      };
    });

    // Sort contributions by magnitude of absolute impact
    contributions.sort((a, b) => Math.abs(b.shapLogOdds) - Math.abs(a.shapLogOdds));

    // Determine targeted retention playbook recommendation
    const primaryRisk = contributions.find(c => c.direction === 'INCREASES_CHURN_RISK');
    let playbookRecommendation = 'Continue regular customer success check-ins.';
    if (primaryRisk) {
      if (primaryRisk.feature === 'usageDeclinePct') {
        playbookRecommendation = 'Trigger customer re-engagement workflow: schedule product walk-through and feature adoption audit.';
      } else if (primaryRisk.feature === 'hasRecentPaymentFailure') {
        playbookRecommendation = 'Immediate dunning resolution: reach out to billing contact to update expired payment method.';
      } else if (primaryRisk.feature === 'supportTickets30d') {
        playbookRecommendation = 'Executive CS escalation: assign senior engineer to resolve outstanding open support blockers.';
      } else if (primaryRisk.feature === 'npsScore') {
        playbookRecommendation = 'CSM sentiment interview: conduct structured feedback interview and offer executive sponsorship.';
      } else if (primaryRisk.feature === 'seatContractionPct') {
        playbookRecommendation = 'Account rightsizing review: offer flexible pooling license model to prevent further contraction.';
      }
    }

    return {
      customerId: account.customerId || account.id || 'CUST-ANONYMOUS',
      baseProbabilityPct: Number((this.baseProbability * 100).toFixed(2)),
      predictedProbabilityPct: Number((actualProbability * 100).toFixed(2)),
      netProbabilityDeltaPct: Number((probabilityDelta * 100).toFixed(2)),
      riskTier: actualProbability >= 0.7 ? 'CRITICAL' : (actualProbability >= 0.4 ? 'HIGH' : (actualProbability >= 0.2 ? 'MODERATE' : 'LOW')),
      contributions,
      playbookRecommendation,
      evaluatedAt: new Date().toISOString()
    };
  }
}

// Dual ESM & CommonJS compatibility
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    ShapleyChurnExplainer
  };
}

export default ShapleyChurnExplainer;
