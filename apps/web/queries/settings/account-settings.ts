import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { SettingsService } from '@/services';
import {
  ValidatePasswordInput,
  VerifyUserDeletionOTPInput,
  UserProfileUpdateInput,
  NotificationPreferencesType,
} from '@repo/shared-types/types';

export const settingsKeys = {
  all: ['settings'] as const,
  profile: () => [...settingsKeys.all, 'profile'] as const,
  delegateProfile: () => [...settingsKeys.all, 'delegate-profile'] as const,
  changeHistory: () => [...settingsKeys.all, 'change-history'] as const,
  notificationPreferences: () => [...settingsKeys.all, 'notification-preferences'] as const,
};

export const useGetUserProfile = (isDelegate: boolean = false) => {
  return useQuery({
    queryKey: settingsKeys.profile(),
    queryFn: () => SettingsService.getProfile(),
    enabled: !isDelegate,
  });
};

export const useGetDelegateProfile = (isDelegate: boolean = false) => {
  return useQuery({
    queryKey: settingsKeys.delegateProfile(),
    queryFn: () => SettingsService.getDelegateProfile(),
    enabled: isDelegate,
  });
};

export const useUpdateUserProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Partial<UserProfileUpdateInput>) => {
      return SettingsService.updateProfile(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: settingsKeys.profile() });
      queryClient.invalidateQueries({ queryKey: settingsKeys.changeHistory() });
    },
  });
};

export const useGetProfileChangeHistory = () => {
  return useQuery({
    queryKey: settingsKeys.changeHistory(),
    queryFn: () => SettingsService.getChangeHistory(),
  });
};

export const useGetNotificationPreferences = () => {
  return useQuery({
    queryKey: settingsKeys.notificationPreferences(),
    queryFn: () => SettingsService.getNotificationPreferences(),
  });
};

export const useUpdateNotificationPreferences = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: Partial<NotificationPreferencesType>) => SettingsService.updateNotificationPreferences(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: settingsKeys.notificationPreferences() });
    },
  });
};

export const useVerifyPasswordForDeletion = () => {
  return useMutation({
    mutationFn: (data: ValidatePasswordInput) => SettingsService.verifyPasswordForDeletion(data),
  });
};

export const useVerifyAccountDeletionOTP = () => {
  return useMutation({
    mutationFn: (data: VerifyUserDeletionOTPInput) => SettingsService.verifyAccountDeletionOTP(data),
  });
};

export const useVerifyPasswordForPhoneChange = () => {
  return useMutation({
    mutationFn: (password: string) => SettingsService.verifyPasswordForPhoneChange(password),
  });
};

export const useValidatePhoneForChange = () => {
  return useMutation({
    mutationFn: (newPhoneNumber: string) => SettingsService.validatePhoneForChange(newPhoneNumber),
  });
};

export const useVerifyPhoneChange = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { otp: string; newPhoneNumber: string }) => {
      return SettingsService.verifyPhoneChange(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: settingsKeys.profile() });
      queryClient.invalidateQueries({ queryKey: settingsKeys.delegateProfile() });
      queryClient.invalidateQueries({ queryKey: settingsKeys.changeHistory() });
    },
  });
};
