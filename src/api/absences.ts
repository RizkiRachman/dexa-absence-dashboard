import { apiClient } from './client';
import type { Absence, AbsenceFilters } from '@/types';

export const getAbsences = async (
  employeeId: string,
  filters: AbsenceFilters = {}
): Promise<Absence[]> => {
  const res = await apiClient.get(`/employees/${employeeId}/absences`, { params: filters });
  return res.data;
};

export const getAbsence = async (employeeId: string, absenceId: string): Promise<Absence> => {
  const res = await apiClient.get(`/employees/${employeeId}/absences/${absenceId}`);
  return res.data;
};

export const createAbsence = async (
  employeeId: string,
  data: {
    date?: string;
    checkInTime?: string;
    checkOutTime?: string;
    type?: string;
    startDate?: string;
    endDate?: string;
    notes?: string;
  }
): Promise<void> => {
  await apiClient.post(`/employees/${employeeId}/absences`, data);
};

export const deleteAbsence = async (employeeId: string, absenceId: string): Promise<void> => {
  await apiClient.delete(`/employees/${employeeId}/absences/${absenceId}`);
};

export const deleteLeaveRequest = async (
  employeeId: string,
  leaveRequestId: string
): Promise<void> => {
  await apiClient.delete(`/employees/${employeeId}/leave-requests/${leaveRequestId}`);
};
