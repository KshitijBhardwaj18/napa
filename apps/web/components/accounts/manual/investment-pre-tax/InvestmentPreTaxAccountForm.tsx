import React, { useCallback, useEffect } from 'react';
import {
  AccountConnectionTypeEnum,
  AccountTypeEnum,
  ContributionTypeEnum,
  EmployerMatchRateEnum,
  ExployerContributionRateEnum,
  InvestmentPreTaxAccountTypeEnum,
  OwnershipTypeEnum,
  PenaltyExemptionEligibilityEnum,
  RMDStatusEnum,
  VestingStatusEnum,
} from '@repo/shared-types/enums';
import BasicInfo from './BasicInfo';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { InvestmentPreTaxAccountSchema, BasicInvestmentPreTaxAccountSchema } from '@repo/shared-types/schemas';
import { InvestmentPreTaxAccountInput, BasicInvestmentPreTaxAccountInput, AccountType } from '@repo/shared-types/types';
import Details from './Details';
import { useCreateInvestmentPreTaxAccount, useUpdateInvestmentPreTaxAccount } from '@/queries';
import { useResetErrorOnChange } from '@/hooks/useResetErrorOnChange';
import { convertDateToYYYYMMDD } from '@/utils/date.utils';

interface InvestmentPreTaxAccountFormProps {
  account?: AccountType;
  selectedSubtype: InvestmentPreTaxAccountTypeEnum;
  selectedType: AccountTypeEnum;
  setStep: React.Dispatch<React.SetStateAction<number>>;
  step: number;
  onSuccess: () => void;
}

const InvestmentPreTaxAccountForm = ({
  account,
  selectedSubtype,
  selectedType,
  setStep,
  step,
  onSuccess,
}: InvestmentPreTaxAccountFormProps) => {
  const {
    mutate: createInvestmentPreTaxAccount,
    isPending: isCreatingInvestmentPreTaxAccount,
    error: createInvestmentPreTaxAccountError,
    reset: resetCreateInvestmentPreTaxAccountError,
  } = useCreateInvestmentPreTaxAccount();
  const {
    mutate: updateInvestmentPreTaxAccount,
    isPending: isUpdatingInvestmentPreTaxAccount,
    error: updateInvestmentPreTaxAccountError,
    reset: resetUpdateInvestmentPreTaxAccountError,
  } = useUpdateInvestmentPreTaxAccount();
  const getBasicDefaultValues = useCallback((): BasicInvestmentPreTaxAccountInput => {
    return {
      subtype: selectedSubtype || InvestmentPreTaxAccountTypeEnum.K_401,
      accountName: account?.investmentPreTaxAccount?.accountName || '',
      institutionName: account?.investmentPreTaxAccount?.institutionName || '',
      currentBalance: account?.investmentPreTaxAccount?.currentBalance || 0,
      rmdStatus: (account?.investmentPreTaxAccount?.rmdStatus as RMDStatusEnum) || undefined,
    };
  }, [selectedSubtype, account]);

  const basicInvestmentPreTaxAccountForm = useForm<BasicInvestmentPreTaxAccountInput>({
    resolver: zodResolver(BasicInvestmentPreTaxAccountSchema),
    defaultValues: getBasicDefaultValues(),
  });

  const getDetailsDefaultValues = useCallback((): InvestmentPreTaxAccountInput => {
    return {
      ...getBasicDefaultValues(),
      accountNumber: account?.investmentPreTaxAccount?.accountNumber || '',
      ownershipType:
        (account?.investmentPreTaxAccount?.ownershipType as OwnershipTypeEnum) || OwnershipTypeEnum.INDIVIDUAL,
      beneficiaries: account?.investmentPreTaxAccount?.beneficiaries || '',
      employerOrPlanSponsor: account?.investmentPreTaxAccount?.employerOrPlanSponsor || '',
      vestingStatus: (account?.investmentPreTaxAccount?.vestingStatus as VestingStatusEnum) || undefined,
      lastContributionDate: convertDateToYYYYMMDD(account?.investmentPreTaxAccount?.lastContributionDate),
      contributionType: (account?.investmentPreTaxAccount?.contributionType as ContributionTypeEnum) || undefined,
      annualEmployerMatchRate: account?.investmentPreTaxAccount?.annualEmployerMatchRate || undefined,
      employerMatchRate: (account?.investmentPreTaxAccount?.employerMatchRate as EmployerMatchRateEnum) || undefined,
      annualContributionLimit: account?.investmentPreTaxAccount?.annualContributionLimit || undefined,
      currentYearContributons: account?.investmentPreTaxAccount?.currentYearContributons || undefined,
      expectedRetirementDate: convertDateToYYYYMMDD(account?.investmentPreTaxAccount?.expectedRetirementDate),
      vestingSchedule: account?.investmentPreTaxAccount?.vestingSchedule || undefined,
      penaltyExemptionEligibility:
        (account?.investmentPreTaxAccount?.penaltyExemptionEligibility as PenaltyExemptionEligibilityEnum) || undefined,
      employerContributionRate:
        (account?.investmentPreTaxAccount?.employerContributionRate as ExployerContributionRateEnum) || undefined,
      contributionDeadlines: convertDateToYYYYMMDD(account?.investmentPreTaxAccount?.contributionDeadlines),
    };
  }, [getBasicDefaultValues, account]);

  const detailsInvestmentPreTaxAccountForm = useForm<InvestmentPreTaxAccountInput>({
    resolver: zodResolver(InvestmentPreTaxAccountSchema),
    defaultValues: getDetailsDefaultValues(),
  });

  useEffect(() => {
    if (step === 4) {
      detailsInvestmentPreTaxAccountForm.reset({
        ...detailsInvestmentPreTaxAccountForm.getValues(),
        ...basicInvestmentPreTaxAccountForm.getValues(),
      });
    }
  }, [step, basicInvestmentPreTaxAccountForm, detailsInvestmentPreTaxAccountForm, selectedSubtype]);

  const handleSubmit = (data: InvestmentPreTaxAccountInput) => {
    if (account) {
      updateInvestmentPreTaxAccount(
        { investmentPreTaxAccount: data, accountId: account.id },
        {
          onSuccess: () => {
            onSuccess();
          },
        },
      );
    } else {
      createInvestmentPreTaxAccount(data, {
        onSuccess: () => {
          onSuccess();
        },
      });
    }
  };

  useResetErrorOnChange(basicInvestmentPreTaxAccountForm, resetCreateInvestmentPreTaxAccountError);
  useResetErrorOnChange(detailsInvestmentPreTaxAccountForm, resetCreateInvestmentPreTaxAccountError);
  useResetErrorOnChange(basicInvestmentPreTaxAccountForm, resetUpdateInvestmentPreTaxAccountError);
  useResetErrorOnChange(detailsInvestmentPreTaxAccountForm, resetUpdateInvestmentPreTaxAccountError);
  const isSubmitting = isCreatingInvestmentPreTaxAccount || isUpdatingInvestmentPreTaxAccount;
  const error = createInvestmentPreTaxAccountError?.message || updateInvestmentPreTaxAccountError?.message;

  const isPlaidAccount = account?.connectionType === AccountConnectionTypeEnum.PLAID;

  if (step === 3) {
    return (
      <BasicInfo
        selectedSubtype={selectedSubtype}
        selectedType={selectedType}
        setStep={setStep}
        form={basicInvestmentPreTaxAccountForm}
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
        form={detailsInvestmentPreTaxAccountForm}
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

export default InvestmentPreTaxAccountForm;
