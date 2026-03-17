import React, { useCallback, useEffect } from 'react';
import {
  AccountConnectionTypeEnum,
  AccountTypeEnum,
  InvestmentAccountTypeEnum,
  OwnershipTypeEnum,
} from '@repo/shared-types/enums';
import BasicInfo from './BasicInfo';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { InvestmentAccountSchema, BasicInvestmentAccountSchema } from '@repo/shared-types/schemas';
import { InvestmentAccountInput, BasicInvestmentAccountInput, AccountType } from '@repo/shared-types/types';
import Details from './Details';
import { useCreateInvestmentAccount, useUpdateInvestmentAccount } from '@/queries';
import { useResetErrorOnChange } from '@/hooks/useResetErrorOnChange';

interface InvestmentAccountFormProps {
  account?: AccountType;
  selectedSubtype: InvestmentAccountTypeEnum;
  selectedType: AccountTypeEnum;
  setStep: React.Dispatch<React.SetStateAction<number>>;
  step: number;
  onSuccess: () => void;
}

const InvestmentAccountForm = ({
  account,
  selectedSubtype,
  selectedType,
  setStep,
  step,
  onSuccess,
}: InvestmentAccountFormProps) => {
  const {
    mutate: createInvestmentAccount,
    isPending: isCreatingInvestmentAccount,
    error: createInvestmentAccountError,
    reset: resetCreateInvestmentAccountError,
  } = useCreateInvestmentAccount();
  const {
    mutate: updateInvestmentAccount,
    isPending: isUpdatingInvestmentAccount,
    error: updateInvestmentAccountError,
    reset: resetUpdateInvestmentAccountError,
  } = useUpdateInvestmentAccount();

  const getBasicDefaultValues = useCallback((): BasicInvestmentAccountInput => {
    return {
      subtype: selectedSubtype || InvestmentAccountTypeEnum.SECURITIES,
      accountName: account?.investmentAccount?.accountName || '',
      institutionName: account?.investmentAccount?.institutionName || '',
      currentBalance: account?.investmentAccount?.currentBalance || 0,
    };
  }, [selectedSubtype, account]);

  const basicInvestmentAccountForm = useForm<BasicInvestmentAccountInput>({
    resolver: zodResolver(BasicInvestmentAccountSchema),
    defaultValues: getBasicDefaultValues(),
  });

  const getDetailsDefaultValues = useCallback((): InvestmentAccountInput => {
    return {
      ...getBasicDefaultValues(),
      accountNumber: account?.investmentAccount?.accountNumber || '',
      accountHolderName: account?.investmentAccount?.accountHolderName || '',
      ownershipType: (account?.investmentAccount?.ownershipType as OwnershipTypeEnum) || OwnershipTypeEnum.INDIVIDUAL,
      jointAccountHolderName: account?.investmentAccount?.jointAccountHolderName || '',
      beneficiaries: account?.investmentAccount?.beneficiaries || '',
      yearToDateReturn: account?.investmentAccount?.yearToDateReturn || undefined,
      managementFee: account?.investmentAccount?.managementFee || undefined,
    };
  }, [getBasicDefaultValues, account]);

  const detailsInvestmentAccountForm = useForm<InvestmentAccountInput>({
    resolver: zodResolver(InvestmentAccountSchema),
    defaultValues: getDetailsDefaultValues(),
  });

  useEffect(() => {
    if (step === 4) {
      detailsInvestmentAccountForm.reset({
        ...detailsInvestmentAccountForm.getValues(),
        ...basicInvestmentAccountForm.getValues(),
      });
    }
  }, [step, basicInvestmentAccountForm, detailsInvestmentAccountForm, selectedSubtype]);

  const handleSubmit = (data: InvestmentAccountInput) => {
    if (account) {
      updateInvestmentAccount(
        { investmentAccount: data, accountId: account.id },
        {
          onSuccess: () => {
            onSuccess();
          },
        },
      );
    } else {
      createInvestmentAccount(data, {
        onSuccess: () => {
          onSuccess();
        },
      });
    }
  };

  useResetErrorOnChange(basicInvestmentAccountForm, resetCreateInvestmentAccountError);
  useResetErrorOnChange(detailsInvestmentAccountForm, resetCreateInvestmentAccountError);
  useResetErrorOnChange(basicInvestmentAccountForm, resetUpdateInvestmentAccountError);
  useResetErrorOnChange(detailsInvestmentAccountForm, resetUpdateInvestmentAccountError);
  const isSubmitting = isCreatingInvestmentAccount || isUpdatingInvestmentAccount;
  const error = createInvestmentAccountError?.message || updateInvestmentAccountError?.message;

  const isPlaidAccount = account?.connectionType === AccountConnectionTypeEnum.PLAID;

  if (step === 3) {
    return (
      <BasicInfo
        selectedSubtype={selectedSubtype}
        selectedType={selectedType}
        setStep={setStep}
        form={basicInvestmentAccountForm}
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
        form={detailsInvestmentAccountForm}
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

export default InvestmentAccountForm;
