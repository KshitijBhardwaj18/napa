import ManualAddComponent from '@/components/accounts/manual/ManualAddComponent';
import { AccountsService } from '@/services';
import { AccountType } from '@repo/shared-types/types';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import React from 'react';

export const metadata: Metadata = {
  title: 'Edit Account Details',
  description: 'Edit the details of an account',
};

const EditAccountPage = async ({ params }: { params: Promise<{ id: string }> }) => {
  const id = (await params).id;
  let account: AccountType | null = null;
  try {
    account = await AccountsService.getAccount(id);
  } catch (error) {
    return notFound();
  }
  return (
    <div className='flex flex-1 justify-center'>
      <ManualAddComponent account={account} />
    </div>
  );
};

export default EditAccountPage;
