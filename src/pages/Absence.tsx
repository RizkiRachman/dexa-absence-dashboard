import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import { getAbsences } from '@/api/absences';
import { Calendar } from 'lucide-react';
import { formatDate, formatTime, today, getAbsenceTypeLabel } from '@/utils/format';
import { StatusBadge, TypeBadge } from '@/components/StatusBadge';
import type { Absence } from '@/types';

export default function Absence() {
  const { user } = useAuth();
  const employeeId = user!.employeeId;

  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const { data: absences = [], isLoading, isError } = useQuery({
    queryKey: ['absences', employeeId, startDate, endDate],
    queryFn: () => getAbsences(employeeId, {
      ...(startDate && { startDate }),
      ...(endDate && { endDate }),
    }),
  });

  const clear = () => { setStartDate(''); setEndDate(''); };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Absence</h1>
        <p className="text-slate-500 text-sm mt-0.5">All your absence records</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-wrap gap-3 items-end">
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">From</label>
          <input type="date" value={startDate} max={endDate || today()}
            onChange={(e) => setStartDate(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">To</label>
          <input type="date" value={endDate} min={startDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        {(startDate || endDate) && (
          <button onClick={clear}
            className="px-3 py-2 text-sm text-slate-500 hover:text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors">
            Clear
          </button>
        )}
        <span className="ml-auto text-xs text-slate-400 self-center">
          {absences.length} record{absences.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {isLoading ? (
          <div className="p-4 space-y-2 animate-pulse">
            {[1, 2, 3, 4, 5].map((i) => <div key={i} className="h-12 bg-slate-100 rounded-lg" />)}
          </div>
        ) : isError ? (
          <Empty icon={<Calendar size={32} />} message="Failed to load records" />
        ) : !absences.length ? (
          <Empty icon={<Calendar size={32} />} message="No absence records found" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  {['Date', 'Category', 'Check In', 'Check Out', 'Status', 'Notes'].map((h) => (
                    <th key={h} className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-5 py-3 whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {absences.map((item: Absence) => {
                  const isLeave = item.leaveRequest !== null;
                  const status = item.leaveRequest?.status ?? 'approved';
                  return (
                    <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-3.5 text-sm text-slate-700 whitespace-nowrap">
                        {formatDate(item.date)}
                      </td>
                      <td className="px-5 py-3.5">
                        <TypeBadge type={isLeave ? item.leaveRequest!.type : null} />
                      </td>
                      <td className="px-5 py-3.5 text-sm text-slate-600">
                        {isLeave ? '-' : formatTime(item.checkInTime)}
                      </td>
                      <td className="px-5 py-3.5 text-sm text-slate-600">
                        {isLeave ? '-' : formatTime(item.checkOutTime)}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={status} />
                      </td>
                      <td className="px-5 py-3.5 text-sm text-slate-500 max-w-[140px] truncate">
                        {item.notes || '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function Empty({ icon, message }: { icon: React.ReactNode; message: string }) {
  return (
    <div className="py-12 text-center text-slate-400 text-sm">
      <div className="mx-auto mb-3 opacity-40 flex justify-center">{icon}</div>
      {message}
    </div>
  );
}
