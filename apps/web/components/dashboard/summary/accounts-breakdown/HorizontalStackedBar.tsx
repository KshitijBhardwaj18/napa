'use client';

import React from 'react';
import { formatAmount } from '@/utils';
import CustomTooltip from '@/components/CustomTooltip';
import { AccountTypeEnum } from '@repo/shared-types/enums';

type StackedBarSegment = {
  key: string;
  label: string;
  percentage: number;
  color: string;
  amount: number;
  count: number;
};

type HorizontalStackedBarProps = {
  segments: StackedBarSegment[];
};

const HorizontalStackedBar = ({ segments }: HorizontalStackedBarProps) => {
  const total = segments.reduce((sum, seg) => sum + seg.percentage, 0) || 1;

  return (
    <div className='h-12 w-full overflow-hidden rounded-lg bg-muted flex'>
      {segments.map((seg) => {
        const width = (seg.percentage / total) * 100;

        const tooltipContent = [
          `${seg.label}`,
          `${seg.percentage}% • ${formatAmount(seg.amount)}`,
          seg.key === AccountTypeEnum.REAL_ESTATE
            ? `${seg.count} holding${seg.count === 1 ? '' : 's'}`
            : `${seg.count} account${seg.count === 1 ? '' : 's'}`,
        ].join('\n');

        return (
          <CustomTooltip key={seg.key} content={tooltipContent} className='whitespace-pre-line'>
            <div
              className={`${seg.color} h-full flex items-center justify-center cursor-pointer`}
              style={{ width: `${width}%` }}
            >
              {seg.percentage > 0 && <p className='text-xs font-semibold text-white'>{seg.percentage}%</p>}
            </div>
          </CustomTooltip>
        );
      })}
    </div>
  );
};

export default HorizontalStackedBar;
