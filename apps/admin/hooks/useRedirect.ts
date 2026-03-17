import { useRouter } from 'next/navigation';
import { useCallback } from 'react';

export const useRedirect = () => {
  const router = useRouter();

  const redirectToBaseUrl = useCallback(() => {
    router.push('/');
  }, [router]);

  const redirectToDocuments = useCallback(() => {
    router.push('/documents');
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

  return {
    redirectToDocuments,
    goBack,
    redirectTo,
    redirectToBaseUrl,
  };
};
