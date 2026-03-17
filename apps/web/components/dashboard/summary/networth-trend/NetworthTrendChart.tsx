'use client';

import React from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import {
  formatCurrencyCompact,
  formatXAxisLabelFromBucketKey,
  formatXAxisMonthLabelFromBucketKey,
} from '@/helpers/dashboard.helper';
import { MetricKey, NetWorthTrendResponse } from '@/services';
import { metricOptions, metricOptionsMap } from './OptionsFilter';

interface NetWorthTrendChartProps {
  data: NetWorthTrendResponse['trend'];
  selectedMetrics: MetricKey[];
}

const shouldConnectNullsForMetric = (
  data: Array<{ [key: string]: number | string | null }>,
  metricKey: string,
): boolean => {
  let foundNull = false;
  for (const item of data) {
    const value = item[metricKey];
    if (value === null || value === undefined) {
      foundNull = true;
    } else if (foundNull) {
      return true;
    }
  }
  return false;
};

const NetWorthTrendChart = ({ data, selectedMetrics }: NetWorthTrendChartProps) => {
  const chartData = data.map((item) => ({
    bucketKey: item.bucket,
    netWorth: item.netWorth,
    assets: item.assets,
    liabilities: item.liabilities,
  }));

  const connectNullsMap = selectedMetrics.reduce(
    (acc, metricKey) => {
      acc[metricKey] = shouldConnectNullsForMetric(chartData, metricKey);
      return acc;
    },
    {} as Record<MetricKey, boolean>,
  );

  const xTicks = chartData.map((d) => d.bucketKey);

  return (
    <div className='flex flex-col items-center justify-center gap-y-4'>
      <ResponsiveContainer width='100%' height={360}>
        <LineChart data={chartData} margin={{ top: 0, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray='3 3' />
          <XAxis
            dataKey='bucketKey'
            className='text-xs'
            ticks={xTicks}
            tickFormatter={(value) => formatXAxisMonthLabelFromBucketKey(String(value))}
          />
          <YAxis tickFormatter={(value) => formatCurrencyCompact(value)} className='text-sm' />
          <Tooltip
            labelFormatter={(label) => formatXAxisLabelFromBucketKey(String(label))}
            formatter={(value: number, name: string) => {
              const label = metricOptionsMap[name as MetricKey]?.label ?? name;
              if (value === null) {
                return ['—', label];
              }
              return [formatCurrencyCompact(value), label];
            }}
            wrapperClassName='rounded-xl'
          />
          {metricOptions
            .filter((metric) => selectedMetrics.includes(metric.key))
            .map((metric) => (
              <Line
                key={metric.key}
                dataKey={metric.key}
                stroke={metric.color}
                strokeWidth={3}
                connectNulls={connectNullsMap[metric.key]}
                dot={{ r: 4 }}
                activeDot={{ r: 5 }}
              />
            ))}
        </LineChart>
      </ResponsiveContainer>
      <div className='flex items-center gap-4 text-foreground'>
        <span className='flex items-center gap-1'>
          <span className='size-3 rounded-full bg-[#137DDA]' />
          Net Worth
        </span>
        <span className='flex items-center gap-1'>
          <span className='size-3 rounded-full bg-[#8E24AA]' />
          Assets
        </span>
        <span className='flex items-center gap-1'>
          <span className='size-3 rounded-full bg-[#F4511E]' />
          Liabilities
        </span>
      </div>
    </div>
  );
};

export default NetWorthTrendChart;
