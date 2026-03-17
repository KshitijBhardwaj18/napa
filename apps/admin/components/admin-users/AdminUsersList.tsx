'use client';

import React, { useMemo, useState } from 'react';
import { CustomTable } from '../common/CustomTable';
import { Input } from '@repo/ui/components/input';
import { Button } from '@repo/ui/components/button';
import { PlusCircle, Search } from 'lucide-react';
import { useDebounce } from '@/hooks/useDebounce';
import EmptyMessage from '../general/EmptyMessage';
import { DataLoader } from '../general/DataLoader';
import { useAdminUsersList, useDeleteAdmin } from '@/queries';
import { getAdminUsersColumns } from './columns';
import CreateUpdateAdminDialog from './CreateUpdateAdminDialog';
import { CustomAlertDialog } from '../general/CustomAlertDialog';
import { AdminUserType } from '@repo/shared-types/types';
import { toast } from 'sonner';

export default function AdminUsersList() {
  const [filters, setFilters] = useState({
    search: '',
    page: 1,
    limit: 10,
  });

  const [isCreateUpdateDialogOpen, setIsCreateUpdateDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedAdmin, setSelectedAdmin] = useState<AdminUserType | null>(null);

  const debouncedSearch = useDebounce(filters.search, 500);

  const { data, isLoading, isError } = useAdminUsersList({
    search: debouncedSearch,
    page: filters.page,
    limit: filters.limit,
  });

  const { mutate: deleteAdmin, isPending: isDeleting } = useDeleteAdmin();

  const handlePaginationChange = (newPage: number, newLimit: number) => {
    setFilters({ ...filters, page: newPage });
    if (newLimit !== filters.limit) setFilters({ ...filters, limit: newLimit });
  };

  const handleEdit = (admin: AdminUserType) => {
    setSelectedAdmin(admin);
    setIsCreateUpdateDialogOpen(true);
  };

  const handleDelete = (admin: AdminUserType) => {
    setSelectedAdmin(admin);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (!selectedAdmin) return;
    deleteAdmin(selectedAdmin.id, {
      onSuccess: () => {
        toast.success('Admin deleted successfully');
        handleCloseDialogs();
      },
      onError: (err: any) => {
        toast.error(err?.response?.data?.message || err?.message || 'Failed to delete admin');
      },
    });
  };

  const handleCloseDialogs = () => {
    setSelectedAdmin(null);
    setIsCreateUpdateDialogOpen(false);
    setIsDeleteDialogOpen(false);
  };

  const columns = useMemo(() => getAdminUsersColumns({ onEdit: handleEdit, onDelete: handleDelete }), []);

  if (isError) {
    return <EmptyMessage message='Failed to load admin users' />;
  }

  return (
    <div className='space-y-4'>
      <div className='flex items-center justify-between'>
        <h2 className='text-2xl font-bold'>Admin Users</h2>
        <div className='flex items-center gap-3'>
          <div className='relative w-72'>
            <Search className='absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground' />
            <Input
              type='search'
              placeholder='Search by name or email...'
              className='pl-8'
              value={filters.search}
              onChange={(e) => {
                setFilters({ ...filters, search: e.target.value, page: 1 });
              }}
            />
          </div>
          <Button onClick={() => setIsCreateUpdateDialogOpen(true)}>
            <PlusCircle className='size-4' />
            Create Admin
          </Button>
        </div>
      </div>

      {isLoading ? (
        <DataLoader />
      ) : (
        <CustomTable
          data={data?.data || []}
          columns={columns}
          enableSorting
          enablePagination
          paginationMode='server'
          currentPage={filters.page}
          pageSize={filters.limit}
          totalCount={data?.totalCount || 0}
          onPaginationChange={handlePaginationChange}
          className='bg-card'
          emptyState={<div className='p-4 text-center text-muted-foreground'>No admin users found.</div>}
        />
      )}

      <CreateUpdateAdminDialog isOpen={isCreateUpdateDialogOpen} onClose={handleCloseDialogs} admin={selectedAdmin} />

      <CustomAlertDialog
        isOpen={isDeleteDialogOpen}
        onClose={handleCloseDialogs}
        onConfirm={handleDeleteConfirm}
        isLoading={isDeleting}
        title='Delete Admin?'
        description={`Are you sure you want to delete "${selectedAdmin?.email}"? This action cannot be undone.`}
        cancelText='Cancel'
        confirmText='Delete'
      />
    </div>
  );
}
