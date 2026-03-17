'use client';

import React from 'react';
import { Card, CardContent } from '@repo/ui/components/card';
import { Building2, UserRound } from 'lucide-react';
import { Progress } from '@repo/ui/components/progress';
import { EnumBadge } from '@/components/general/CustomBadge';
import {
  AccountHealthStatusEnum,
  AccountTypeEnum,
  DelegatePermissionLevelEnum,
  OwnershipTypeEnum,
  UserRoleEnum,
} from '@repo/shared-types/enums';
import AccountConnectionType from '@/components/accounts/AccountConnectionType';
import { enumToText, formatAmount } from '@/utils';
import { AccountType } from '@repo/shared-types/types';
import { AccountConnectionTypeEnum } from '@repo/shared-types/enums';
import EditAccountButton from '@/components/accounts/actions/EditAccountButton';
import ViewDetailsButton from '@/components/accounts/actions/ViewDetailsButton';
import { HealthStatusIcon } from '@/components/icons';
import CustomTooltip from '@/components/CustomTooltip';
import {
  getAccountSubtype,
  getAccountTitle,
  getAccountType,
  getBeneficiaries,
  getCashValue,
  getCoverageAmount,
  getCurrency,
  getCurrentBalance,
  getInstitutionName,
  getJointAccountHolderName,
  getOwnershipType,
  getPurchasePrice,
} from '@/helpers/account.helpers';
import { cn } from '@repo/ui/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { isNotNullOrUndefined } from '@/helpers/validation.helpers';

export interface AccountCardProps {
  account: AccountType;
  onDetails?: (account: AccountType) => void;
  onEdit?: (account: AccountType) => void;
  showBalance: boolean;
}

const renderExtraInfoForLimitedView = (account: AccountType) => {
  const ownershipType = getOwnershipType(account);
  const jointAccountHolderName = getJointAccountHolderName(account);
  const beneficiaries = getBeneficiaries(account);
  return (
    <>
      <div className='flex items-center gap-1.5 text-sm text-muted-foreground font-medium'>
        <UserRound className='size-4 shrink-0' />
        <span className='truncate'>Ownership Type • {enumToText(ownershipType, false)}</span>
      </div>
      {ownershipType === OwnershipTypeEnum.JOINT && jointAccountHolderName && (
        <div className='flex items-center gap-1.5 text-sm text-muted-foreground font-medium'>
          <UserRound className='size-4 shrink-0' />
          <span className='truncate'>Joint Account Holder Name • {jointAccountHolderName}</span>
        </div>
      )}
      {beneficiaries !== null && (
        <div className='flex items-center gap-1.5 text-sm text-muted-foreground font-medium'>
          <UserRound className='size-4 shrink-0' />
          <span className='truncate'>Beneficiaries • {beneficiaries ? 'Yes' : 'No'}</span>
        </div>
      )}
    </>
  );
};

