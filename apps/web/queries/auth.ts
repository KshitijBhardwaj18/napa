import {
  LoginInput,
  RegisterEmailInput,
  RegisterPasswordInput,
  RegisterProfileInput,
  RegisterVerifyInput,
  ResetPasswordEmailInput,
} from '@repo/shared-types/types';
import { AuthService } from '@/services';
import { useMutation } from '@tanstack/react-query';
import { AuthenticationMethodEnum } from '@repo/shared-types/enums';

// Login Queries
export const useLogin = () => {
  return useMutation({
    mutationFn: (data: LoginInput) => AuthService.login(data),
  });
};

export const useVerifyMFA = () => {
  return useMutation({
    mutationFn: (data: { code: string; method: AuthenticationMethodEnum; email: string }) =>
      AuthService.verifyMFA(data),
  });
};

// Reset Password Queries
export const useSendResetPasswordEmail = () => {
  return useMutation({
    mutationFn: (data: ResetPasswordEmailInput) => AuthService.sendResetPasswordEmail(data),
  });
};

export const useResetPasswordByToken = () => {
  return useMutation({
    mutationFn: (data: { token: string; password: string; confirmPassword: string }) =>
      AuthService.resetPasswordByToken(data),
  });
};

// Register Queries
export const useSendOTPForEmail = () => {
  return useMutation({
    mutationFn: (data: RegisterEmailInput) => AuthService.sendOTPForEmail(data),
  });
};

export const useVerifyOtpForEmail = () => {
  return useMutation({
    mutationFn: (data: RegisterVerifyInput & RegisterEmailInput) => AuthService.verifyOtpForEmail(data),
  });
};

export const useCreatePassword = () => {
  return useMutation({
    mutationFn: (data: RegisterPasswordInput & { token: string }) => AuthService.createPassword(data),
  });
};

export const useCreateProfile = () => {
  return useMutation({
    mutationFn: (data: RegisterProfileInput & { token: string }) => AuthService.createProfile(data),
  });
};

export const useSkipMFA = () => {
  return useMutation({
    mutationFn: (data: { token: string }) => AuthService.skipMFA(data),
  });
};

export const useCreateMFA = () => {
  return useMutation({
    mutationFn: (data: { method: AuthenticationMethodEnum } & { token: string }) => AuthService.createMFA(data),
  });
};
