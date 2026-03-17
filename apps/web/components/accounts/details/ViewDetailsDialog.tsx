import { useGetAccount } from '@/queries/accounts/accounts';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@repo/ui/components/dialog';
import React from 'react';
import { DataLoader } from '../../general/DataLoader';
import EmptyMessage from '../../general/EmptyMessage';
import { Calendar, CircleDollarSign, FolderX, KeyRound } from 'lucide-react';
import { AccountType } from '@repo/shared-types/types';
import { Card, CardContent, CardTitle } from '@repo/ui/components/card';
import { enumToText, formatAmount } from '@/utils/string.utils';
import DeleteAccountButton from '../actions/DeleteAccountButton';
import EditAccountButton from '../actions/EditAccountButton';
import { format } from 'date-fns';
import { AccountConnectionTypeEnum, AccountHealthStatusEnum, AccountTypeEnum } from '@repo/shared-types/enums';
import { cn } from '@repo/ui/lib/utils';
import { HealthStatusIcon } from '@/components/icons';
import { getCurrency, getCurrentBalance } from '@/helpers/account.helpers';
import {
  AccountDetails,
  getBankAccountDetails,
  getInvestmentAccountDetails,
  getInvestmentPreTaxAccountDetails,
  getLiabilityAccountDetails,
  getLifeInsuranceAccountDetails,
  getRealEstateAccountDetails,
} from './get-account-details';
import { useAccountAlertsByAccountId } from '@/queries/alerts';
import AlertItem from '@/components/dashboard/alerts/AlertItem';

interface ViewDetailsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  accountId: string;
  onDelete?: (account: AccountType) => void;
  onEdit?: (account: AccountType) => void;
}

