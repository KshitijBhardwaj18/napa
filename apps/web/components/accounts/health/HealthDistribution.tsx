import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@repo/ui/components/card';
import { AlertTriangle, AlertCircle, Activity, Info } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { useGetAccounts } from '@/queries/accounts/accounts';
import { AccountHealthStatusEnum } from '@repo/shared-types/enums';
import { enumToText } from '@/utils';
import { DataLoader } from '@/components/general/DataLoader';
import EmptyMessage from '@/components/general/EmptyMessage';
import CustomTooltip from '@/components/CustomTooltip';

const HealthDistribution = () => {
  const { data: accounts, isLoading } = useGetAccounts();

  const COLORS: Record<AccountHealthStatusEnum, string> = {
    [AccountHealthStatusEnum.HEALTHY]: '#2563eb',
    [AccountHealthStatusEnum.NEEDS_ATTENTION]: '#f59e0b',
    [AccountHealthStatusEnum.UNHEALTHY]: '#ef4444',
  };

  const renderCustomLabel = (entry: { name: AccountHealthStatusEnum; value: number }) => {
    return `${entry.value}% ${enumToText(entry.name, false)}`;
  };

  const healthyAccounts =
    accounts?.filter((account) => account.healthStatus === AccountHealthStatusEnum.HEALTHY).length || 0;
  const needsAttentionAccounts =
    accounts?.filter((account) => account.healthStatus === AccountHealthStatusEnum.NEEDS_ATTENTION).length || 0;
  const unhealthyAccounts =
    accounts?.filter((account) => account.healthStatus === AccountHealthStatusEnum.UNHEALTHY).length || 0;

  const totalAccounts = accounts?.length || 0;

  const healthDistribution = {
    [AccountHealthStatusEnum.HEALTHY]: Math.round((healthyAccounts / totalAccounts) * 100),
    [AccountHealthStatusEnum.NEEDS_ATTENTION]: Math.round((needsAttentionAccounts / totalAccounts) * 100),
    [AccountHealthStatusEnum.UNHEALTHY]: Math.round((unhealthyAccounts / totalAccounts) * 100),
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className='text-xl text-foreground'>Account Health Distribution</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <DataLoader message='Loading health distribution...' />
        ) : !healthDistribution ? (
          <EmptyMessage
            message='No health distribution data found'
            description='Check back later for new data.'
            icon={<AlertTriangle className='size-10 text-muted-foreground' />}
          />
        ) : (
          <div className='grid grid-cols-1 lg:grid-cols-2 gap-8'>
            {/* Left side - Pie Chart */}
            <div className='flex flex-col items-center justify-center'>
              <div className='relative w-full h-80'>
                <ResponsiveContainer width='100%' height='100%'>
                  <PieChart>
                    <Pie
                      data={Object.keys(healthDistribution || {}).map((key) => ({
                        name: key,
                        value: healthDistribution[key as AccountHealthStatusEnum],
                      }))}
                      cx='50%'
                      cy='50%'
                      labelLine={false}
                      outerRadius={120}
                      fill='#8884d8'
                      label={({ name, value }) => (value ? renderCustomLabel({ name, value }) : null)}
                      dataKey='value'
                    >
                      {Object.keys(healthDistribution || {}).map((key, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[key as AccountHealthStatusEnum]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Legend */}
              <div className='flex items-center justify-center gap-6 mt-4'>
                {Object.keys(healthDistribution || {}).map((key) => (
                  <div key={key} className='flex items-center gap-2'>
                    <div
                      className='w-3 h-3 rounded-full'
                      style={{ backgroundColor: COLORS[key as AccountHealthStatusEnum] }}
                    ></div>
                    <span className='text-sm font-semibold' style={{ color: COLORS[key as AccountHealthStatusEnum] }}>
                      {enumToText(key as AccountHealthStatusEnum, false)}
                    </span>
                  </div>
                ))}
                <CustomTooltip
                  className='whitespace-pre-line'
                  content={
                    'Account Health Status\nHealthy: No issues detected.\nNeeds Attention: Something may need review.\nUnhealthy: Action needed to address potential issues.'
                  }
                >
                  <Info className='size-4 text-muted-foreground cursor-help' />
                </CustomTooltip>
              </div>
            </div>

            {/* Right side - Stats */}
            <div className='flex flex-col gap-6'>
              {/* Overall Health Score */}
              <div className='bg-secondary/5 rounded-lg p-6 space-y-2'>
                <h3 className='font-medium text-foreground'>Overall Health Score</h3>
                <div className='text-4xl font-medium text-secondary'>
                  {((healthyAccounts / (totalAccounts || 1)) * 100).toFixed(2)}%
                </div>
                <p className='text-sm text-muted-foreground'>
                  {healthyAccounts} out of {totalAccounts} accounts are healthy
                </p>
              </div>

              {/* Health Insights */}
              <div className='bg-muted/50 rounded-lg p-6 space-y-4'>
                <h3 className='font-medium text-foreground'>Health Insights</h3>
                <div className='space-y-4'>
                  <div className='flex items-start gap-3'>
                    <AlertTriangle className='w-5 h-5' style={{ color: COLORS[AccountHealthStatusEnum.UNHEALTHY] }} />
                    <span className='text-sm font-bold'>{unhealthyAccounts} account requires urgent attention</span>
                  </div>
                  <div className='flex items-start gap-3'>
                    <AlertCircle
                      className='w-5 h-5'
                      style={{ color: COLORS[AccountHealthStatusEnum.NEEDS_ATTENTION] }}
                    />
                    <span className='text-sm font-bold'>{needsAttentionAccounts} accounts need your attention</span>
                  </div>
                  <div className='flex items-start gap-3'>
                    <Activity className='w-5 h-5' style={{ color: COLORS[AccountHealthStatusEnum.HEALTHY] }} />
                    <span className='text-sm font-bold'>{healthyAccounts} accounts are performing well overall</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default HealthDistribution;
