import { RiskLevelEnum } from '@repo/shared-types/enums';
import { AlertType } from '@repo/shared-types/types';

export const RISK_PRIORITY: Record<RiskLevelEnum, number> = {
  [RiskLevelEnum.NONE]: 0,
  [RiskLevelEnum.LOW]: 1,
  [RiskLevelEnum.MEDIUM]: 2,
  [RiskLevelEnum.HIGH]: 3,
  [RiskLevelEnum.CRITICAL]: 4,
};

export const getHighestRiskSummary = (
  alerts: AlertType[],
): {
  riskLevel: RiskLevelEnum;
  reasons?: string;
} => {
  let highestRiskLevel = RiskLevelEnum.NONE;
  const reasons = new Set<string>();

  for (const alert of alerts) {
    // collect reasons
    if (alert.description) {
      reasons.add(alert.description);
    }

    // determine highest severity
    if (RISK_PRIORITY[alert.riskLevel] > RISK_PRIORITY[highestRiskLevel]) {
      highestRiskLevel = alert.riskLevel as RiskLevelEnum;
    }
  }

  return {
    riskLevel: highestRiskLevel,
    reasons: Array.from(reasons).join(', '),
  };
};

export const getRiskPriority = (riskLevel: RiskLevelEnum) => {
  if (riskLevel === RiskLevelEnum.NONE) return 0;
  if (riskLevel === RiskLevelEnum.LOW) return 1;
  if (riskLevel === RiskLevelEnum.MEDIUM) return 2;
  if (riskLevel === RiskLevelEnum.HIGH) return 3;
  if (riskLevel === RiskLevelEnum.CRITICAL) return 4;
  return 0; // fallback
};
