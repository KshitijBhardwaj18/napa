import React, { useCallback, useEffect } from 'react';
import {
  AccountConnectionTypeEnum,
  AccountTypeEnum,
  LiabilityAccountTypeEnum,
  OwnershipTypeEnum,
} from '@repo/shared-types/enums';
import BasicInfo from './BasicInfo';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LiabilityAccountSchema, BasicLiabilityAccountSchema } from '@repo/shared-types/schemas';
import { LiabilityAccountInput, BasicLiabilityAccountInput, AccountType } from '@repo/shared-types/types';
import Details from './Details';
import { useCreateLiabilityAccount, useUpdateLiabilityAccount } from '@/queries';
import { useResetErrorOnChange } from '@/hooks/useResetErrorOnChange';
import { convertDateToYYYYMMDD } from '@/utils/date.utils';

interface LiabilityAccountFormProps {
  account?: AccountType;
  selectedSubtype: LiabilityAccountTypeEnum;
  selectedType: AccountTypeEnum;
  setStep: React.Dispatch<React.SetStateAction<number>>;
  step: number;
  onSuccess: () => void;
}

const LiabilityAccountForm = ({
  account,
  selectedSubtype,
  selectedType,
  setStep,
  step,
  onSuccess,
}: LiabilityAccountFormProps) => {
  const isPlaidAccount = account?.connectionType === AccountConnectionTypeEnum.PLAID;

  const {
    mutate: createLiabilityAccount,
    isPending: isCreatingLiabilityAccount,
    error: createLiabilityAccountError,
    reset: resetCreateLiabilityAccountError,
  } = useCreateLiabilityAccount();
  const {
    mutate: updateLiabilityAccount,
    isPending: isUpdatingLiabilityAccount,
    error: updateLiabilityAccountError,
    reset: resetUpdateLiabilityAccountError,
  } = useUpdateLiabilityAccount();
  const getBasicDefaultValues = useCallback((): BasicLiabilityAccountInput => {
    return {
      subtype: selectedSubtype || LiabilityAccountTypeEnum.CREDIT_CARD,
      accountName: account?.liabilityAccount?.accountName || '',
      institutionName: account?.liabilityAccount?.institutionName || '',
      currentBalance: account?.liabilityAccount?.currentBalance || 0,
      isPlaidAccount: isPlaidAccount,
    };
  }, [selectedSubtype, account, isPlaidAccount]);

  const basicLiabilityAccountForm = useForm<BasicLiabilityAccountInput>({
    resolver: zodResolver(BasicLiabilityAccountSchema),
    defaultValues: getBasicDefaultValues(),
  });

  const getDetailsDefaultValues = useCallback((): LiabilityAccountInput => {
    return {
      ...getBasicDefaultValues(),
      accountNumber: account?.liabilityAccount?.accountNumber || '',
      ownershipType: (account?.liabilityAccount?.ownershipType as OwnershipTypeEnum) || OwnershipTypeEnum.INDIVIDUAL,
      // Credit card fields
      creditLimit: account?.liabilityAccount?.creditLimit || undefined,
      expirationDate: convertDateToYYYYMMDD(account?.liabilityAccount?.expirationDate),
      purchaseAPR: account?.liabilityAccount?.purchaseAPR || undefined,
      cashAdvanceAPR: account?.liabilityAccount?.cashAdvanceAPR || undefined,
      cashAdvanceLimit: account?.liabilityAccount?.cashAdvanceLimit || undefined,
      nextPaymentDueDate: convertDateToYYYYMMDD(account?.liabilityAccount?.nextPaymentDueDate) || '',
      annualFee: account?.liabilityAccount?.annualFee || undefined,
      lateFee: account?.liabilityAccount?.lateFee || undefined,
      // Mortgage fields
      originalLoanAmount: account?.liabilityAccount?.originalLoanAmount || undefined,
      annualInterestRate: account?.liabilityAccount?.annualInterestRate || undefined,
      monthlyPayment: account?.liabilityAccount?.monthlyPayment || undefined,
      termInYears: account?.liabilityAccount?.termInYears || undefined,
      propertyValue: account?.liabilityAccount?.propertyValue || undefined,
      escrowBalance: account?.liabilityAccount?.escrowBalance || undefined,
      propertyAddress: account?.liabilityAccount?.propertyAddress || '',
    };
  }, [getBasicDefaultValues, account]);

  const detailsLiabilityAccountForm = useForm<LiabilityAccountInput>({
    resolver: zodResolver(LiabilityAccountSchema),
    defaultValues: getDetailsDefaultValues(),
  });

  useEffect(() => {
    if (step === 4) {
      detailsLiabilityAccountForm.reset({
        ...detailsLiabilityAccountForm.getValues(),
        ...basicLiabilityAccountForm.getValues(),
      });
    }
  }, [step, basicLiabilityAccountForm, detailsLiabilityAccountForm, selectedSubtype]);

  const handleSubmit = (data: LiabilityAccountInput) => {
    if (account) {
      updateLiabilityAccount(
        { liabilityAccount: data, accountId: account.id },
        {
          onSuccess: () => {
            onSuccess();
          },
        },
      );
    } else {
      createLiabilityAccount(data, {
        onSuccess: () => {
          onSuccess();
        },
      });
    }
  };

  useResetErrorOnChange(basicLiabilityAccountForm, resetCreateLiabilityAccountError);
  useResetErrorOnChange(detailsLiabilityAccountForm, resetCreateLiabilityAccountError);
  useResetErrorOnChange(basicLiabilityAccountForm, resetUpdateLiabilityAccountError);
  useResetErrorOnChange(detailsLiabilityAccountForm, resetUpdateLiabilityAccountError);
  const isSubmitting = isCreatingLiabilityAccount || isUpdatingLiabilityAccount;
  const error = createLiabilityAccountError?.message || updateLiabilityAccountError?.message;

  if (step === 3) {
    return (
      <BasicInfo
        selectedSubtype={selectedSubtype}
        selectedType={selectedType}
        setStep={setStep}
        form={basicLiabilityAccountForm}
        isEdit={!!account}
        isPlaidAccount={isPlaidAccount}
      />
    );
  } else if (step === 4) {
    return (
      <Details
        selectedSubtype={selectedSubtype}
        selectedType={selectedType}
        setStep={setStep}
        form={detailsLiabilityAccountForm}
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
        isPlaidAccount={isPlaidAccount}
        error={error}
        isEdit={!!account}
      />
    );
  } else {
    return null;
  }
};

export default LiabilityAccountForm;
