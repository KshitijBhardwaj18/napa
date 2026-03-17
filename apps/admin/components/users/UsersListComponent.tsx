'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAdminUsers } from '@/queries';
import { CustomTable } from '../common/CustomTable';
import { userColumns } from './columns';
import { Input } from '@repo/ui/components/input';
import { Search } from 'lucide-react';
import { useDebounce } from '@/hooks/useDebounce';
import EmptyMessage from '../general/EmptyMessage';
import { DataLoader } from '../general/DataLoader';

export default function UsersListComponent() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const debouncedSearch = useDebounce(search, 500);

  const { data, isLoading, isError } = useAdminUsers({
    search: debouncedSearch,
    page,
    limit,
  });

  const handlePaginationChange = (newPage: number, newLimit: number) => {
    setPage(newPage);
    if (newLimit !== limit) setLimit(newLimit);
  };

  if (isError) {
    return <EmptyMessage message='Failed to load users' />;
  }

  return (
    <div className='space-y-4'>
      <div className='flex items-center justify-between'>
        <h2 className='text-2xl font-bold tracking-tight'>All Primary Users</h2>
        <div className='relative w-72'>
          <Search className='absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground' />
          <Input
            type='search'
            placeholder='Search by name...'
            className='pl-8'
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>

      {isLoading ? (
        <DataLoader />
      ) : (
        <CustomTable
          data={data?.data || []}
          columns={userColumns}
          enableSorting
          enablePagination
          paginationMode='server'
          currentPage={page}
          pageSize={limit}
          totalCount={data?.totalCount || 0}
          onPaginationChange={handlePaginationChange}
          onRowClick={(row) => router.push(`/users/${row.id}`)}
          className='bg-card'
          emptyState={<div className='p-4 text-center text-muted-foreground'>No users found.</div>}
        />
      )}
    </div>
  );
}
