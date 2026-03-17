'use client';
import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@repo/ui/components/card';
import { DataLoader } from '@/components/general/DataLoader';
import EmptyMessage from '@/components/general/EmptyMessage';
import { AlertTriangle } from 'lucide-react';
import { PeriodFilterEnum, PeriodGranularityEnum } from '@repo/shared-types/enums';
import PeriodFilter from './PeriodFilter';
import { getDateRange } from '@/helpers/dashboard.helper';
import { useInflowOutflowSummary } from '@/queries/dashboard';
import InflowOutflowSummaryLine from './inflow-outflow/InflowOutflowSummaryLine';
import InflowOutflowMonthlyChart from './inflow-outflow/MonthlyFlowChart';

const InflowOutflowCard = () => {
  const [period, setPeriod] = useState<PeriodFilterEnum>(PeriodFilterEnum.PAST_1_YEAR);
  const { fromDate, toDate } = useMemo(() => getDateRange(period), [period]);

  const granularity =
    period === PeriodFilterEnum.PAST_3_MONTHS ? PeriodGranularityEnum.WEEK : PeriodGranularityEnum.MONTH;
  const { data, isLoading } = useInflowOutflowSummary({ fromDate, toDate, granularity });

  const isEmpty = !!data && data.total.inflow === 0 && data.total.outflow === 0;
  const cashflow = data?.cashflow;
  return (
    <Card className='shadow-none space-y-4 py-4'>
      <CardHeader>
        <div className='flex items-center justify-between'>
          <CardTitle className='text-xl'>Inflow / Outflow</CardTitle>
          <PeriodFilter value={period} onChange={setPeriod} />
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <DataLoader message='Loading inflow/outflow summary...' />
        ) : !data || !cashflow || isEmpty ? (
          <EmptyMessage
            message='No cashflow data found'
            description='Make sure you have transactions synced.'
            icon={<AlertTriangle className='size-10 text-muted-foreground' />}
          />
        ) : (
          <div className='space-y-4'>
            <InflowOutflowMonthlyChart data={cashflow} />
            <InflowOutflowSummaryLine totals={data.total} period={period} />
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default InflowOutflowCard;
