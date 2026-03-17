import React from 'react';
import AlertCard from './AlertCard';
import { RiskLevelEnum } from '@repo/shared-types/enums';
import { useAlertsMetrics } from '@/queries/alerts';
import { DataLoader } from '@/components/general/DataLoader';
import AlertDetails from './AlertDetails';
import DownloadReportCard from '../DownloadReportCard';
import { useAuth } from '@/contexts/AuthContext';
import { DelegatePermissionLevelEnum, UserRoleEnum } from '@repo/shared-types/enums';

const FinancialAlerts = () => {
  const user = useAuth();
  const isLimitedViewDelegate =
    user.role === UserRoleEnum.DELEGATE && user.delegate?.permissionLevel === DelegatePermissionLevelEnum.LIMITED_VIEW;
  const { data: metricsResponse, isLoading } = useAlertsMetrics();
  const metrics = metricsResponse?.metrics || [];

  const alertsByRiskLevel = metrics.reduce(
    (acc, metric) => {
      acc[metric.riskLevel as RiskLevelEnum] = metric.count;
      return acc;
    },
    {
      [RiskLevelEnum.CRITICAL]: 0,
      [RiskLevelEnum.HIGH]: 0,
      [RiskLevelEnum.MEDIUM]: 0,
      [RiskLevelEnum.LOW]: 0,
    } as Record<RiskLevelEnum, number>,
  );

  if (isLoading) {
    return <DataLoader message='Loading alerts...' />;
  }

  return (
    <div className='space-y-6 py-2'>
      {!isLimitedViewDelegate && <DownloadReportCard />}
      <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-4'>
        <AlertCard riskLevel={RiskLevelEnum.CRITICAL} count={alertsByRiskLevel[RiskLevelEnum.CRITICAL] || 0} />
        <AlertCard riskLevel={RiskLevelEnum.HIGH} count={alertsByRiskLevel[RiskLevelEnum.HIGH] || 0} />
        <AlertCard riskLevel={RiskLevelEnum.MEDIUM} count={alertsByRiskLevel[RiskLevelEnum.MEDIUM] || 0} />
        <AlertCard riskLevel={RiskLevelEnum.LOW} count={alertsByRiskLevel[RiskLevelEnum.LOW] || 0} />
      </div>
      <AlertDetails />
    </div>
  );
};

export default FinancialAlerts;
