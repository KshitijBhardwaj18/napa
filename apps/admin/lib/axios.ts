import axios, { AxiosRequestHeaders } from 'axios';
import { envConfig } from '@/config';
import { RequestContext } from '@/lib/request-context';

export const axiosClient = axios.create({
  baseURL: envConfig.apiUrl,
});

axiosClient.interceptors.request.use((config) => {
  const hints = RequestContext.getHints();

  if (hints) {
    config.headers = {
      ...(config.headers as Record<string, string>),
      ...(hints.timezone ? { 'x-timezone': hints.timezone } : {}),
      ...(hints.city ? { 'x-city': hints.city } : {}),
      ...(hints.state ? { 'x-state': hints.state } : {}),
      ...(hints.country ? { 'x-country': hints.country } : {}),
      ...(hints.latitude ? { 'x-latitude': hints.latitude.toString() } : {}),
      ...(hints.longitude ? { 'x-longitude': hints.longitude.toString() } : {}),
    } as AxiosRequestHeaders;
  }

  return config;
});
