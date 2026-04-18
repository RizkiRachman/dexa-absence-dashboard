export interface User {
  id: string;
  employeeId: string;
  email: string;
  role: 'employee' | 'hr';
}

export interface Employee {
  id: string;
  userId: string;
  departmentId: string;
  name: string;
  displayName: string;
  email: string;
  profilePic: string | null;
  position: string;
  phoneNumber: string;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export type AbsenceType = 'sick' | 'wfh' | 'annual_leave';
export type AbsenceStatus = 'pending' | 'approved' | 'rejected';

export interface LeaveRequest {
  id: string;
  employeeId: string;
  type: AbsenceType;
  status: AbsenceStatus;
  startDate: string | null;
  endDate: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Absence {
  id: string;
  employeeId: string;
  date: string | null;
  checkInTime: string | null;
  checkOutTime: string | null;
  notes: string | null;
  leaveRequestId: string | null;
  leaveRequest: LeaveRequest | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface AbsenceFilters {
  startDate?: string;
  endDate?: string;
}

export type ActivityAction = 'CREATE' | 'UPDATE' | 'DELETE';
export type ActivityType = 'employee' | 'daily_attendance' | 'leave_request';

export interface ActivityLog {
  id: string;
  createdAt: string;
  employeeId: string;
  action: ActivityAction;
  type: ActivityType;
  dataBefore: Record<string, unknown> | null;
  dataAfter: Record<string, unknown> | null;
  referenceId: string | null;
}
