import { envConfig } from '@/config';
import { AxiosRequestConfig, AxiosResponse, isAxiosError } from 'axios';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getSession } from 'next-auth/react';
import { deepTrim } from '@/utils/string.utils';
import { axiosClient } from './axios';

export class ApiClient {
  static async request<T>(config: AxiosRequestConfig): Promise<T> {
    try {
      const isServer = typeof window === 'undefined';
      const session = isServer ? await getServerSession(authOptions) : await getSession();

      const isFormData = config.data instanceof FormData;

      if (config.data && !isFormData) {
        config.data = deepTrim(config.data);
      }
      if (config.params) {
        config.params = deepTrim(config.params);
      }

      const response: AxiosResponse<T> = await axiosClient.request({
        ...config,
        headers: {
          ...(config.data && !isFormData ? { 'Content-Type': 'application/json' } : {}),
          Authorization: `Bearer ${session?.user?.token}`,
          ...config.headers,
        },
        paramsSerializer: {
          serialize: (params) => {
            const searchParams = new URLSearchParams();
            Object.entries(params).forEach(([key, value]) => {
              if (value === undefined || value === null) return;
              if (Array.isArray(value)) {
                value.forEach((item) => {
                  searchParams.append(key, String(item));
                });
              } else {
                searchParams.append(key, String(value));
              }
            });
            return searchParams.toString();
          },
        },
      });

      return response.data;
    } catch (err) {
      if (isAxiosError(err)) {
        throw new Error(err.response?.data.message || 'Something went wrong');
      }
      console.log(err);
      throw new Error('Something went wrong');
    }
  }

  static async get<T>(url: string, params?: Record<string, unknown>, headers?: Record<string, string>): Promise<T> {
    return this.request<T>({ method: 'GET', url, params, headers });
  }

  static async getBlob(url: string, params?: Record<string, unknown>): Promise<Blob> {
    return this.request<Blob>({ method: 'GET', url, params, responseType: 'blob' });
  }

  static async post<T, D = unknown>(url: string, data?: D, headers?: Record<string, string>): Promise<T> {
    return this.request<T>({ method: 'POST', url, data, headers });
  }

  static async put<T, D = unknown>(url: string, data?: D, headers?: Record<string, string>): Promise<T> {
    return this.request<T>({ method: 'PUT', url, data, headers });
  }

  static async patch<T, D = unknown>(url: string, data?: D, headers?: Record<string, string>): Promise<T> {
    return this.request<T>({ method: 'PATCH', url, data, headers });
  }

  static async delete<T>(url: string, params?: Record<string, unknown>, headers?: Record<string, string>): Promise<T> {
    return this.request<T>({ method: 'DELETE', url, params, headers });
  }
}
