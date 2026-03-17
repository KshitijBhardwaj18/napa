'use client';

import React, { useMemo, useState } from 'react';
import { useAuditLogs } from '@/queries/settings';
import { useDebounce } from '@/hooks/useDebounce';
import { DataLoader } from '../general/DataLoader';
import { EnumBadge } from '../general/CustomBadge';
import { CustomTable } from '../common/CustomTable';
import { Input } from '@repo/ui/components/input';
import { format } from 'date-fns';
import { AuditLogCategoryEnum } from '@repo/shared-types/enums';
import { AuditLogsQueryInput, AuditLogsType } from '@repo/shared-types/types';
import { DateRangePicker } from '@/components/common/DateRangePicker';
import { DateRange } from 'react-day-picker';
import { RefreshCcw } from 'lucide-react';
import { Button } from '@repo/ui/components/button';

const ActivityLogsTab: React.FC = () => {
  const [filters, setFilters] = useState<AuditLogsQueryInput>({
    page: 1,
    limit: 10,
    search: '',
    startDate: undefined,
    endDate: undefined,
  });
  const debouncedSearch = useDebounce(filters.search, 300);

  const { data: auditLogsResponse, isLoading, refetch } = useAuditLogs({ ...filters, search: debouncedSearch });

  const handleSearchChange = (value: string) => {
    setFilters((prev) => ({ ...prev, search: value, page: 1 }));
  };

  const handlePaginationChange = (newPage: number, newLimit: number) => {
    setFilters((prev) => ({ ...prev, page: newPage, limit: newLimit }));
  };

  const handleDateRangeChange = (range: DateRange | undefined) => {
    setFilters((prev) => ({
      ...prev,
      startDate: range?.from ? new Date(range.from).toISOString() : undefined,
      endDate: range?.to ? new Date(range.to).toISOString() : undefined,
      page: 1,
    }));
  };

  const dateRange = useMemo(() => {
    return filters.startDate && filters.endDate
      ? { from: new Date(filters.startDate), to: new Date(filters.endDate) }
      : undefined;
  }, [filters]);

  return (
    <div className='space-y-4 mt-4'>
      <div className='p-4 border border-secondary/20 rounded-lg bg-secondary/10 text-sm text-primary'>
        Audit Logs provide a complete history of actions taken on your account. You can see your activity and delegates'
        activity here. They offer greater visibility and traceability for you to monitor account activity and ensure
        security.
      </div>

      <div className='flex items-center justify-between gap-4'>
        <div className='flex flex-wrap flex-1 flex-row items-center gap-3'>
          <Input
            placeholder='Search by user name...'
            value={filters.search}
            onChange={(e) => handleSearchChange(e.target.value)}
            className='max-w-xs h-10'
          />
          <DateRangePicker
            buttonClassName='border-gray-200 bg-white hover:bg-white'
            value={dateRange}
            onChange={handleDateRangeChange}
            placeholder='Date From ~ Date To'
          />
        </div>
        <Button type='button' variant='outline' size='icon' aria-label='Refresh audit logs' onClick={() => refetch()}>
          <RefreshCcw className='h-4 w-4' />
        </Button>
      </div>

      {isLoading ? (
        <DataLoader message='Loading audit logs...' />
      ) : (
        <CustomTable<AuditLogsType>
          data={auditLogsResponse?.data || []}
          columns={[
            {
              accessorKey: 'createdAt',
              header: 'Date & Time',
              cell: ({ row }) => format(new Date(row.original.createdAt), 'PPpp'),
            },
            {
              accessorKey: 'activity',
              header: 'Action',
              cell: ({ row }) => <EnumBadge value={row.original.activity as AuditLogCategoryEnum} />,
            },
            {
              accessorKey: 'category',
              header: 'Category',
              cell: ({ row }) => <EnumBadge value={row.original.category as AuditLogCategoryEnum} />,
            },
            {
              accessorKey: 'actor',
              header: 'Actor',
              cell: ({ row }) => {
                const actor = row.original.actorUser;
                if (!actor) return '—';
                const name = [actor.firstName, actor.lastName].filter(Boolean).join(' ') || actor.email || actor.id;
                const role = actor.userAuth?.role;
                return (
                  <div className='flex flex-col'>
                    <span>{name}</span>
                    {role ? <span className='text-xs text-muted-foreground'>{role}</span> : null}
                  </div>
                );
              },
            },
            {
              accessorKey: 'targetUser',
              header: 'Target User',
              cell: ({ row }) => {
                const target = row.original.targetUser;
                if (!target) {
                  const fallback = row.original.metadata?.targetUserNameFallback;
                  return fallback || '—';
                }
                const name = [target.firstName, target.lastName].filter(Boolean).join(' ') || target.email || target.id;
                return name;
              },
            },
            {
              accessorKey: 'location',
              header: 'Location',
              cell: ({ row }) => {
                const location = row.original.location;
                if (!location) return '—';
                return location;
              },
            },
          ]}
          emptyState={<div className='p-4 text-center text-muted-foreground'>No audit logs found.</div>}
          enableSorting
          enablePagination
          paginationMode='server'
          currentPage={filters.page}
          pageSize={filters.limit}
          totalCount={auditLogsResponse?.totalCount || 0}
          onPaginationChange={handlePaginationChange}
          className='bg-transparent border-none'
        />
      )}
    </div>
  );
};

export default ActivityLogsTab;
