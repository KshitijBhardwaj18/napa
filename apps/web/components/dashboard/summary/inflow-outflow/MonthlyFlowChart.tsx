import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import {
  formatCurrencyCompact,
  formatXAxisLabelFromBucketKey,
  formatXAxisMonthLabelFromBucketKey,
} from '@/helpers/dashboard.helper';
import { InflowOutflowSummaryResponse } from '@/services/dashboard.service';

const MonthlyFlowChart = ({ data }: { data: InflowOutflowSummaryResponse['cashflow'] }) => {
  const chartData = data.map((item) => ({
    bucketKey: item.bucket,
    Inflow: item.inflow,
    Outflow: item.outflow,
  }));

  const ticks = chartData.map((d) => d.bucketKey);

  return (
    <div className='flex flex-col items-center justify-center gap-y-4'>
      <ResponsiveContainer width='100%' height={360}>
        <BarChart data={chartData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray='3 3' />
          <XAxis
            dataKey='bucketKey'
            className='text-xs'
            ticks={ticks}
            tickFormatter={(value) => formatXAxisMonthLabelFromBucketKey(String(value))}
          />
          <YAxis tickFormatter={(value) => formatCurrencyCompact(value)} className='text-sm' />
          <Tooltip
            labelFormatter={(label) => formatXAxisLabelFromBucketKey(String(label))}
            formatter={(value: number) => formatCurrencyCompact(value)}
            cursor={false}
            wrapperClassName='rounded-xl'
          />
          <Bar dataKey='Inflow' fill='#1C7ED6' radius={[8, 8, 0, 0]} />
          <Bar dataKey='Outflow' fill='#FFB703' radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
      <div className='flex items-center gap-4 text-foreground'>
        <span className='flex items-center gap-1'>
          <span className='size-3 rounded-full bg-[#1C7ED6]' />
          Inflow
        </span>
        <span className='flex items-center gap-1'>
          <span className='size-3 rounded-full bg-[#FFB703]' />
          Outflow
        </span>
      </div>
    </div>
  );
};

export default MonthlyFlowChart;
