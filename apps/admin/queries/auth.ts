import { AuthService } from '@/services';
import { useMutation } from '@tanstack/react-query';

export const useSendOtp = () => {
  return useMutation({
    mutationFn: (email: string) => AuthService.sendOtp(email),
  });
};

export const useVerifyOtp = () => {
  return useMutation({
    mutationFn: (data: { email: string; otp: string }) => AuthService.verifyOtp(data),
  });
};
