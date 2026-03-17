'use client';

import React, { useState } from 'react';
import { Shield } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@repo/ui/components/accordion';
import { Switch } from '@repo/ui/components/switch';
import { Label } from '@repo/ui/components/label';
import { AuthenticationMethodEnum } from '@repo/shared-types/enums';
import { useSecurityStatus, useToggle2FA } from '@/queries/settings';
import { TwoFactorMethodOption } from './TwoFactorMethodOption';
import { Activate2FAModal } from './Activate2FAModal';
import { useAuth } from '@/contexts/AuthContext';
import { UserRoleEnum } from '@repo/shared-types/enums';
import { Verify2FAOTPModal } from './Verify2FAOTPModal';

const TwoFactorAuthSection = () => {
  const auth = useAuth();
  const isDelegate = auth.role === UserRoleEnum.DELEGATE;
  const { data: status, isLoading } = useSecurityStatus();
  const { mutate: toggle2FA, isPending: isToggling } = useToggle2FA();

  const [showActivateModal, setShowActivateModal] = useState(false);
  const [showOTPModal, setShowOTPModal] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<AuthenticationMethodEnum | null>(null);

  const handle2FAToggle = (checked: boolean) => {
    if (checked) {
      setSelectedMethod(AuthenticationMethodEnum.EMAIL);
      setShowActivateModal(true);
    } else {
      toggle2FA();
    }
  };

  const handleMethodSelect = (method: AuthenticationMethodEnum, checked: boolean) => {
    if (!checked) {
      toggle2FA();
      return;
    }
    setSelectedMethod(method);
    setShowActivateModal(true);
  };

  return (
    <>
      <Accordion type='single' collapsible defaultValue='two-factor-auth' className='w-full bg-card'>
        <AccordionItem value='two-factor-auth' className='border rounded-lg'>
          <AccordionTrigger className='px-4 hover:no-underline'>
            <div className='flex items-center gap-2 text-primary font-semibold'>
              <Shield className='size-5' />
              <span>Two-Factor Authentication</span>
            </div>
          </AccordionTrigger>
          <AccordionContent className='px-4 space-y-4' id='two-factor-auth'>
            {!isDelegate && (
              <div className='bg-secondary/5 p-4 rounded-lg'>
                <div className='flex items-center justify-between'>
                  <Label htmlFor='2fa-toggle' className='text-base font-semibold'>
                    Two-Factor Authentication
                  </Label>
                  <Switch
                    id='2fa-toggle'
                    checked={status?.twoFactorEnabled ?? false}
                    onCheckedChange={handle2FAToggle}
                    disabled={isLoading || isToggling}
                  />
                </div>
              </div>
            )}

            <div className='bg-muted-foreground/10 p-3 rounded-lg'>
              <p className='text-sm text-foreground font-bold'>
                {isDelegate
                  ? 'Choose where you would like us to send your security code.'
                  : 'Note: Add an extra layer of security to your account by requiring a code from your email or phone in addition to your password.'}
              </p>
            </div>

            <div className='grid grid-cols-2 gap-4'>
              <TwoFactorMethodOption
                method={AuthenticationMethodEnum.EMAIL}
                title='Email Authentication'
                description='A verification code will be sent to your email.'
                isEnabled={status?.twoFactorEnabled ?? false}
                isActive={status?.twoFactorMethod === AuthenticationMethodEnum.EMAIL}
                disabled={isDelegate && status?.twoFactorMethod === AuthenticationMethodEnum.EMAIL}
                onToggle={(checked) => handleMethodSelect(AuthenticationMethodEnum.EMAIL, checked)}
              />

              <TwoFactorMethodOption
                method={AuthenticationMethodEnum.TEXT}
                title='Mobile Text Authentication'
                description='A verification code will be sent to your phone number.'
                isEnabled={status?.twoFactorEnabled ?? false}
                isActive={status?.twoFactorMethod === AuthenticationMethodEnum.TEXT}
                disabled={isDelegate && status?.twoFactorMethod === AuthenticationMethodEnum.TEXT}
                onToggle={(checked) => handleMethodSelect(AuthenticationMethodEnum.TEXT, checked)}
              />
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <Activate2FAModal
        isOpen={showActivateModal}
        onClose={() => {
          setShowActivateModal(false);
          setSelectedMethod(null);
        }}
        onConfirm={() => {
          setShowActivateModal(false);
          setShowOTPModal(true);
        }}
        method={selectedMethod}
      />

      <Verify2FAOTPModal
        isOpen={showOTPModal}
        onClose={() => {
          setShowOTPModal(false);
          setSelectedMethod(null);
        }}
        method={selectedMethod}
        onSuccess={() => {
          setShowOTPModal(false);
          setSelectedMethod(null);
        }}
      />
    </>
  );
};

export default TwoFactorAuthSection;
