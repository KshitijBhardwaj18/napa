'use client';

import { AdminUserType } from '@repo/shared-types/types';
import { format } from 'date-fns';
import { CustomColumnDef } from '../common/CustomTable';
import { Button } from '@repo/ui/components/button';
import { Pencil, Trash2 } from 'lucide-react';

interface AdminUsersColumnsProps {
  onEdit: (admin: AdminUserType) => void;
  onDelete: (admin: AdminUserType) => void;
}

export const getAdminUsersColumns = ({
  onEdit,
  onDelete,
}: AdminUsersColumnsProps): CustomColumnDef<AdminUserType>[] => [
  {
    accessorKey: 'name',
    header: 'Name',
    cell: ({ row }) => {
      const { firstName, lastName } = row.original;
      const name = [firstName, lastName].filter(Boolean).join(' ');
      return <span className='font-medium'>{name || '—'}</span>;
    },
  },
  {
    accessorKey: 'email',
    header: 'Email',
  },
  {
    accessorKey: 'createdAt',
    header: 'Joined',
    cell: ({ row }) => format(new Date(row.original.createdAt), 'MMM d, yyyy'),
  },
  {
    accessorKey: 'actions',
    header: 'Actions',
    cell: ({ row }) => (
      <div className='flex items-center gap-1'>
        <Button
          variant='ghost'
          size='icon'
          onClick={(e) => {
            e.stopPropagation();
            onEdit(row.original);
          }}
          aria-label='Edit'
        >
          <Pencil className='size-4' />
        </Button>
        <Button
          variant='ghost'
          size='icon'
          onClick={(e) => {
            e.stopPropagation();
            onDelete(row.original);
          }}
          aria-label='Delete'
        >
          <Trash2 className='size-4 text-destructive' />
        </Button>
      </div>
    ),
  },
];
