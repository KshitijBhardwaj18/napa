import { useAuth } from '@/contexts/AuthContext';
import { UserRoleEnum } from '@repo/shared-types/enums';
import { useRouter } from 'next/navigation';
import { useCallback } from 'react';

export const useRedirect = () => {
  const router = useRouter();
  const { role, delegate } = useAuth();

  const isPrimaryUser = role === UserRoleEnum.PRIMARY;

  const refresh = useCallback(() => {
    router.refresh();
  }, [router]);

  const redirectToLogin = useCallback(() => {
    router.push('/login');
  }, [router]);

  const redirectTo = useCallback(
    (path: string) => {
      router.push(path);
    },
    [router],
  );

  const goBack = useCallback(() => {
    router.back();
  }, [router]);

  const redirectToAddAccount = useCallback(
    (type?: 'plaid' | 'manual') => {
      if (type) {
        router.push(`/add-account/${type}`);
      } else {
        router.push('/add-account');
      }
    },
    [router],
  );

  const redirectToEditAccount = useCallback(
    (accountId: string) => {
      router.push(`/edit-account/${accountId}`);
    },
    [router],
  );

  const redirectToAccounts = useCallback(() => {
    if (isPrimaryUser) {
      router.push('/accounts');
    } else {
      router.push(`/delegate/${delegate?.inviterId}/accounts`);
    }
  }, [router, isPrimaryUser, delegate?.inviterId]);

  const redirectToAIAssistant = useCallback(() => {
    if (isPrimaryUser) {
      router.push('/ai-assistant');
    } else {
      router.push(`/delegate/${delegate?.inviterId}/ai-assistant`);
    }
  }, [router, isPrimaryUser, delegate?.inviterId]);

  const redirectToChat = useCallback(
    (chatId: string) => {
      if (isPrimaryUser) {
        router.push(`/ai-assistant/${chatId}`);
      } else {
        router.push(`/delegate/${delegate?.inviterId}/ai-assistant/${chatId}`);
      }
    },
    [router, isPrimaryUser, delegate?.inviterId],
  );

  const redirectToDashboard = useCallback(() => {
    if (isPrimaryUser) {
      router.push('/dashboard');
    } else {
      router.push(`/delegate/${delegate?.inviterId}/dashboard`);
    }
  }, [router, isPrimaryUser, delegate?.inviterId]);

  return {
    redirectToLogin,
    redirectToAIAssistant,
    redirectToChat,
    redirectToDashboard,
    redirectToAddAccount,
    redirectToEditAccount,
    redirectToAccounts,
    goBack,
    redirectTo,
    refresh,
  };
};
