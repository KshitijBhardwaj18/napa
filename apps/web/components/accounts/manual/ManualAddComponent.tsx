'use client';
import {
  AccountTypeEnum,
  BankAccountTypeEnum,
  InvestmentAccountTypeEnum,
  InvestmentPreTaxAccountTypeEnum,
  LiabilityAccountTypeEnum,
  LifeInsuranceAccountTypeEnum,
  RealEstateAccountTypeEnum,
} from '@repo/shared-types/enums';
import { Progress } from '@repo/ui/components/progress';
import React, { useEffect, useState } from 'react';
import TypeSelection from './TypeSelection';
import SubTypeSelection from './SubTypeSelection';
import AccountInfoForm from './AccountInfoForm';
import { AccountType } from '@repo/shared-types/types';

const mapTypeToStep: Record<AccountTypeEnum, number> = {
  [AccountTypeEnum.BANK]: 4,
  [AccountTypeEnum.INVESTMENT]: 4,
  [AccountTypeEnum.LIABILITY]: 4,
  [AccountTypeEnum.INSURANCE]: 4,
  [AccountTypeEnum.REAL_ESTATE]: 3,
  [AccountTypeEnum.OTHER]: 4,
  [AccountTypeEnum.INVESTMENT_PRETAX]: 4,
};

export type AccountSubtypeEnum =
  | BankAccountTypeEnum
  | InvestmentAccountTypeEnum
  | InvestmentPreTaxAccountTypeEnum
  | LiabilityAccountTypeEnum
  | LifeInsuranceAccountTypeEnum
  | RealEstateAccountTypeEnum;

interface ManualAddComponentProps {
  account?: AccountType;
}

const ManualAddComponent = ({ account }: ManualAddComponentProps) => {
  const currentStep = account ? 3 : 1;
  const [step, setStep] = useState<number>(currentStep);
  const [selectedType, setSelectedType] = useState<AccountTypeEnum | undefined>(account?.type as AccountTypeEnum);
  const [selectedSubtype, setSelectedSubtype] = useState<AccountSubtypeEnum | undefined>(
    account?.subtype as AccountSubtypeEnum,
  );

  const TOTAL_STEPS = mapTypeToStep[selectedType || AccountTypeEnum.BANK];

  const progress = (step / TOTAL_STEPS) * 100;

  useEffect(() => {
    if (account) {
      setStep(3);
      setSelectedType(account.type as AccountTypeEnum);
      setSelectedSubtype(account.subtype as AccountSubtypeEnum);
    }
  }, [account]);

  return (
    <div className='w-full max-w-3xl space-y-6 py-10'>
      <div className='space-y-2'>
        <Progress value={progress} />
        <p className='text-muted-foreground text-center font-medium'>
          Step {step} of {TOTAL_STEPS || 'N'}
        </p>
      </div>
      {step === 1 && (
        <TypeSelection
          selectedType={selectedType}
          onTypeSelect={setSelectedType}
          onContinue={() => selectedType && setStep(2)}
        />
      )}
      {step === 2 && selectedType && (
        <SubTypeSelection
          selectedType={selectedType}
          selectedSubtype={selectedSubtype}
          onSubtypeSelect={setSelectedSubtype}
          onBack={() => setStep(1)}
          onContinue={() => selectedSubtype && setStep(3)}
        />
      )}
      {(step === 3 || step === 4) && selectedType && selectedSubtype && (
        <AccountInfoForm
          account={account}
          selectedType={selectedType}
          selectedSubtype={selectedSubtype}
          step={step}
          setStep={setStep}
        />
      )}
    </div>
  );
};

export default ManualAddComponent;
