import { apiClient } from './client';
import type { User } from '@/types';

export const login = async (
  email: string,
  password: string
): Promise<{ token: string; user: User }> => {
  const res = await apiClient.post('/auth/login', { email, password });
  return res.data;
};

export const logout = async (): Promise<void> => {
  await apiClient.post('/auth/logout');
};