const ViewDetailsDialog = ({ isOpen, onClose, accountId, onDelete, onEdit }: ViewDetailsDialogProps) => {
  const { data: account, isLoading } = useGetAccount(accountId);
  const { data: accountAlerts } = useAccountAlertsByAccountId(accountId);
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className='max-w-7xl'>
        <DialogHeader>
          <DialogTitle>Account Details</DialogTitle>
        </DialogHeader>
        {isLoading ? (
          <DataLoader message='Loading account details...' />
        ) : !account ? (
          <EmptyMessage
            icon={<FolderX className='size-10 text-muted-foreground' />}
            message='Account not found'
            description='The account you are looking for does not exist.'
          />
        ) : (
          <div className='space-y-6'>
            <AccountDetailsHeader account={account} onDelete={onDelete} onEdit={onEdit} />
            <div className='space-y-2'>
              <div className='flex items-center gap-2 text-secondary text-sm'>
                <Calendar className='size-4' />
                <p>
                  Last Updated:{' '}
                  <span className='font-medium'>{format(account.lastSyncAt ?? new Date(), 'MMM d, yyyy')}</span>
                </p>
              </div>
            </div>
            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
              <InformationSection account={account} />
            </div>
            {accountAlerts && accountAlerts.length > 0 && (
              <div className='space-y-2'>
                <p className='text-xl font-semibold text-foreground tracking-tight'>Alerts</p>
                <div className='space-y-3'>
                  {accountAlerts.map((alert) => (
                    <AlertItem key={alert.id} alert={alert} showButtons={false} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

const AccountDetailsHeader = ({
  account,
  onDelete,
  onEdit,
}: {
  account: AccountType;
  onDelete?: (account: AccountType) => void;
  onEdit?: (account: AccountType) => void;
}) => {
  const healthStatusConfig = {
    [AccountHealthStatusEnum.HEALTHY]: {
      className: 'bg-green-100 text-green-600',
      icon: HealthStatusIcon({ status: AccountHealthStatusEnum.HEALTHY }),
    },
    [AccountHealthStatusEnum.NEEDS_ATTENTION]: {
      className: 'bg-yellow-100 text-yellow-600',
      icon: HealthStatusIcon({ status: AccountHealthStatusEnum.NEEDS_ATTENTION }),
    },
    [AccountHealthStatusEnum.UNHEALTHY]: {
      className: 'bg-red-100 text-red-600',
      icon: HealthStatusIcon({ status: AccountHealthStatusEnum.UNHEALTHY }),
    },
  };

  const currentHealthStatusConfig = healthStatusConfig[account.healthStatus as AccountHealthStatusEnum];
  const currentBalance = getCurrentBalance(account);
  const currency = getCurrency(account);
  const isPlaidConnected = account.connectionType === AccountConnectionTypeEnum.PLAID;
  const healthStatusDisplay = enumToText(account.healthStatus, false);

  return (
    <div className='flex justify-between gap-4 items-center'>
      <div className='grid grid-cols-3 gap-4 flex-1'>
        {/* Current Balance */}
        <div className='flex items-center gap-3 flex-1 bg-white shadow-xs px-4 py-2 rounded-lg'>
          <div className='flex size-10 items-center justify-center rounded-lg bg-secondary/10'>
            <CircleDollarSign className='size-6 text-secondary' />
          </div>
          <div>
            <p className='text-sm text-muted-foreground'>Current Balance</p>
            <p className='font-semibold text-foreground'>{formatAmount(currentBalance, currency)}</p>
          </div>
        </div>

        {/* Account Status */}
        <div className='flex items-center gap-3 flex-1 bg-white shadow-xs px-4 py-2 rounded-lg'>
          <div
            className={cn('flex size-10 items-center justify-center rounded-lg', currentHealthStatusConfig.className)}
          >
            {currentHealthStatusConfig.icon}
          </div>
          <div>
            <p className='text-sm text-muted-foreground'>Account Status</p>
            <p className='font-semibold text-foreground'>{healthStatusDisplay}</p>
          </div>
        </div>

        {/* Plaid Link Status */}
        {isPlaidConnected && (
          <div className='flex items-center gap-3 flex-1 bg-white shadow-xs px-4 py-2 rounded-lg'>
            <div className='flex size-10 items-center justify-center rounded-lg bg-amber-100'>
              <KeyRound className='size-6 text-amber-600' />
            </div>
            <div>
              <p className='text-sm text-muted-foreground'>Plaid Link Status</p>
              <p className='font-semibold text-foreground'>{isPlaidConnected ? 'Connected' : 'Disconnected'}</p>
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className='flex gap-2 justify-end'>
        {onDelete && <DeleteAccountButton text='Delete' onDelete={() => onDelete(account)} />}
        {onEdit && <EditAccountButton variant={'secondary'} text='Edit Info' onEdit={() => onEdit(account)} />}
      </div>
    </div>
  );
};

const InformationSection = ({ account }: { account: AccountType }) => {
  let details: AccountDetails[] = [];
  if (account.type === AccountTypeEnum.BANK) {
    details = getBankAccountDetails(account);
  }
  if (account.type === AccountTypeEnum.INVESTMENT) {
    details = getInvestmentAccountDetails(account);
  }
  if (account.type === AccountTypeEnum.INVESTMENT_PRETAX) {
    details = getInvestmentPreTaxAccountDetails(account);
  }
  if (account.type === AccountTypeEnum.LIABILITY) {
    details = getLiabilityAccountDetails(account);
  }
  if (account.type === AccountTypeEnum.INSURANCE) {
    details = getLifeInsuranceAccountDetails(account);
  }
  if (account.type === AccountTypeEnum.REAL_ESTATE) {
    details = getRealEstateAccountDetails(account);
  }

  details = details
    .map((detail) => ({
      ...detail,
      fields: detail.fields.filter(
        (field) => field.value != null && field.value !== '-' && field.value.toString().trim() !== '',
      ),
    }))
    .filter((detail) => detail.fields.length > 0);

  return details.length > 0 ? (
    details.map((detail, index) => {
      return (
        <Card key={index}>
          <CardContent className='space-y-4'>
            <CardTitle className='text-lg text-foreground'>{detail.title}</CardTitle>
            <div className='space-y-3'>
              {detail.fields.map((field, index) => (
                <div key={index} className='flex items-center justify-between gap-2'>
                  <p className='font-medium text-muted-foreground'>{field.label}</p>
                  <p className='font-medium text-foreground'>{field.value}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      );
    })
  ) : (
    <div className='col-span-2'>
      <EmptyMessage
        icon={<FolderX className='size-10 text-muted-foreground' />}
        message='No account details found'
        description='The account you are looking for does not have any details to display.'
      />
    </div>
  );
};

export default ViewDetailsDialog;
