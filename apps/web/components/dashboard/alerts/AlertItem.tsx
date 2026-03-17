import { AccountType, AlertType, TransactionType } from '@repo/shared-types/types';
import { Card, CardContent, CardTitle } from '@repo/ui/components/card';
import React, { useState } from 'react';
import { ALERT_CONFIG } from './AlertCard';
import { AlertTypeEnum, RiskLevelEnum } from '@repo/shared-types/enums';
import { EnumBadge } from '@/components/general/CustomBadge';
import HandleResolution from '../actions/HandleResolution';
import { cn } from '@repo/ui/lib/utils';
import { format } from 'date-fns';
import { getAccountTitle, getInstitutionName } from '@/helpers/account.helpers';
import { Button } from '@repo/ui/components/button';
import ViewTransactionDetails from '../../accounts/transactions/ViewTransactionDetails';
import ViewDetailsDialog from '@/components/accounts/details/ViewDetailsDialog';

interface AlertItemProps {
  alert: AlertType;
  showButtons?: boolean;
}

const AlertItem = ({ alert, showButtons = true }: AlertItemProps) => {
  const config = ALERT_CONFIG[alert.riskLevel as RiskLevelEnum];
  const accountTitle = getAccountTitle((alert?.account as AccountType) || (alert?.transaction?.account as AccountType));
  const institutionName = getInstitutionName(
    (alert?.account as AccountType) || (alert?.transaction?.account as AccountType),
  );
  const type = alert.alertType;
  const [openTransactionDetails, setOpenTransactionDetails] = useState(false);
  const [openAccountDetails, setOpenAccountDetails] = useState(false);

  return (
    <>
      <Card className={cn('shadow-none border p-4 gap-1', config.borderClass)}>
        <CardTitle className='flex items-center justify-between'>
          <div className='flex items-center gap-2'>
            <config.icon className={cn('size-5', config.colorClass)} />
            <p className='text-lg font-medium'>{alert.title}</p>
            <EnumBadge value={alert.riskLevel} />
          </div>
          <HandleResolution alert={alert} />
        </CardTitle>
        <CardContent className='p-0'>
          <div className='flex items-end justify-between'>
            <div className='space-y-2'>
              {institutionName && accountTitle && (
                <p className='font-medium'>
                  {institutionName} • {accountTitle} Account
                </p>
              )}
              <div className='space-y-1'>
                <p className='text-muted-foreground leading-relaxed font-medium'>{alert.description}</p>
                <p className='text-muted-foreground font-medium text-sm'>
                  {format(alert.transaction?.date ?? alert.createdAt, 'MMM d, yyyy')}
                </p>
              </div>
            </div>
            {showButtons && type === AlertTypeEnum.TRANSACTION && (
              <Button variant='secondaryOutline' size='sm' onClick={() => setOpenTransactionDetails(true)}>
                View Transaction Details
              </Button>
            )}
            {showButtons && type === AlertTypeEnum.ACCOUNT && alert.accountId && (
              <Button variant='secondaryOutline' size='sm' onClick={() => setOpenAccountDetails(true)}>
                View Account Details
              </Button>
            )}
          </div>
          {alert.isResolved && alert?.resolutionNotes?.notes && (
            <div className='bg-secondary/10 p-3 rounded-xl mt-2 border border-secondary/40'>
              <p>Resolution Note:</p>
              <p>{alert.resolutionNotes?.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>
      {openTransactionDetails && alert.alertType === AlertTypeEnum.TRANSACTION && openTransactionDetails && (
        <ViewTransactionDetails
          transaction={alert.transaction as TransactionType}
          open={openTransactionDetails}
          onClose={() => setOpenTransactionDetails(false)}
        />
      )}
      {openAccountDetails && alert.alertType === AlertTypeEnum.ACCOUNT && openAccountDetails && alert.accountId && (
        <ViewDetailsDialog
          isOpen={openAccountDetails}
          accountId={alert.accountId}
          onClose={() => setOpenAccountDetails(false)}
        />
      )}
    </>
  );
};

export default AlertItem;
