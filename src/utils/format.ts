export const today = (): string => new Date().toISOString().split('T')[0];

export const formatDate = (date: string | null | undefined): string => {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const formatTime = (time: string | null | undefined): string => {
  if (!time) return '-';
  return time.slice(0, 5);
};

export const formatDateTime = (dt: string): string => {
  return new Date(dt).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const absenceTypeLabel: Record<string, string> = {
  sick: 'Sick Leave',
  wfh: 'Work From Home',
  annual_leave: 'Annual Leave',
};

export const getAbsenceTypeLabel = (type: string | null): string => {
  if (!type) return 'Daily Attendance';
  return absenceTypeLabel[type] ?? type;
};

export const getInitials = (name: string): string => {
  return name
    .split(' ')
    .slice(0, 2)
    .map(w => w[0])
    .join('')
    .toUpperCase();
};
