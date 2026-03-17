import React, { useCallback, useEffect } from 'react';
import {
  AccountConnectionTypeEnum,
  AccountTypeEnum,
  LifeInsuranceAccountTypeEnum,
  OwnershipTypeEnum,
} from '@repo/shared-types/enums';
import BasicInfo from './BasicInfo';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LifeInsuranceAccountSchema, BasicLifeInsuranceAccountSchema } from '@repo/shared-types/schemas';
import { LifeInsuranceAccountInput, BasicLifeInsuranceAccountInput, AccountType } from '@repo/shared-types/types';
import Details from './Details';
import { useCreateLifeInsuranceAccount, useUpdateLifeInsuranceAccount } from '@/queries';
import { useResetErrorOnChange } from '@/hooks/useResetErrorOnChange';
import { convertDateToYYYYMMDD } from '@/utils/date.utils';

interface LifeInsuranceAccountFormProps {
  account?: AccountType;
  selectedSubtype: LifeInsuranceAccountTypeEnum;
  selectedType: AccountTypeEnum;
  setStep: React.Dispatch<React.SetStateAction<number>>;
  step: number;
  onSuccess: () => void;
}

const LifeInsuranceAccountForm = ({
  account,
  selectedSubtype,
  selectedType,
  setStep,
  step,
  onSuccess,
}: LifeInsuranceAccountFormProps) => {
  const {
    mutate: createLifeInsuranceAccount,
    isPending: isCreatingLifeInsuranceAccount,
    error: createLifeInsuranceAccountError,
    reset: resetCreateLifeInsuranceAccountError,
  } = useCreateLifeInsuranceAccount();
  const {
    mutate: updateLifeInsuranceAccount,
    isPending: isUpdatingLifeInsuranceAccount,
    error: updateLifeInsuranceAccountError,
    reset: resetUpdateLifeInsuranceAccountError,
  } = useUpdateLifeInsuranceAccount();

  const getBasicDefaultValues = useCallback((): BasicLifeInsuranceAccountInput => {
    return {
      subtype: selectedSubtype || LifeInsuranceAccountTypeEnum.TERM_LIFE,
      accountName: account?.lifeInsuranceAccount?.accountName || '',
      institutionName: account?.lifeInsuranceAccount?.institutionName || '',
      policyNumber: account?.lifeInsuranceAccount?.policyNumber || '',
    };
  }, [selectedSubtype, account]);

  const basicLifeInsuranceAccountForm = useForm<BasicLifeInsuranceAccountInput>({
    resolver: zodResolver(BasicLifeInsuranceAccountSchema),
    defaultValues: getBasicDefaultValues(),
  });

  const getDetailsDefaultValues = useCallback((): LifeInsuranceAccountInput => {
    return {
      ...getBasicDefaultValues(),
      ownershipType:
        (account?.lifeInsuranceAccount?.ownershipType as OwnershipTypeEnum) || OwnershipTypeEnum.INDIVIDUAL,
      beneficiaries: account?.lifeInsuranceAccount?.beneficiaries || '',
      coverageAmount: account?.lifeInsuranceAccount?.coverageAmount || 0,
      cashValue: account?.lifeInsuranceAccount?.cashValue || 0,
      monthlyPremium: account?.lifeInsuranceAccount?.monthlyPremium || 0,
      policyStartDate: convertDateToYYYYMMDD(account?.lifeInsuranceAccount?.policyStartDate) || '',
      policyEndDate: convertDateToYYYYMMDD(account?.lifeInsuranceAccount?.policyEndDate),
      lastPremiumPaymentDate: convertDateToYYYYMMDD(account?.lifeInsuranceAccount?.lastPremiumPaymentDate),
    };
  }, [getBasicDefaultValues, account]);

  const detailsLifeInsuranceAccountForm = useForm<LifeInsuranceAccountInput>({
    resolver: zodResolver(LifeInsuranceAccountSchema),
    defaultValues: getDetailsDefaultValues(),
  });

  useEffect(() => {
    if (step === 4) {
      detailsLifeInsuranceAccountForm.reset({
        ...detailsLifeInsuranceAccountForm.getValues(),
        ...basicLifeInsuranceAccountForm.getValues(),
      });
    }
  }, [step, basicLifeInsuranceAccountForm, detailsLifeInsuranceAccountForm, selectedSubtype]);

  const handleSubmit = (data: LifeInsuranceAccountInput) => {
    if (account) {
      updateLifeInsuranceAccount(
        { lifeInsuranceAccount: data, accountId: account.id },
        {
          onSuccess: () => {
            onSuccess();
          },
        },
      );
    } else {
      createLifeInsuranceAccount(data, {
        onSuccess: () => {
          onSuccess();
        },
      });
    }
  };

  useResetErrorOnChange(basicLifeInsuranceAccountForm, resetCreateLifeInsuranceAccountError);
  useResetErrorOnChange(detailsLifeInsuranceAccountForm, resetCreateLifeInsuranceAccountError);
  useResetErrorOnChange(basicLifeInsuranceAccountForm, resetUpdateLifeInsuranceAccountError);
  useResetErrorOnChange(detailsLifeInsuranceAccountForm, resetUpdateLifeInsuranceAccountError);
  const isSubmitting = isCreatingLifeInsuranceAccount || isUpdatingLifeInsuranceAccount;
  const error = createLifeInsuranceAccountError?.message || updateLifeInsuranceAccountError?.message;

  const isPlaidAccount = account?.connectionType === AccountConnectionTypeEnum.PLAID;

  if (step === 3) {
    return (
      <BasicInfo
        selectedSubtype={selectedSubtype}
        selectedType={selectedType}
        setStep={setStep}
        form={basicLifeInsuranceAccountForm}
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
        form={detailsLifeInsuranceAccountForm}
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

export default LifeInsuranceAccountForm;
