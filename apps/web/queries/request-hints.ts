import { GeolocationService } from '@/services';
import { RequestHint } from '@repo/shared-types/types';
import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { RequestContext } from '@/lib/request-context';

export const requestHintsKeys = {
  hints: () => ['requestHints'] as const,
};

const fetchRequestHints = async (): Promise<RequestHint> => {
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const locale = Intl.DateTimeFormat().resolvedOptions().locale;

  const countryFromLocale = locale.split('-')[1]?.toUpperCase() || '';
  const timezoneParts = timezone.split('/');
  const cityFromTimezone = timezoneParts[1]?.replace(/_/g, ' ') || '';

  try {
    const data = await GeolocationService.getLocationFromIP();
    return {
      timezone: data.timezone || timezone,
      city: data.city || cityFromTimezone || undefined,
      state: data.region || undefined,
      country: data.country || countryFromLocale || undefined,
      latitude: data.latitude,
      longitude: data.longitude,
    };
  } catch {
    return {
      timezone,
      country: countryFromLocale || undefined,
      city: cityFromTimezone || undefined,
      state: undefined,
    };
  }
};

export function useRequestHints() {
  const query = useQuery<RequestHint>({
    queryKey: requestHintsKeys.hints(),
    queryFn: fetchRequestHints,
    staleTime: Infinity, // Data doesn't change during session
    gcTime: Infinity, // Keep in cache forever during session
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
  });

  useEffect(() => {
    if (query.data) RequestContext.setHints(query.data);
  }, [query.data]);

  return query;
}
