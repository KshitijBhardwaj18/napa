import {
  AccountTypeEnum,
  BankAccountTypeEnum,
  InvestmentAccountTypeEnum,
  InvestmentPreTaxAccountTypeEnum,
  LiabilityAccountTypeEnum,
  LifeInsuranceAccountTypeEnum,
  RealEstateAccountTypeEnum,
} from '@repo/shared-types/enums';
import React, { useState } from 'react';
import { AccountSubtypeEnum } from './ManualAddComponent';
import BankAccountForm from './bank/BankAccountForm';
import SuccessDialog from './SuccessDialog';
import InvestmentAccountForm from './investment/InvestmentAccountForm';
import LiabilityAccountForm from './liability/LiabilityAccountForm';
import LifeInsuranceAccountForm from './life-insurance/LifeInsuranceAccountForm';
import RealEstateAccountForm from './real-estate/RealEstateAccountForm';
import InvestmentPreTaxAccountForm from './investment-pre-tax/InvestmentPreTaxAccountForm';
import { AccountType } from '@repo/shared-types/types';
import AlertMessage from '@/components/general/AlertMessage';

interface AccountInfoFormProps {
  account?: AccountType;
  selectedType: AccountTypeEnum;
  selectedSubtype: AccountSubtypeEnum;
  step: number;
  setStep: React.Dispatch<React.SetStateAction<number>>;
}

export const renderPlaidWarning = (isPlaidAccount: boolean) => {
  if (isPlaidAccount) {
    return (
      <AlertMessage
        message='The grayed out fields are not editable because this account is securely connected through Plaid. These details are managed automatically to keep your information accurate.'
        variant='default'
      />
    );
  }
  return null;
};

const AccountInfoForm = ({ account, selectedType, selectedSubtype, step, setStep }: AccountInfoFormProps) => {
  const [isSuccessDialogOpen, setIsSuccessDialogOpen] = useState(false);
  let itemToRender: React.ReactNode | null = null;
  if (selectedType === AccountTypeEnum.BANK) {
    itemToRender = (
      <BankAccountForm
        account={account}
        selectedSubtype={selectedSubtype as BankAccountTypeEnum}
        selectedType={selectedType}
        setStep={setStep}
        step={step}
        onSuccess={() => setIsSuccessDialogOpen(true)}
      />
    );
  }

  if (selectedType === AccountTypeEnum.INVESTMENT) {
    itemToRender = (
      <InvestmentAccountForm
        account={account}
        selectedSubtype={selectedSubtype as InvestmentAccountTypeEnum}
        selectedType={selectedType}
        setStep={setStep}
        step={step}
        onSuccess={() => setIsSuccessDialogOpen(true)}
      />
    );
  }

  if (selectedType === AccountTypeEnum.LIABILITY) {
    itemToRender = (
      <LiabilityAccountForm
        account={account}
        selectedSubtype={selectedSubtype as LiabilityAccountTypeEnum}
        selectedType={selectedType}
        setStep={setStep}
        step={step}
        onSuccess={() => setIsSuccessDialogOpen(true)}
      />
    );
  }

  if (selectedType === AccountTypeEnum.INSURANCE) {
    itemToRender = (
      <LifeInsuranceAccountForm
        account={account}
        selectedSubtype={selectedSubtype as LifeInsuranceAccountTypeEnum}
        selectedType={selectedType}
        setStep={setStep}
        step={step}
        onSuccess={() => setIsSuccessDialogOpen(true)}
      />
    );
  }

  if (selectedType === AccountTypeEnum.REAL_ESTATE) {
    itemToRender = (
      <RealEstateAccountForm
        account={account}
        selectedSubtype={selectedSubtype as RealEstateAccountTypeEnum}
        selectedType={selectedType}
        setStep={setStep}
        step={step}
        onSuccess={() => setIsSuccessDialogOpen(true)}
      />
    );
  }

  if (selectedType === AccountTypeEnum.INVESTMENT_PRETAX) {
    itemToRender = (
      <InvestmentPreTaxAccountForm
        account={account}
        selectedSubtype={selectedSubtype as InvestmentPreTaxAccountTypeEnum}
        selectedType={selectedType}
        setStep={setStep}
        step={step}
        onSuccess={() => setIsSuccessDialogOpen(true)}
      />
    );
  }

  return (
    <>
      {itemToRender}
      <SuccessDialog isEdit={!!account} isOpen={isSuccessDialogOpen} onClose={() => setIsSuccessDialogOpen(false)} />
    </>
  );
};

export default AccountInfoForm;
