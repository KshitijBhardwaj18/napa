'use client';

import React from 'react';
import { Card, CardContent } from '@repo/ui/components/card';
import HorizontalStackedBar from '@/components/dashboard/summary/accounts-breakdown/HorizontalStackedBar';
import { AccountTypeEnum } from '@repo/shared-types/enums';

type BreakdownBucket = {
  key: string;
  label: string;
  value: number;
  percentage: number;
  count: number;
};

const AssetsBreakdown = ({ buckets }: { buckets: BreakdownBucket[] }) => {
  const segments = [
    {
      key: AccountTypeEnum.BANK,
      label: 'Bank Accounts',
      percentage: buckets.find((bucket) => bucket.key === AccountTypeEnum.BANK)?.percentage ?? 0,
      color: 'bg-[#1C7ED6]',
      amount: buckets.find((bucket) => bucket.key === AccountTypeEnum.BANK)?.value ?? 0,
      count: buckets.find((bucket) => bucket.key === AccountTypeEnum.BANK)?.count ?? 0,
    },
    {
      key: AccountTypeEnum.INVESTMENT_PRETAX,
      label: 'Investment Pre-Tax',
      percentage: buckets.find((bucket) => bucket.key === AccountTypeEnum.INVESTMENT_PRETAX)?.percentage ?? 0,
      color: 'bg-[#F5A623]',
      amount: buckets.find((bucket) => bucket.key === AccountTypeEnum.INVESTMENT_PRETAX)?.value ?? 0,
      count: buckets.find((bucket) => bucket.key === AccountTypeEnum.INVESTMENT_PRETAX)?.count ?? 0,
    },
    {
      key: AccountTypeEnum.INVESTMENT,
      label: 'Investment Taxable',
      percentage: buckets.find((bucket) => bucket.key === AccountTypeEnum.INVESTMENT)?.percentage ?? 0,
      color: 'bg-[#00796B]',
      amount: buckets.find((bucket) => bucket.key === AccountTypeEnum.INVESTMENT)?.value ?? 0,
      count: buckets.find((bucket) => bucket.key === AccountTypeEnum.INVESTMENT)?.count ?? 0,
    },
    {
      key: AccountTypeEnum.REAL_ESTATE,
      label: 'Real Estate',
      percentage: buckets.find((bucket) => bucket.key === AccountTypeEnum.REAL_ESTATE)?.percentage ?? 0,
      color: 'bg-[#8751E8]',
      amount: buckets.find((bucket) => bucket.key === AccountTypeEnum.REAL_ESTATE)?.value ?? 0,
      count: buckets.find((bucket) => bucket.key === AccountTypeEnum.REAL_ESTATE)?.count ?? 0,
    },
    {
      key: AccountTypeEnum.INSURANCE,
      label: 'Insurance',
      percentage: buckets.find((bucket) => bucket.key === AccountTypeEnum.INSURANCE)?.percentage ?? 0,
      color: 'bg-[#388E3C]',
      amount: buckets.find((bucket) => bucket.key === AccountTypeEnum.INSURANCE)?.value ?? 0,
      count: buckets.find((bucket) => bucket.key === AccountTypeEnum.INSURANCE)?.count ?? 0,
    },
  ];

  return (
    <Card className='shadow-none gap-4'>
      <CardContent className='space-y-4'>
        <h1 className='text-xl font-semibold'>Assets</h1>
        <HorizontalStackedBar segments={segments} />

        <div className='grid grid-cols-3 gap-y-2 w-full'>
          {buckets.map((bucket) => {
            const seg = segments.find((s) => s.key === bucket.key);
            if (!seg) return null;

            const countLabel =
              bucket.key === AccountTypeEnum.REAL_ESTATE
                ? `${bucket.count} holding${bucket.count === 1 ? '' : 's'}`
                : `${bucket.count} account${bucket.count === 1 ? '' : 's'}`;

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

export default AssetsBreakdown;
