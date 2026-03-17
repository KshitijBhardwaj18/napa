'use client';

import React, { useState } from 'react';
import { format } from 'date-fns';
import { RefreshCcw, Search } from 'lucide-react';

import { CustomTable } from '@/components/common/CustomTable';
import { EnumBadge } from '@/components/general/CustomBadge';
import { DataLoader } from '@/components/general/DataLoader';
import EmptyMessage from '@/components/general/EmptyMessage';
import { useDebounce } from '@/hooks/useDebounce';
import { useAdminAuditLogs } from '@/queries/admin/audit-log';
import { AdminAuditLogCategoryEnum } from '@repo/shared-types/enums';
import { AdminAuditLogType } from '@repo/shared-types/types';
import { Button } from '@repo/ui/components/button';
import { Input } from '@repo/ui/components/input';

export default function AdminAuditLogsComponent() {
  const [filters, setFilters] = useState({
    search: '',
    page: 1,
    limit: 10,
  });

  const debouncedSearch = useDebounce(filters.search, 500);

  const {
    data: auditLogsResponse,
    isLoading,
    isError,
    refetch,
  } = useAdminAuditLogs({
    search: debouncedSearch,
    page: filters.page,
    limit: filters.limit,
  });

  const handlePaginationChange = (newPage: number, newLimit: number) => {
    setFilters({ ...filters, page: newPage });
    if (newLimit !== filters.limit) setFilters({ ...filters, limit: newLimit });
  };

  if (isError) {
    return <EmptyMessage message='Failed to load audit logs' />;
  }

  return (
    <div className='space-y-4'>
      <div className='flex items-center justify-between gap-4'>
        <h1 className='text-2xl font-bold tracking-tight'>Admin Audit Logs</h1>
        <div className='flex items-center gap-3'>
          <div className='relative w-72'>
            <Search className='absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground' />
            <Input
              type='search'
              placeholder='Search by admin or activity...'
              className='pl-8'
              value={filters.search}
              onChange={(e) => {
                setFilters({ ...filters, search: e.target.value, page: 1 });
              }}
            />
          </div>
          <Button type='button' variant='outline' size='icon' aria-label='Refresh audit logs' onClick={() => refetch()}>
            <RefreshCcw className='h-4 w-4' />
          </Button>
        </div>
      </div>

      {isLoading ? (
        <DataLoader message='Loading audit logs...' />
      ) : (
        <CustomTable<AdminAuditLogType>
          data={auditLogsResponse?.data || []}
          columns={[
            {
              accessorKey: 'createdAt',
              header: 'Date & Time',
              cell: ({ row }) => format(new Date(row.original.createdAt), 'PPpp'),
            },
            {
              accessorKey: 'admin',
              header: 'Admin',
              cell: ({ row }) => {
                const admin = row.original.admin;
                const name = [admin.firstName, admin.lastName].filter(Boolean).join(' ') || admin.email || admin.id;
                return name;
              },
            },
            {
              accessorKey: 'activity',
              header: 'Action',
              cell: ({ row }) => {
                const { activity, category, metadata } = row.original;

                if (category === AdminAuditLogCategoryEnum.USER_MANAGEMENT) {
                  const targetName = metadata?.targetUserName;
                  const targetEmail = metadata?.targetUserEmail;
                  const label = targetName || targetEmail;
                  return label ? `${activity} (${label})` : activity;
                }

                if (category === AdminAuditLogCategoryEnum.DELEGATE_MANAGEMENT) {
                  const targetName = metadata?.targetUserName;
                  const targetEmail = metadata?.targetUserEmail;
                  const label = targetName || targetEmail;
                  return label ? `${activity} (${label})` : activity;
                }

                if (category === AdminAuditLogCategoryEnum.DOCUMENT_MANAGEMENT) {
                  if (metadata?.documentType) {
                    return `${activity} (${metadata.documentType})`;
                  }
                }

                if (category === AdminAuditLogCategoryEnum.RESOURCE_MANAGEMENT) {
                  if (metadata?.resourceTitle) {
                    return `${activity} (“${metadata.resourceTitle}”)`;
                  }
                }

                if (category === AdminAuditLogCategoryEnum.ADMIN_USER_MANAGEMENT) {
                  if (metadata?.targetAdminEmail) {
                    return `${activity} (${metadata.targetAdminEmail})`;
                  }
                }

                return activity;
              },
            },
            {
              accessorKey: 'category',
              header: 'Category',
              cell: ({ row }) => <EnumBadge value={row.original.category as AdminAuditLogCategoryEnum} />,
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
}
