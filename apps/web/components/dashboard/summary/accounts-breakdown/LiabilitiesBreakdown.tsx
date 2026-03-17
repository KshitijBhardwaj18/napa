'use client';

import React from 'react';
import { Card, CardContent } from '@repo/ui/components/card';
import HorizontalStackedBar from '@/components/dashboard/summary/accounts-breakdown/HorizontalStackedBar';
import { LiabilityAccountTypeEnum } from '@repo/shared-types/enums';

type BreakdownBucketType = {
  key: string;
  label: string;
  value: number;
  percentage: number;
  count: number;
};

const LiabilitiesBreakdown = ({ buckets }: { buckets: BreakdownBucketType[] }) => {
  const segments = [
    {
      key: LiabilityAccountTypeEnum.MORTGAGE,
      label: 'Mortgage',
      percentage: buckets.find((bucket) => bucket.key === LiabilityAccountTypeEnum.MORTGAGE)?.percentage ?? 0,
      color: 'bg-[#455A64]',
      amount: buckets.find((bucket) => bucket.key === LiabilityAccountTypeEnum.MORTGAGE)?.value ?? 0,
      count: buckets.find((bucket) => bucket.key === LiabilityAccountTypeEnum.MORTGAGE)?.count ?? 0,
    },
    {
      key: LiabilityAccountTypeEnum.CREDIT_CARD,
      label: 'Credit Card',
      percentage: buckets.find((bucket) => bucket.key === LiabilityAccountTypeEnum.CREDIT_CARD)?.percentage ?? 0,
      color: 'bg-[#E53935]',
      amount: buckets.find((bucket) => bucket.key === LiabilityAccountTypeEnum.CREDIT_CARD)?.value ?? 0,
      count: buckets.find((bucket) => bucket.key === LiabilityAccountTypeEnum.CREDIT_CARD)?.count ?? 0,
    },
    {
      key: LiabilityAccountTypeEnum.LOAN,
      label: 'Loan',
      percentage: buckets.find((bucket) => bucket.key === LiabilityAccountTypeEnum.LOAN)?.percentage ?? 0,
      color: 'bg-[#00838F]',
      amount: buckets.find((bucket) => bucket.key === LiabilityAccountTypeEnum.LOAN)?.value ?? 0,
      count: buckets.find((bucket) => bucket.key === LiabilityAccountTypeEnum.LOAN)?.count ?? 0,
    },
  ];

  return (
    <Card className='shadow-none gap-4'>
      <CardContent className='space-y-4'>
        <h1 className='text-xl font-semibold'>Liabilities</h1>
        <HorizontalStackedBar segments={segments} />

        <div className='grid grid-cols-3 w-full'>
          {buckets.map((bucket) => {
            const seg = segments.find((s) => s.key === bucket.key);
            if (!seg) return null;

            const countLabel = `${bucket.count} account${bucket.count === 1 ? '' : 's'}`;

            return (
              <div key={bucket.key} className='flex items-center gap-2'>
                <span className={`h-3 w-3 rounded-[3px] ${seg.color}`} />
                <span>
                  <span className='font-medium'>{bucket.label}</span>{' '}
                  <span className='text-muted-foreground'>— {countLabel}</span>
                </span>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};
export default LiabilitiesBreakdown;
