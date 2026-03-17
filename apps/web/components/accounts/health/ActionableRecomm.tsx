import React from 'react';
import { useAccountAlerts } from '@/queries/alerts';
import { RiskLevelEnum } from '@repo/shared-types/enums';
import AlertItem from '@/components/dashboard/alerts/AlertItem';
import EmptyMessage from '@/components/general/EmptyMessage';
import { AlertCircle } from 'lucide-react';

const ActionableRecomm = () => {
  const { data: accountAlerts } = useAccountAlerts();
  const hasActionableAlerts = accountAlerts?.filter((alert) => alert.riskLevel !== RiskLevelEnum.NONE) || [];
  return (
    <div className='space-y-2'>
      <p className='text-xl font-semibold text-foreground tracking-tight'>Actionable Recommendations</p>
      <div className='bg-secondary/5 rounded-lg p-4 border'>
        This information is for educational/informational purposes only and does not constitute financial, investment,
        or tax advice. No recommendation to buy, sell, or hold any security or product is made or implied.
      </div>
      {hasActionableAlerts.length > 0 ? (
        hasActionableAlerts.map((alert) => <AlertItem key={alert.id} alert={alert} />)
      ) : (
        <EmptyMessage
          message='No actionable recommendations found'
          description='No actionable recommendations found for this account.'
          icon={<AlertCircle className='size-10 text-muted-foreground shrink-0' strokeWidth={2} />}
        />
      )}
    </div>
  );
};

export default ActionableRecomm;
