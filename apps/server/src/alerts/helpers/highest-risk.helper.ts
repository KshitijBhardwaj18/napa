import { RiskLevel } from '@repo/db';
import { Alert } from '@repo/db';

export const RISK_PRIORITY: Record<RiskLevel, number> = {
  [RiskLevel.NONE]: 0,
  [RiskLevel.LOW]: 1,
  [RiskLevel.MEDIUM]: 2,
  [RiskLevel.HIGH]: 3,
  [RiskLevel.CRITICAL]: 4,
};

export const getHighestRiskSummary = (
  alerts: Alert[]
): {
  riskLevel: RiskLevel;
  reasons?: string;
} => {
  let highestRiskLevel: RiskLevel = RiskLevel.NONE;
  const reasons = new Set<string>();

  for (const alert of alerts) {
    // collect reasons
    if (alert.description) {
      reasons.add(alert.description);
    }

    // determine highest severity
    if (RISK_PRIORITY[alert.riskLevel] > RISK_PRIORITY[highestRiskLevel]) {
      highestRiskLevel = alert.riskLevel;
    }
  }

  return {
    riskLevel: highestRiskLevel,
    reasons: Array.from(reasons).join(', '),
  };
};

export const getRiskPriority = (riskLevel: RiskLevel) => {
  if (riskLevel === RiskLevel.NONE) return 0;
  if (riskLevel === RiskLevel.LOW) return 1;
  if (riskLevel === RiskLevel.MEDIUM) return 2;
  if (riskLevel === RiskLevel.HIGH) return 3;
  if (riskLevel === RiskLevel.CRITICAL) return 4;
  return 0; // fallback
};
