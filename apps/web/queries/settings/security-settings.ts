'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { SettingsService } from '@/services/settings.service';
import { ChangePasswordInput, RegisterPasswordInput } from '@repo/shared-types/types';
import { AuthenticationMethodEnum } from '@repo/shared-types/enums';

export const securitySettingsKeys = {
  all: ['security-settings'] as const,
  status: () => [...securitySettingsKeys.all, 'status'] as const,
};

export const useSecurityStatus = () => {
  return useQuery({
    queryKey: securitySettingsKeys.status(),
    queryFn: () => SettingsService.get2FAStatus(),
  });
};

export const useChangePassword = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: ChangePasswordInput) => SettingsService.changePassword(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: securitySettingsKeys.status() });
    },
  });
};

export const useSendPasswordResetOTP = () => {
  return useMutation({
    mutationFn: () => SettingsService.sendPasswordResetOTP(),
  });
};

export const useVerifyPasswordResetOTP = () => {
  return useMutation({
    mutationFn: (otp: string) => SettingsService.verifyPasswordResetOTP(otp),
  });
};

export const useResetPasswordAfterOTP = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: RegisterPasswordInput & { token: string }) => SettingsService.resetPasswordAfterOTP(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: securitySettingsKeys.status() });
    },
  });
};

export const useToggle2FA = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => SettingsService.toggle2FA(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: securitySettingsKeys.status() });
    },
  });
};

export const useSendActivationOTP = () => {
  return useMutation({
    mutationFn: (method: AuthenticationMethodEnum) => SettingsService.sendActivationOTP(method),
  });
};

export const useVerifyAndActivate2FA = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { otp: string; method: AuthenticationMethodEnum }) => SettingsService.verifyAndActivate2FA(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: securitySettingsKeys.status() });
    },
  });
};
