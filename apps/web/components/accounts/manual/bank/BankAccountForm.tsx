import React, { useCallback, useEffect } from 'react';
import {
  AccountConnectionTypeEnum,
  AccountTypeEnum,
  BankAccountTypeEnum,
  OwnershipTypeEnum,
} from '@repo/shared-types/enums';
import BasicInfo from './BasicInfo';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { BankAccountSchema, BasicBankAccountSchema } from '@repo/shared-types/schemas';
import { BankAccountInput, BasicBankAccountInput, AccountType } from '@repo/shared-types/types';
import Details from './Details';
import { useCreateBankAccount, useUpdateBankAccount } from '@/queries';
import { useResetErrorOnChange } from '@/hooks/useResetErrorOnChange';
import { convertDateToYYYYMMDD } from '@/utils/date.utils';

interface BankAccountFormProps {
  account?: AccountType;
  selectedSubtype: BankAccountTypeEnum;
  selectedType: AccountTypeEnum;
  setStep: React.Dispatch<React.SetStateAction<number>>;
  step: number;
  onSuccess: () => void;
}

const BankAccountForm = ({
  account,
  selectedSubtype,
  selectedType,
  setStep,
  step,
  onSuccess,
}: BankAccountFormProps) => {
  const {
    mutate: createBankAccount,
    isPending: isCreatingBankAccount,
    error: createBankAccountError,
    reset: resetCreateBankAccountError,
  } = useCreateBankAccount();
  const {
    mutate: updateBankAccount,
    isPending: isUpdatingBankAccount,
    error: updateBankAccountError,
    reset: resetUpdateBankAccountError,
  } = useUpdateBankAccount();

  const getBasicDefaultValues = useCallback((): BasicBankAccountInput => {
    return {
      subtype: selectedSubtype || BankAccountTypeEnum.CHECKING,
      accountName: account?.bankAccount?.accountName || '',
      institutionName: account?.bankAccount?.institutionName || '',
      currentBalance: account?.bankAccount?.currentBalance || 0,
    };
  }, [selectedSubtype, account]);

  const basicBankAccountForm = useForm<BasicBankAccountInput>({
    resolver: zodResolver(BasicBankAccountSchema),
    defaultValues: getBasicDefaultValues(),
  });

  const getDetailsDefaultValues = useCallback((): BankAccountInput => {
    return {
      ...getBasicDefaultValues(),
      accountNumber: account?.bankAccount?.accountNumber || '',
      institutionRoutingNumber: account?.bankAccount?.institutionRoutingNumber || '',
      accountHolderName: account?.bankAccount?.accountHolderName || '',
      ownershipType: (account?.bankAccount?.ownershipType as OwnershipTypeEnum) || OwnershipTypeEnum.INDIVIDUAL,
      jointAccountHolderName: account?.bankAccount?.jointAccountHolderName || '',
      beneficiaries: account?.bankAccount?.beneficiaries || '',
      interestRate: account?.bankAccount?.interestRate || undefined,
      minimumBalance: account?.bankAccount?.minimumBalance || undefined,
      lowBalanceFee: account?.bankAccount?.lowBalanceFee || undefined,
      monthlyFee: account?.bankAccount?.monthlyFee || undefined,
      maturityDate: account?.bankAccount?.maturityDate
        ? convertDateToYYYYMMDD(account?.bankAccount?.maturityDate)
        : undefined,
      termInMonths: account?.bankAccount?.termInMonths || undefined,
      autoRenewal: account?.bankAccount?.autoRenewal || undefined,
    };
  }, [basicBankAccountForm, getBasicDefaultValues, account]);

  const detailsBankAccountForm = useForm<BankAccountInput>({
    resolver: zodResolver(BankAccountSchema),
    defaultValues: getDetailsDefaultValues(),
  });

  useEffect(() => {
    if (step === 4) {
      detailsBankAccountForm.reset({
        ...detailsBankAccountForm.getValues(),
        ...basicBankAccountForm.getValues(),
      });
    }
  }, [step, basicBankAccountForm, detailsBankAccountForm, selectedSubtype]);

  const handleSubmit = (data: BankAccountInput) => {
    if (account) {
      updateBankAccount(
        { bankAccount: data, accountId: account.id },
        {
          onSuccess: () => {
            onSuccess();
          },
        },
      );
    } else {
      createBankAccount(data, {
        onSuccess: () => {
          onSuccess();
        },
      });
    }
  };

  useResetErrorOnChange(basicBankAccountForm, resetCreateBankAccountError);
  useResetErrorOnChange(detailsBankAccountForm, resetCreateBankAccountError);
  useResetErrorOnChange(basicBankAccountForm, resetUpdateBankAccountError);
  useResetErrorOnChange(detailsBankAccountForm, resetUpdateBankAccountError);
  const isSubmitting = isCreatingBankAccount || isUpdatingBankAccount;
  const error = createBankAccountError?.message || updateBankAccountError?.message;

  const isPlaidAccount = account?.connectionType === AccountConnectionTypeEnum.PLAID;

  if (step === 3) {
    return (
      <BasicInfo
        selectedSubtype={selectedSubtype}
        selectedType={selectedType}
        setStep={setStep}
        form={basicBankAccountForm}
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
        form={detailsBankAccountForm}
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

export default BankAccountForm;
