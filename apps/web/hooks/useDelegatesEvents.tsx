import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { envConfig } from '@/config';
import { delegateKeys } from '@/queries/delegate';

export function useDelegatesEvents() {
  const queryClient = useQueryClient();
  const backendUrl = envConfig.apiUrl;
  useEffect(() => {
    const source = new EventSource(`${backendUrl}/api/sse/delegates`);

    source.onmessage = (event: MessageEvent) => {
      const { delegateId } = JSON.parse(event.data);
      console.log('Delegate updated:', delegateId);
      queryClient.invalidateQueries({
        queryKey: delegateKeys.list(),
        exact: false,
      });
    };

    return () => {
      source.close();
    };
  }, [queryClient]);
}
