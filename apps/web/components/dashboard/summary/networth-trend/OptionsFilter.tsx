'use client';

import React from 'react';
import { Check } from 'lucide-react';
import { Input } from '@repo/ui/components/input';
import { Label } from '@repo/ui/components/label';
import { MetricKey } from '@/services';

type MetricOptionMap = {
  [K in MetricKey]: {
    key: K;
    label: string;
    color: string;
  };
};

const metricOptionsMap: MetricOptionMap = {
  netWorth: { key: 'netWorth', label: 'Net Worth', color: '#137DDA' },
  assets: { key: 'assets', label: 'Assets', color: '#8E24AA' },
  liabilities: { key: 'liabilities', label: 'Liabilities', color: '#F4511E' },
};

const metricOptions = Object.values(metricOptionsMap);

interface OptionsFilterProps {
  selectedMetrics: MetricKey[];
  onToggleMetric: (metric: MetricKey) => void;
}

const OptionsFilter = ({ selectedMetrics, onToggleMetric }: OptionsFilterProps) => (
  <div className='flex gap-3'>
    {metricOptions.map((metric) => {
      const isSelected = selectedMetrics.includes(metric.key);

      return (
        <Label
          key={metric.key}
          className='flex cursor-pointer items-center rounded-lg border px-4 py-2'
          style={
            isSelected
              ? {
                  borderColor: metric.color,
                  backgroundColor: `${metric.color}1a`,
                }
              : undefined
          }
        >
          <Input type='checkbox' checked={isSelected} onChange={() => onToggleMetric(metric.key)} className='hidden' />
          <span
            className='flex items-center justify-center rounded border text-white font-semibold size-4'
            style={{
              borderColor: isSelected ? metric.color : '#D4D5D6',
              backgroundColor: isSelected ? metric.color : 'transparent',
            }}
          >
            {isSelected && <Check size={14} />}
          </span>
          <span
            className='text-sm font-semibold text-foreground/70'
            style={isSelected ? { color: metric.color } : undefined}
          >
            {metric.label}
          </span>
        </Label>
      );
    })}
  </div>
);

export default OptionsFilter;
export { metricOptions, metricOptionsMap };
