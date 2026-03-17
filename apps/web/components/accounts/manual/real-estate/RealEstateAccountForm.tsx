import React, { useCallback } from 'react';
import { AccountTypeEnum, OwnershipTypeEnum, RealEstateAccountTypeEnum } from '@repo/shared-types/enums';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { RealEstateAccountSchema } from '@repo/shared-types/schemas';
import { RealEstateAccountInput, AccountType } from '@repo/shared-types/types';
import Details from './Details';
import { useCreateRealEstateAccount, useUpdateRealEstateAccount } from '@/queries';
import { useResetErrorOnChange } from '@/hooks/useResetErrorOnChange';
import { convertDateToYYYYMMDD } from '@/utils/date.utils';

interface RealEstateAccountFormProps {
  account?: AccountType;
  selectedSubtype: RealEstateAccountTypeEnum;
  selectedType: AccountTypeEnum;
  setStep: React.Dispatch<React.SetStateAction<number>>;
  step: number;
  onSuccess: () => void;
}

const RealEstateAccountForm = ({
  account,
  selectedSubtype,
  selectedType,
  setStep,
  step,
  onSuccess,
}: RealEstateAccountFormProps) => {
  const {
    mutate: createRealEstateAccount,
    isPending: isCreatingRealEstateAccount,
    error: createRealEstateAccountError,
    reset: resetCreateRealEstateAccountError,
  } = useCreateRealEstateAccount();
  const {
    mutate: updateRealEstateAccount,
    isPending: isUpdatingRealEstateAccount,
    error: updateRealEstateAccountError,
    reset: resetUpdateRealEstateAccountError,
  } = useUpdateRealEstateAccount();

  const getDefaultValues = useCallback((): RealEstateAccountInput => {
    return {
      subtype: selectedSubtype || RealEstateAccountTypeEnum.PRIMARY_RESIDENCE,
      ownershipType: (account?.realEstateAccount?.ownershipType as OwnershipTypeEnum) || OwnershipTypeEnum.INDIVIDUAL,
      purchasePrice: account?.realEstateAccount?.purchasePrice || 0,
      currentValue: account?.realEstateAccount?.currentValue || undefined,
      annualPropertyTaxes: account?.realEstateAccount?.annualPropertyTaxes || undefined,
      annualHOAFees: account?.realEstateAccount?.annualHOAFees || undefined,
      purchaseDate: convertDateToYYYYMMDD(account?.realEstateAccount?.purchaseDate) || '',
      lastAppraisalDate: convertDateToYYYYMMDD(account?.realEstateAccount?.lastAppraisalDate),
      propertyAddress: account?.realEstateAccount?.propertyAddress || '',
      // Rental property fields
      tenantName: account?.realEstateAccount?.tenantName || '',
      monthlyRent: account?.realEstateAccount?.monthlyRent || undefined,
      leaseStartDate: convertDateToYYYYMMDD(account?.realEstateAccount?.leaseStartDate),
      leaseEndDate: convertDateToYYYYMMDD(account?.realEstateAccount?.leaseEndDate),
      annualManagementFee: account?.realEstateAccount?.annualManagementFee || undefined,
    };
  }, [selectedSubtype, account]);

  const realEstateAccountForm = useForm<RealEstateAccountInput>({
    resolver: zodResolver(RealEstateAccountSchema),
    defaultValues: getDefaultValues(),
  });

  const handleSubmit = (data: RealEstateAccountInput) => {
    if (account) {
      updateRealEstateAccount(
        { realEstateAccount: data, accountId: account.id },
        {
          onSuccess: () => {
            onSuccess();
          },
        },
      );
    } else {
      createRealEstateAccount(data, {
        onSuccess: () => {
          onSuccess();
        },
      });
    }
  };

  useResetErrorOnChange(realEstateAccountForm, resetCreateRealEstateAccountError);
  useResetErrorOnChange(realEstateAccountForm, resetUpdateRealEstateAccountError);
  const isSubmitting = isCreatingRealEstateAccount || isUpdatingRealEstateAccount;
  const error = createRealEstateAccountError?.message || updateRealEstateAccountError?.message;

  if (step === 3) {
    return (
      <Details
        selectedSubtype={selectedSubtype}
        selectedType={selectedType}
        setStep={setStep}
        form={realEstateAccountForm}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
        error={error}
        isEdit={!!account}
      />
    );
  } else {
    return null;
  }
};

export default RealEstateAccountForm;
