import { UserType } from '@repo/shared-types/types';
import { format } from 'date-fns';
import { CustomColumnDef } from '../common/CustomTable';
import { EnumBadge } from '../general/CustomBadge';

export const userColumns: CustomColumnDef<UserType>[] = [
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
    accessorKey: 'phoneNumber',
    header: 'Phone',
    cell: ({ row }) => row.original.phoneNumber || '—',
  },
  {
    accessorKey: 'twoFactor',
    header: '2FA',
    cell: ({ row }) => <EnumBadge value={row.original.userAuth?.twoFactorEnabled ? 'ENABLED' : 'DISABLED'} />,
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const isPendingDeletion = row.original.userDeletionRequest?.status === 'PENDING';
      return <EnumBadge value={isPendingDeletion ? 'PENDING_DELETION' : 'ACTIVE'} />;
    },
  },
  {
    accessorKey: 'accounts',
    header: 'Accounts',
    cell: ({ row }) => row.original._count?.accounts || 0,
  },
  {
    accessorKey: 'delegates',
    header: 'Delegates',
    cell: ({ row }) => row.original._count?.invitedDelegates || 0,
  },
  {
    accessorKey: 'createdAt',
    header: 'Joined',
    cell: ({ row }) => format(new Date(row.original.createdAt), 'MMM d, yyyy'),
  },
];
