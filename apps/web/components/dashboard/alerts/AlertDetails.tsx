import { Pills } from '@/components/common/Pills';
import { enumToText } from '@/utils';
import { DelegatePermissionLevelEnum, RiskLevelEnum } from '@repo/shared-types/enums';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@repo/ui/components/card';
import { AlertCircle, CheckCircle, Filter } from 'lucide-react';
import React, { useMemo, useState, useEffect } from 'react';
import { ALERT_CONFIG } from './AlertCard';
import AlertItem from './AlertItem';
import EmptyMessage from '@/components/general/EmptyMessage';
import { useAlerts, useAlertsMetrics } from '@/queries';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@repo/ui/lib/utils';
import { DataLoader } from '@/components/general/DataLoader';
import PaginationControls from '@/components/common/PaginationControls';
import { AlertFiltersInput } from '@repo/shared-types/types';

const AlertDetails = () => {
  const [pagination, setPagination] = useState({ page: 1, limit: 10 });
  const [selectedFilter, setSelectedFilter] = useState<RiskLevelEnum | 'all' | 'resolved'>('all');
  const [filters, setFilters] = useState<AlertFiltersInput>({});

  const { data: metricsResponse } = useAlertsMetrics();
  const metricsData = metricsResponse?.metrics || [];
  const resolvedCount = metricsResponse?.resolvedCount || 0;

  useEffect(() => {
    if (selectedFilter === 'all') {
      setFilters({});
    } else if (selectedFilter === 'resolved') {
      setFilters({ isResolved: true });
    } else {
      setFilters({
        riskLevel: selectedFilter,
        isResolved: false,
      });
    }
    setPagination((prev) => ({ ...prev, page: 1 }));
  }, [selectedFilter]);

  const { data, isLoading } = useAlerts({ ...filters, ...pagination });
  const alerts = data?.data || [];
  const totalCount = data?.totalCount || 0;
  const pageCount = Math.ceil(totalCount / pagination.limit);

  const constructPills = useMemo(() => {
    const pills = Object.keys(RiskLevelEnum)
      .filter((riskLevel) => riskLevel !== RiskLevelEnum.NONE)
      .map((riskLevel) => {
        const metric = metricsData.find((m) => m.riskLevel === riskLevel);
        return {
          label: enumToText(riskLevel, false),
          value: riskLevel,
          count: metric?.count || 0,
          icon: ALERT_CONFIG[riskLevel as RiskLevelEnum]?.icon,
        };
      });

    const resolvedPill = {
      label: 'Resolved',
      value: 'resolved',
      count: resolvedCount,
      icon: CheckCircle,
    };

    const allPill = {
      label: 'All',
      value: 'all',
      count: metricsData.reduce((sum, m) => sum + m.count, 0) + resolvedCount,
      icon: Filter,
    };

    return [allPill, ...pills, resolvedPill];
  }, [metricsData, resolvedCount]);

  const isFiltered = useMemo(() => {
    return selectedFilter !== 'all';
  }, [selectedFilter]);

  const limitedViewMsg =
    'You can see alert statistics above, but detailed alert information is not available with Limited View access. Contact the account owner for more information about specific alerts.';

  const basicInfoMsg =
    'This information is for educational/informational purposes only and does not constitute financial, investment, or tax advice. No recommendation to buy, sell, or hold any security or product is made or implied.';

  const user = useAuth();
  const canViewDetails = user?.delegate?.permissionLevel !== DelegatePermissionLevelEnum.LIMITED_VIEW;

  return (
    <Card>
      <CardHeader>
        <CardTitle className='text-xl'>Alert Details</CardTitle>
        <CardDescription className='text-foreground'>Review and manage your security alerts</CardDescription>
        <div
          className={cn(
            'text-sm p-4 rounded-lg border',
            canViewDetails
              ? 'bg-secondary/10 border-secondary/20'
              : 'bg-destructive/10 border-destructive/20 text-destructive font-medium',
          )}
        >
          {canViewDetails ? basicInfoMsg : limitedViewMsg}
        </div>
      </CardHeader>
      {canViewDetails && (
        <CardContent className='space-y-4'>
          <Pills
            onValueChange={(value) => setSelectedFilter(value as RiskLevelEnum | 'all' | 'resolved')}
            value={selectedFilter}
            pills={constructPills}
          />

          <div className='space-y-4'>
            {isLoading ? (
              <DataLoader message='Loading alerts...' />
            ) : alerts.length > 0 ? (
              <>
                {alerts.map((alert) => (
                  <AlertItem key={alert.id} alert={alert} />
                ))}
                <PaginationControls
                  currentPage={pagination.page}
                  pageCount={pageCount}
                  goToPage={(page) => setPagination({ ...pagination, page })}
                  limit={pagination.limit}
                  setLimit={(newLimit) => setPagination({ ...pagination, limit: newLimit, page: 1 })}
                  totalCount={totalCount}
                />
              </>
            ) : (
              <EmptyMessage
                message='No alerts found'
                description={
                  isFiltered ? 'No alerts found for the selected filter.' : 'No alerts found for this account.'
                }
                icon={<AlertCircle className='size-10 text-muted-foreground' />}
              />
            )}
          </div>
        </CardContent>
      )}
    </Card>
  );
};

export default AlertDetails;
