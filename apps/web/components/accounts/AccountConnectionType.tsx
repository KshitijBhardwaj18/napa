import React from 'react';
import { AccountConnectionTypeEnum } from '@repo/shared-types/enums';
import { Logo } from '../icons';
import PlaidIcon from '../icons/plaid';

interface AccountConnectionTypeProps {
  connectionType: AccountConnectionTypeEnum;
}

const AccountConnectionType = ({ connectionType }: AccountConnectionTypeProps) => {
  return <div>{connectionType === AccountConnectionTypeEnum.PLAID ? <Plaid /> : <Manual />}</div>;
};

const Plaid = () => {
  return (
    <div className='bg-gray-200 rounded-sm h-8 w-8 flex items-center justify-center'>
      <PlaidIcon className='size-4.5' />
    </div>
  );
};

const Manual = () => {
  return (
    <div className='bg-secondary/30 rounded-sm h-8 w-8 flex items-center justify-center'>
      <Logo className='size-5.5' />
    </div>
  );
};

export default AccountConnectionType;
