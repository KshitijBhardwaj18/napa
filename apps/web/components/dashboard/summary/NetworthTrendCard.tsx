'use client';

import React, { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@repo/ui/components/card';
import { DataLoader } from '@/components/general/DataLoader';
import EmptyMessage from '@/components/general/EmptyMessage';
import PeriodFilter from '@/components/dashboard/summary/PeriodFilter';
import { getDateRange, formatXAxisMonthLabelFromBucketKey } from '@/helpers/dashboard.helper';
import { useNetWorthTrend } from '@/queries/dashboard';
import { PeriodFilterEnum, PeriodGranularityEnum } from '@repo/shared-types/enums';
import NetWorthTrendChart from './networth-trend/NetworthTrendChart';
import OptionsFilter from './networth-trend/OptionsFilter';
import { MetricKey } from '@/services';
import CustomTooltip from '@/components/CustomTooltip';
import { ChartBarIcon, Info } from 'lucide-react';

const NetWorthTrendCard = () => {
  const [period, setPeriod] = useState<PeriodFilterEnum>(PeriodFilterEnum.PAST_1_YEAR);
  const [selectedMetrics, setSelectedMetrics] = useState<MetricKey[]>(['netWorth', 'assets', 'liabilities']);
  const { fromDate, toDate } = useMemo(() => getDateRange(period), [period]);
  const granularity =
    period === PeriodFilterEnum.PAST_3_MONTHS ? PeriodGranularityEnum.WEEK : PeriodGranularityEnum.MONTH;
  const { data, isLoading } = useNetWorthTrend({ fromDate, toDate, granularity });

  const toggleMetric = (metric: MetricKey) => {
    setSelectedMetrics((prev) => {
      const isSelected = prev.includes(metric);

      if (isSelected) {
        const willHaveAtLeastOne = prev.length > 1;
        if (!willHaveAtLeastOne) {
          return prev;
        }
        return prev.filter((m) => m !== metric);
      }

      return [...prev, metric];
    });
  };

  const title = (
    <div className='flex items-center gap-2'>
      <span>Net Worth Trend</span>
      <CustomTooltip content='Data is updated on a weekly basis.'>
        <button type='button' aria-label='Net worth trend info'>
          <Info className='size-4 text-muted-foreground' />
        </button>
      </CustomTooltip>
    </div>
  );

  if (isLoading || !data?.trend.length) {
    return (
      <Card className='shadow-none space-y-4 py-4'>
        <CardHeader>
          <CardTitle className='text-xl'>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <DataLoader message='Loading net worth trend…' />
          ) : (
            <EmptyMessage
              icon={<ChartBarIcon className='size-10 text-muted-foreground' />}
              message='No trend data yet'
              description='Sync accounts or wait for the next refresh cycle.'
            />
          )}
        </CardContent>
      </Card>
    );
  }
  return (
    <Card className='shadow-none space-y-4 py-4'>
      <CardHeader className='space-y-2'>
        <div className='flex items-center justify-between'>
          <CardTitle className='text-xl'>{title}</CardTitle>
          <PeriodFilter value={period} onChange={setPeriod} />
        </div>
        <OptionsFilter selectedMetrics={selectedMetrics} onToggleMetric={toggleMetric} />
      </CardHeader>
      <CardContent>
        <NetWorthTrendChart data={data.trend} selectedMetrics={selectedMetrics} />
      </CardContent>
    </Card>
  );
};

export default NetWorthTrendCard;
