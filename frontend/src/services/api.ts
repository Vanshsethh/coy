import axios, { AxiosError } from 'axios';
import type { ApiErrorResponse } from '../types/api.types';

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api/v1';

export class ApiClientError extends Error {
  public readonly code: string;
  public readonly status?: number;

  constructor(message: string, code = 'UNKNOWN_ERROR', status?: number) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

export const apiClient = axios.create({
  baseURL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorResponse>) => {
    const apiErr = error.response?.data?.error;
    if (apiErr) {
      return Promise.reject(
        new ApiClientError(apiErr.message, apiErr.code, error.response?.status)
      );
    }
    return Promise.reject(
      new ApiClientError(
        error.message || 'Network error. Please check your connection.',
        'NETWORK_ERROR',
        error.response?.status
      )
    );
  }
);