const AccountCard = ({ account, onDetails, onEdit, showBalance }: AccountCardProps) => {
  const user = useAuth();
  const isLimitedViewDelegate =
    user?.role === UserRoleEnum.DELEGATE &&
    user?.delegate?.permissionLevel === DelegatePermissionLevelEnum.LIMITED_VIEW;

  const type = getAccountType(account);
  const connectionType = account.connectionType;
  const subtype = getAccountSubtype(account);
  const healthStatus = account.healthStatus;
  const completenessPercentage = account.completenessPercentage;

  const getAccountDescription = () => {
    if (account.type === AccountTypeEnum.REAL_ESTATE) {
      return account.realEstateAccount?.propertyAddress || 'No property address';
    }
    return `${getInstitutionName(account)} • ${subtype}`;
  };

  return (
    <Card className='w-full shadow-none'>
      <CardContent className='space-y-3 flex flex-col h-full'>
        <div className='space-y-3 flex-1'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-2.5'>
              <AccountConnectionType connectionType={connectionType as AccountConnectionTypeEnum} />
              <EnumBadge className='text-sm font-normal' allCaps={false} value={type || 'Other'} />
            </div>
            {healthStatus && (
              <EnumBadge
                icon={HealthStatusIcon({ status: healthStatus as AccountHealthStatusEnum, className: 'size-4!' })}
                value={healthStatus as AccountHealthStatusEnum}
              />
            )}
          </div>

          <h3 className='text-xl font-semibold text-primary tracking-tight-tight'>{getAccountTitle(account)}</h3>

          <div className='flex items-center gap-1.5 text-sm text-muted-foreground font-medium'>
            <Building2 className='size-4 shrink-0' />
            <span className='truncate'>{getAccountDescription()}</span>
          </div>

          {isLimitedViewDelegate && renderExtraInfoForLimitedView(account)}
        </div>

        <div className='space-y-3'>
          <div className='flex gap-2 w-full items-center'>{renderAmountBoxes(account, showBalance)}</div>

          {/* Account Information Completeness */}
          {completenessPercentage !== undefined && (
            <CustomTooltip content="Shows how many optional fields you've filled in. More complete information improves visibility for you and delegates">
              <div className='space-y-2'>
                <p className='text-sm text-primary font-medium'>
                  Account Information Completeness : {completenessPercentage}%
                </p>
                <Progress
                  value={completenessPercentage}
                  indicatorClassName={cn(
                    completenessPercentage < 30
                      ? 'bg-red-500 dark:bg-red-600'
                      : completenessPercentage < 70
                        ? 'bg-yellow-500 dark:bg-yellow-600'
                        : 'bg-green-500 dark:bg-green-600',
                    'transition-all duration-300',
                  )}
                />
              </div>
            </CustomTooltip>
          )}

          <div className='flex gap-2 w-full'>
            <ViewDetailsButton onViewDetails={() => onDetails?.(account)} />
            <EditAccountButton text='Edit Account' onEdit={() => onEdit?.(account)} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

const renderAmountBoxes = (account: AccountType, showBalance: boolean) => {
  const currency = getCurrency(account);
  const BaseAmountBox = ({
    title,
    amount,
    currency,
    showBalance,
  }: {
    title: string;
    amount: number;
    currency: string;
    showBalance: boolean;
  }) => (
    <div className='relative rounded-lg bg-muted p-4 flex-1'>
      <div className='flex items-center justify-between'>
        <div className='flex-1'>
          <p className='text-sm text-primary mb-1'>{title}</p>
          <p className='text-2xl font-bold text-primary'>{formatAmount(amount, currency, showBalance)}</p>
        </div>
      </div>
    </div>
  );

  const boxes = [];
  if (account.type === AccountTypeEnum.REAL_ESTATE) {
    const purchasePrice = getPurchasePrice(account);
    const currentValue = getCurrentBalance(account);

    if (isNotNullOrUndefined(purchasePrice)) boxes.push({ title: 'Purchase Price', amount: purchasePrice });
    if (isNotNullOrUndefined(currentValue)) boxes.push({ title: 'Current Value', amount: currentValue });
  } else if (account.type === AccountTypeEnum.INSURANCE) {
    const coverageAmount = getCoverageAmount(account);
    const cashValue = getCashValue(account);

    if (isNotNullOrUndefined(coverageAmount)) boxes.push({ title: 'Coverage Amount', amount: coverageAmount });
    if (isNotNullOrUndefined(cashValue)) boxes.push({ title: 'Cash Value', amount: cashValue });
  } else {
    const currentBalance = getCurrentBalance(account);
    if (isNotNullOrUndefined(currentBalance)) boxes.push({ title: 'Current Balance', amount: currentBalance });
  }

  return boxes.map((box, index) => (
    <BaseAmountBox key={index} {...box} currency={currency} showBalance={showBalance} />
  ));
};

export default AccountCard;
