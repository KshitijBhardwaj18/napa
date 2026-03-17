import React, { useState } from 'react';
import { Card, CardHeader, CardContent } from '@repo/ui/components/card';
import { UserCircle2, User2, Pencil, AlertTriangle } from 'lucide-react';
import { Button } from '@repo/ui/components/button';
import { X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { UserProfileUpdateInput, UserType } from '@repo/shared-types/types';
import { UserRoleEnum, DelegatePermissionLevelEnum } from '@repo/shared-types/enums';
import LoadingButton from '@/components/general/LoadingButton';
import { zodResolver } from '@hookform/resolvers/zod';
import { UserProfileUpdateSchema } from '@repo/shared-types/schemas';
import { useGetUserProfile, useGetDelegateProfile } from '@/queries/settings';
import { useUpdateUserProfile } from '@/queries/settings';
import { useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { ChangePhoneModal } from './ChangePhoneModal';
import { AccountUserInfoSection } from './AccountUserInfoSection';
import { PowerOfAttorneySection } from './PowerOfAttorneySection';
import { FinancialAdvisorSection } from './FinancialAdvisorSection';
import { DelegateInfoSection } from './DelegateInfoSection';
import { DataLoader } from '@/components/general/DataLoader';
import { toast } from 'sonner';
import EmptyMessage from '@/components/general/EmptyMessage';
import { enumToText } from '@/utils/string.utils';

const UserProfile = () => {
  const auth = useAuth();
  const isDelegate = auth.role === UserRoleEnum.DELEGATE;

  const { data: primaryUserData, isLoading: isPrimaryLoading } = useGetUserProfile(isDelegate);
  const { data: delegateProfileData, isLoading: isDelegateLoading } = useGetDelegateProfile(isDelegate);

  const isLoading = isDelegate ? isDelegateLoading : isPrimaryLoading;
  const userData: UserType | undefined = isDelegate ? (delegateProfileData?.inviter ?? undefined) : primaryUserData;

  const { mutate: updateProfile, isPending: isUpdating } = useUpdateUserProfile();
  const [isEditing, setIsEditing] = useState(false);
  const [isChangePhoneModalOpen, setIsChangePhoneModalOpen] = useState(false);

  const showFinancialAndPOA =
    !isDelegate ||
    auth.delegate?.permissionLevel === DelegatePermissionLevelEnum.EDIT_ACCESS ||
    auth.delegate?.permissionLevel === DelegatePermissionLevelEnum.FULL_VIEW;

  const buildDefaultValues = (userData?: UserType): UserProfileUpdateInput => ({
    firstName: userData?.firstName || undefined,
    lastName: userData?.lastName || undefined,
    email: userData?.email || undefined,
    phoneNumber: userData?.phoneNumber || undefined,
    dateOfBirth: userData?.userProfile?.dateOfBirth
      ? new Date(userData.userProfile.dateOfBirth).toISOString().slice(0, 10)
      : undefined,
    street: userData?.userProfile?.street || undefined,
    city: userData?.userProfile?.city || undefined,
    state: userData?.userProfile?.state || undefined,
    zipCode: userData?.userProfile?.zipCode || undefined,
    financialAdvisorName: userData?.userProfile?.financialAdvisorName || undefined,
    financialAdvisorPhone: userData?.userProfile?.financialAdvisorPhone || undefined,
    financialAdvisorEmail: userData?.userProfile?.financialAdvisorEmail || undefined,
    powerOfAttorneyName: userData?.userProfile?.powerOfAttorneyName || undefined,
    powerOfAttorneyPhone: userData?.userProfile?.powerOfAttorneyPhone || undefined,
    powerOfAttorneyEmail: userData?.userProfile?.powerOfAttorneyEmail || undefined,
  });

  const form = useForm<UserProfileUpdateInput>({
    resolver: zodResolver(UserProfileUpdateSchema),
    defaultValues: buildDefaultValues(userData),
  });

  const { isDirty } = form.formState;

  useEffect(() => {
    if (userData) {
      form.reset(buildDefaultValues(userData));
    }
  }, [userData, form]);

  const handleCancel = () => {
    if (userData) {
      form.reset(buildDefaultValues(userData));
    }
    setIsEditing(false);
  };

  const onSubmit = (data: UserProfileUpdateInput) => {
    const { email, ...rest } = data;

    updateProfile(
      { ...rest },
      {
        onSuccess: () => {
          setIsEditing(false);
        },
        onError: () => {
          toast.error('Failed to update profile');
        },
      },
    );
  };

  if (isLoading) {
    return <DataLoader message='Loading profile...' />;
  }

  if (!userData) {
    return (
      <EmptyMessage
        message='Failed to load profile.'
        icon={<AlertTriangle className='size-10 text-muted-foreground' />}
      />
    );
  }

  const displayName = isDelegate
    ? `${delegateProfileData?.user?.firstName} ${delegateProfileData?.user?.lastName}`
    : `${primaryUserData?.firstName} ${primaryUserData?.lastName}`;

  return (
    <>
      <Card className='bg-secondary/5 p-4 shadow-xs'>
        <div className='flex items-center gap-2 text-primary'>
          <UserCircle2 className='size-6' />
          <span className='text-base font-semibold'>User Profile</span>
        </div>
        <CardHeader className='flex flex-row items-center justify-between p-0'>
          <div className='flex items-center gap-3 text-primary'>
            <div className='bg-primary/10 flex size-16 items-center justify-center rounded-full'>
              <User2 className='size-8' />
            </div>
            <div className='flex flex-col'>
              <span className='text-lg font-semibold'>{displayName}</span>
              {isDelegate && auth.delegate && (
                <span className='text-green-600 text-xs'>
                  Delegate Access - {enumToText(auth.delegate.permissionLevel)}
                </span>
              )}
            </div>
          </div>
          <div className='flex items-center gap-2'>
            {!isEditing && (
              <Button variant='outline' size='default' onClick={() => setIsChangePhoneModalOpen(true)}>
                Change Phone
              </Button>
            )}
            {!isDelegate && (
              <>
                {isEditing ? (
                  <>
                    <Button variant='outline' size='default' onClick={handleCancel} disabled={isUpdating}>
                      <X className='size-4' />
                      Cancel
                    </Button>
                    <LoadingButton
                      size='default'
                      onClick={form.handleSubmit(onSubmit)}
                      isLoading={isUpdating}
                      disabled={!isDirty}
                    >
                      Save Changes
                    </LoadingButton>
                  </>
                ) : (
                  <Button size='default' onClick={() => setIsEditing(true)}>
                    <Pencil className='size-4' />
                    Edit Profile
                  </Button>
                )}
              </>
            )}
          </div>
        </CardHeader>
        <CardContent className='space-y-4 p-0'>
          {isDelegate && <DelegateInfoSection />}
          <AccountUserInfoSection isEditing={isEditing} form={form} userData={userData} />
          {showFinancialAndPOA && (
            <>
              <FinancialAdvisorSection isEditing={isEditing} form={form} userData={userData} />
              <PowerOfAttorneySection isEditing={isEditing} form={form} userData={userData} />
            </>
          )}
        </CardContent>
      </Card>
      <ChangePhoneModal isOpen={isChangePhoneModalOpen} onClose={() => setIsChangePhoneModalOpen(false)} />
    </>
  );
};

export default UserProfile;
