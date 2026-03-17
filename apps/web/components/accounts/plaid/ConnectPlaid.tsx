'use client';

import { Landmark, Link as LinkIcon, FolderDown, ShieldCheck, ArrowLeft } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@repo/ui/components/card';
import { Button } from '@repo/ui/components/button';
import { useEffect, useState } from 'react';
import LoadingButton from '@/components/general/LoadingButton';
import { useRedirect } from '@/hooks/useRedirect';
import { PlaidLinkOnSuccessMetadata, usePlaidLink } from 'react-plaid-link';
import { AccountType } from '@repo/shared-types/types';
import LinkedAccountsDialog from '@/components/accounts/plaid/LinkedAccountsDialog';
import { useCreatePlaidLinkToken, useExchangePlaidPublicToken } from '@/queries/accounts/accounts';
import AlertMessage from '@/components/general/AlertMessage';
import ProductsSelectionDialog from './ProductsSelectionDialog';

const steps = [
  {
    icon: ShieldCheck,
    text: "You'll be redirected to your Financial Institution's secure login page",
  },
  {
    icon: Landmark,
    text: 'Enter your login and password safely',
  },
  {
    icon: LinkIcon,
    text: "Choose which accounts you'd like to link",
  },
  {
    icon: FolderDown,
    text: 'Sentinel can only view your accounts, never move or transfer any money',
  },
];

export const products = [
  {
    label: 'Bank Accounts/Investments',
    value: '',
    id: 'bank-investments',
  },
  {
    label: 'Liabilities (e.g., credit cards, loans)',
    value: 'liabilities',
    id: 'liabilities',
  },
];

export default function ConnectPlaid() {
  const [linkToken, setLinkToken] = useState<string | undefined>(undefined);
  const [selectedProducts, setSelectedProducts] = useState<{ label: string; value: string }[]>([]);
  const [showProductsSelection, setShowProductsSelection] = useState(false);
  const [showPlaidSuccess, setShowPlaidSuccess] = useState(false);
  const [connectionResult, setConnectionResult] = useState<{
    newAccounts: AccountType[];
    duplicateAccounts: AccountType[];
  } | null>(null);
  const { goBack } = useRedirect();
  const [customError, setCustomError] = useState<string | undefined>(undefined);

  const {
    mutate: createPlaidLinkToken,
    isPending: isCreatingPlaidLinkToken,
    error: createPlaidLinkTokenError,
  } = useCreatePlaidLinkToken();
  const {
    mutate: exchangePlaidPublicToken,
    isPending: isExchangingPlaidPublicToken,
    error: exchangePlaidPublicTokenError,
  } = useExchangePlaidPublicToken();

  const fetchLinkToken = () => {
    const data = selectedProducts.map((p) => p.value).filter((v) => !!v);
    createPlaidLinkToken(data, {
      onSuccess: (data) => {
        setLinkToken(data);
      },
    });
  };

  const handleSuccess = async (publicToken: string, metadata: PlaidLinkOnSuccessMetadata) => {
    exchangePlaidPublicToken(publicToken, {
      onSuccess: (data) => {
        const newAccounts = data.newAccounts.length;
        sessionStorage.setItem('plaid-success', 'true');
        sessionStorage.setItem('plaid-created', newAccounts.toString());
        setShowPlaidSuccess(true);
        setConnectionResult({ newAccounts: data.newAccounts, duplicateAccounts: data.duplicateAccounts });
      },
    });
  };

  const { open } = usePlaidLink({
    token: linkToken ?? null,
    onSuccess: handleSuccess,
    onExit: (err, metadata) => {
      if (err) {
        setCustomError(err.display_message || err.error_message || 'Failed to connect account');
      } else if (metadata) {
        const exitMetadata = metadata as { exit_status?: string };
        if (exitMetadata.exit_status === 'USER_CLOSED' || !exitMetadata.exit_status) {
          setCustomError('Bank connection cancelled');
        } else {
          setCustomError('Bank connection cancelled');
        }
      } else {
        setCustomError('Bank connection cancelled');
      }
    },
  });

  useEffect(() => {
    if (linkToken) {
      open();
    }
  }, [linkToken, open]);

  return (
    <>
      <Card className='w-full max-w-4xl mx-auto'>
        <CardHeader>
          <div className='flex items-center gap-2'>
            <Button variant='outline' size='icon' onClick={() => goBack()}>
              <ArrowLeft className='size-5' />
            </Button>
            <CardTitle>Connect Securely with Plaid</CardTitle>
          </div>
          <CardDescription className='text-base'>
            We use Plaid to securely connect to your financial institution. Your login and password are never stored in
            our application, and all data is encrypted
          </CardDescription>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='rounded-lg p-10 bg-secondary/10 w-full space-y-4'>
            <h2 className='text-xl font-semibold text-foreground'>What happens next:</h2>

            <div className='space-y-6'>
              {steps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <div key={index} className='flex items-center gap-4'>
                    <div className='flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary'>
                      <Icon className='h-6 w-6 text-white' />
                    </div>
                    <p className='text-lg leading-relaxed text-primary font-medium'>{step.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
          {createPlaidLinkTokenError && (
            <AlertMessage message={createPlaidLinkTokenError.message} variant='destructive' />
          )}
          {exchangePlaidPublicTokenError && (
            <AlertMessage message={exchangePlaidPublicTokenError.message} variant='destructive' />
          )}
          {customError && <AlertMessage message={customError} variant='destructive' />}
        </CardContent>
        <CardFooter>
          <div className='flex flex-col gap-2 w-full'>
            <LoadingButton
              isLoading={isCreatingPlaidLinkToken || isExchangingPlaidPublicToken}
              onClick={() => setShowProductsSelection(true)}
              size='lg'
            >
              {isCreatingPlaidLinkToken || isExchangingPlaidPublicToken
                ? 'Connecting accounts...'
                : 'Continue to Plaid'}
            </LoadingButton>
            <Button variant='outline' onClick={() => goBack()} size='lg'>
              Cancel
            </Button>
          </div>
        </CardFooter>
      </Card>
      <ProductsSelectionDialog
        isOpen={showProductsSelection}
        onClose={() => setShowProductsSelection(false)}
        selectedProducts={selectedProducts}
        setSelectedProducts={setSelectedProducts}
        onDone={fetchLinkToken}
      />
      <LinkedAccountsDialog
        isOpen={showPlaidSuccess}
        onClose={() => setShowPlaidSuccess(false)}
        newAccounts={connectionResult?.newAccounts || []}
        duplicateAccounts={connectionResult?.duplicateAccounts || []}
      />
    </>
  );
}
