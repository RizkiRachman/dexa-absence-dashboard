import type { AbsenceStatus, AbsenceType } from '@/types';
import { getAbsenceTypeLabel } from '@/utils/format';

const statusStyles: Record<AbsenceStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  approved: 'bg-green-100 text-green-800 border-green-200',
  rejected: 'bg-red-100 text-red-800 border-red-200',
};

const typeStyles: Record<string, string> = {
  sick: 'bg-red-50 text-red-700 border-red-200',
  wfh: 'bg-blue-50 text-blue-700 border-blue-200',
  annual_leave: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  attendance: 'bg-slate-100 text-slate-600 border-slate-200',
};

export function StatusBadge({ status }: { status: AbsenceStatus }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${statusStyles[status]}`}
    >
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

export function TypeBadge({ type }: { type: AbsenceType | null }) {
  const key = type ?? 'attendance';
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${typeStyles[key]}`}
    >
      {getAbsenceTypeLabel(type)}
    </span>
  );
}
