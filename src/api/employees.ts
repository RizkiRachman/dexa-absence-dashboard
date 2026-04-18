import { apiClient } from './client';
import type { ActivityLog, Employee, PaginatedResponse } from '@/types';

export const getEmployees = async (
  page = 1,
  limit = 10
): Promise<PaginatedResponse<Employee>> => {
  const res = await apiClient.get('/employees', { params: { page, limit } });
  return res.data;
};

export const getEmployeeByUserId = async (userId: string): Promise<Employee> => {
  const res = await apiClient.get(`/employees/search/user-id/${userId}`);
  return res.data;
};

export const getEmployee = async (employeeId: string): Promise<Employee> => {
  const res = await apiClient.get(`/employees/${employeeId}`);
  return res.data;
};

export const updateEmployee = async (
  employeeId: string,
  data: { phoneNumber?: string; profilePic?: string }
): Promise<void> => {
  await apiClient.put(`/employees/${employeeId}`, data);
};

export const changePassword = async (
  employeeId: string,
  data: { oldPassword: string; newPassword: string }
): Promise<void> => {
  await apiClient.put(`/employees/${employeeId}/password`, data);
};

export const createEmployee = async (data: {
  username: string;
  email: string;
  displayName: string;
  position: string;
  departmentId: string;
}): Promise<void> => {
  await apiClient.post('/employees', data);
};

export const deleteEmployee = async (employeeId: string): Promise<void> => {
  await apiClient.delete(`/employees/${employeeId}`);
};

export const getActivityLogs = async (
  employeeId: string,
  page = 1,
  limit = 10
): Promise<PaginatedResponse<ActivityLog>> => {
  const res = await apiClient.get(`/employees/${employeeId}/activity-logs`, {
    params: { page, limit },
  });
  return res.data;
};
