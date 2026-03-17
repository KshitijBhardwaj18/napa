import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { DelegateInvitationSchema } from '@repo/shared-types/schemas';
import { DelegateInvitationInput } from '@repo/shared-types/types';
import { DelegatePermissionLevelEnum } from '@repo/shared-types/enums';
import { Dialog, DialogContent } from '@repo/ui/components/dialog';
import { Progress } from '@repo/ui/components/progress';
import Info from './Info';
import AccessLevel from './AccessLevel';
import PermissionsGrid from './PermissionsGrid';
import FinalConfirmation from './FinalConfirmation';
import { useCheckDuplicate, useCreateDelegate, useUpdateDelegate } from '@/queries/delegate';
import { CreateDelegateInput } from '@/services';
import { DelegateType } from '@repo/shared-types/types';
import { useResetErrorOnChange } from '@/hooks/useResetErrorOnChange';

interface DelegateInvitationProps {
  isOpen: boolean;
  onClose: () => void;
  setIsSuccess: (isSuccess: boolean) => void;
  delegate?: DelegateType | null;
}

const TOTAL_STEPS = 3;

const DelegateInvitation = ({ isOpen, onClose, setIsSuccess, delegate }: DelegateInvitationProps) => {
  const [step, setStep] = useState(1);
  const [permissionLevel, setPermissionLevel] = useState<DelegatePermissionLevelEnum | null>(null);
  const [showFinalConfirmation, setShowFinalConfirmation] = useState(false);

  const {
    mutate: createDelegate,
    isPending: isCreatingDelegate,
    error: createDelegateError,
    reset: resetCreateDelegateError,
  } = useCreateDelegate();
  const {
    mutate: updateDelegate,
    isPending: isUpdatingDelegate,
    error: updateDelegateError,
    reset: resetUpdateDelegateError,
  } = useUpdateDelegate();
  const {
    mutate: checkDuplicate,
    isPending: isCheckDuplicatePending,
    error: checkDuplicateError,
    reset: resetCheckDuplicateError,
  } = useCheckDuplicate();

  const getFormValues = (delegate?: DelegateType | null): DelegateInvitationInput => {
    return {
      firstName: delegate?.user?.firstName || '',
      lastName: delegate?.user?.lastName || '',
      email: delegate?.user?.email || '',
      confirmEmail: delegate?.user?.email || '',
      phoneNumber: delegate?.user?.phoneNumber || '',
      relationship: delegate?.relationship || '',
    };
  };

  const invitationForm = useForm<DelegateInvitationInput>({
    resolver: zodResolver(DelegateInvitationSchema),
    defaultValues: getFormValues(delegate),
    mode: 'onTouched',
  });

  const handleClose = () => {
    invitationForm.reset();
    setPermissionLevel(null);
    setStep(1);
    onClose();
  };

  const handleFinalSubmit = () => {
    if (!permissionLevel) return;
    const data: CreateDelegateInput = {
      ...invitationForm.getValues(),
      permissionLevel,
    };
    if (delegate) {
      updateDelegate(
        { delegateId: delegate.id, delegate: data },
        {
          onSuccess: () => {
            handleClose();
            setIsSuccess(true);
            setShowFinalConfirmation(false);
          },
        },
      );
    } else {
      createDelegate(data, {
        onSuccess: () => {
          handleClose();
          setIsSuccess(true);
          setShowFinalConfirmation(false);
        },
      });
    }
  };

  useEffect(() => {
    if (isOpen) {
      invitationForm.reset(getFormValues(delegate));
      setPermissionLevel(delegate?.permissionLevel as DelegatePermissionLevelEnum);
    } else {
      resetCheckDuplicateError();
      resetCreateDelegateError();
      resetUpdateDelegateError();
    }
  }, [delegate, invitationForm, isOpen]);

  const progressValue = (step / TOTAL_STEPS) * 100;

  const handleCheckDuplicate = () => {
    checkDuplicate(
      {
        email: invitationForm.getValues().email,
        phoneNumber: invitationForm.getValues().phoneNumber,
        delegateId: delegate?.id,
      },
      {
        onSuccess: () => {
          setStep(2);
        },
      },
    );
  };

  useResetErrorOnChange(invitationForm, resetCreateDelegateError);
  useResetErrorOnChange(invitationForm, resetUpdateDelegateError);
  useResetErrorOnChange(invitationForm, resetCheckDuplicateError);

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent onInteractOutside={(e) => e.preventDefault()} className='max-w-3xl'>
        <div className='flex flex-col items-center gap-1 mt-2'>
          <Progress value={progressValue} className='h-1.5 w-full' />
          <span className='text-muted-foreground mt-1'>
            Step {step} of {TOTAL_STEPS}
          </span>
        </div>

        {step === 1 && (
          <Info
            form={invitationForm}
            onSubmit={handleCheckDuplicate}
            onClose={handleClose}
            isSubmitting={isCheckDuplicatePending}
            error={checkDuplicateError?.message}
          />
        )}

        {step === 2 && (
          <AccessLevel
            permissionLevel={permissionLevel}
            onPermissionLevelChange={setPermissionLevel}
            onBack={() => setStep(1)}
            onContinue={() => setStep(3)}
          />
        )}
        {step === 3 && !showFinalConfirmation && permissionLevel && (
          <PermissionsGrid
            onBack={() => setStep(2)}
            onConfirm={() => setShowFinalConfirmation(true)}
            permissionLevel={permissionLevel}
          />
        )}
        {showFinalConfirmation && permissionLevel && (
          <FinalConfirmation
            onBack={() => setShowFinalConfirmation(false)}
            onConfirm={handleFinalSubmit}
            invitationData={invitationForm.getValues()}
            permissionLevel={permissionLevel}
            isPending={isCreatingDelegate || isUpdatingDelegate}
            isEdit={!!delegate}
            error={createDelegateError?.message || updateDelegateError?.message}
          />
        )}
      </DialogContent>
    </Dialog>
  );
};

export default DelegateInvitation;
