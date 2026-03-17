import React from 'react';
import { formatCurrencyCompact } from '@/helpers/dashboard.helper';
import { PeriodFilterEnum } from '@repo/shared-types/enums';
import { InflowOutflowSummaryResponse } from '@/services/dashboard.service';
import { enumToText } from '@/utils';

interface InflowOutflowSummaryLineProps {
  totals: InflowOutflowSummaryResponse['total'];
  period: PeriodFilterEnum;
}

const InflowOutflowSummaryLine = ({ totals, period }: InflowOutflowSummaryLineProps) => (
  <div className='rounded-xl bg-secondary/10 p-3 text-center'>
    <span className='text-secondary font-medium'>{formatCurrencyCompact(totals.inflow)} in</span>
    <span className='text-primary'>{' | '}</span>
    <span className='text-foreground'>{formatCurrencyCompact(totals.outflow)} out</span>
    <span className='text-primary'>{' | '}</span>
    <span className={totals.saved >= 0 ? 'text-secondary' : 'text-foreground'}>
      {formatCurrencyCompact(Math.abs(totals.saved))} {totals.saved >= 0 ? 'saved' : 'deficit'}
    </span>{' '}
    <span className='text-primary'>{enumToText(period, false)}</span>
  </div>
);

export default InflowOutflowSummaryLine;
