import { RiskLevelEnum } from '@repo/shared-types/enums';
import React from 'react';
import { Card, CardTitle } from '@repo/ui/components/card';
import { Flame, AlertTriangle, AlertCircle, CheckCircle, Info } from 'lucide-react';
import { cn } from '@repo/ui/lib/utils';
import CustomTooltip from '@/components/CustomTooltip';

interface AlertCardProps {
  riskLevel: RiskLevelEnum;
  count: number;
}

export const ALERT_CONFIG: Partial<Record<RiskLevelEnum, any>> = {
  [RiskLevelEnum.CRITICAL]: {
    icon: Flame,
    borderClass: 'border-destructive/30',
    label: 'Critical Severity',
    iconClass: 'text-destructive bg-destructive/10',
    colorClass: 'text-destructive',
    tooltipContent: 'Requires immediate attention and poses significant financial risk to the account.',
  },
  [RiskLevelEnum.HIGH]: {
    icon: AlertTriangle,
    borderClass: 'border-red-500/30',
    label: 'High Severity',
    iconClass: 'text-red-500 bg-red-500/10',
    colorClass: 'text-red-500',
    tooltipContent: 'Indicates unusual activity that should be reviewed and addressed promptly.',
  },
  [RiskLevelEnum.MEDIUM]: {
    icon: AlertCircle,
    borderClass: 'border-yellow-600/30',
    label: 'Medium Severity',
    iconClass: 'text-yellow-600 bg-yellow-500/10',
    colorClass: 'text-yellow-600',
    tooltipContent: 'Represents moderate concerns that warrant monitoring and may need verification.',
  },
  [RiskLevelEnum.LOW]: {
    icon: CheckCircle,
    borderClass: 'border-blue-600/30',
    label: 'Low Severity',
    iconClass: 'text-blue-600 bg-blue-500/10',
    colorClass: 'text-blue-600',
    tooltipContent: 'Minor notifications for awareness with minimal risk to account security.',
  },
};

const AlertCard: React.FC<AlertCardProps> = ({ riskLevel, count }) => {
  const config = ALERT_CONFIG[riskLevel];
  const IconComponent = config.icon;

  return (
    <Card className='border-none p-4 gap-2'>
      <CardTitle className='flex items-center justify-between'>
        <div className={cn('rounded-md size-10 flex items-center justify-center', config.iconClass)}>
          <IconComponent className={cn('size-6! shrink-0!')} />
        </div>
        <CustomTooltip content={config.tooltipContent}>
          <Info className='size-5 text-muted-foreground shrink-0' />
        </CustomTooltip>
      </CardTitle>
      <div className={cn('text-2xl font-semibold', config.colorClass)}>{count}</div>
      <div>
        <p className='text-primary font-semibold'>{config.label}</p>
        <p className='text-muted-foreground font-medium'>Active Alerts</p>
      </div>
    </Card>
  );
};

export default AlertCard;
