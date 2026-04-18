import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import { getAbsences, createAbsence } from '@/api/absences';
import { Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { today, formatDate, formatTime } from '@/utils/format';
import { StatusBadge } from '@/components/StatusBadge';
import type { Absence } from '@/types';

export default function DailyAttendance() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const employeeId = user!.employeeId;

  const [form, setForm] = useState({ checkIn: '', checkOut: '' });
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const { data: absences = [], isLoading } = useQuery({
    queryKey: ['absences-daily', employeeId],
    queryFn: () => getAbsences(employeeId),
  });

  // Only attendance records (no leaveRequest)
  const attendances = absences.filter((a: Absence) => a.leaveRequest === null);
  const todayRecord = attendances.find((a: Absence) => a.date === today());

  const createMutation = useMutation({
    mutationFn: () =>
      createAbsence(employeeId, {
        date: today(),
        ...(form.checkIn && { checkInTime: form.checkIn }),
        ...(form.checkOut && { checkOutTime: form.checkOut }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['absences-daily', employeeId] });
      setSuccess(todayRecord ? 'Attendance updated!' : 'Attendance submitted!');
      setForm({ checkIn: '', checkOut: '' });
      setError('');
      setTimeout(() => setSuccess(''), 4000);
    },
    onError: (err: unknown) => {
      const details = (err as { response?: { data?: { error?: { details?: { message: string }[] } } } })
        .response?.data?.error?.details;
      const msg = details?.[0]?.message
        ?? (err as { response?: { data?: { error?: { message?: string } } } }).response?.data?.error?.message
        ?? 'Failed to submit attendance';
      setError(msg);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!form.checkIn && !form.checkOut) {
      setError('Please enter at least check-in or check-out time');
      return;
    }
    createMutation.mutate();
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Daily Attendance</h1>
        <p className="text-slate-500 text-sm mt-0.5">Record today's check-in and check-out</p>
      </div>

      {/* Today status card */}
      {todayRecord && (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-center gap-3">
          <CheckCircle2 size={20} className="text-blue-600 flex-shrink-0" />
          <div className="text-sm">
            <span className="font-medium text-blue-800">Today's record exists</span>
            <span className="text-blue-600 ml-2">
              In: {formatTime(todayRecord.checkInTime)} · Out: {formatTime(todayRecord.checkOutTime)}
            </span>
          </div>
          <span className="ml-auto text-xs text-blue-500">Submitting will update it</span>
        </div>
      )}

      {/* Form */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="flex items-center gap-2 mb-5">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <Clock size={16} className="text-blue-600" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800">
              {todayRecord ? 'Update Attendance' : 'Submit Attendance'}
            </h3>
            <p className="text-xs text-slate-400">Date: {formatDate(today())}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="flex items-start gap-2 text-sm text-red-700 bg-red-50 border border-red-200 px-3 py-2.5 rounded-lg">
              <AlertCircle size={15} className="mt-0.5 flex-shrink-0" />
              {error}
            </div>
          )}
          {success && (
            <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 border border-green-200 px-3 py-2.5 rounded-lg">
              <CheckCircle2 size={15} />
              {success}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Check In Time</label>
              <input type="time" value={form.checkIn}
                onChange={(e) => setForm((p) => ({ ...p, checkIn: e.target.value }))}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Check Out Time</label>
              <input type="time" value={form.checkOut}
                onChange={(e) => setForm((p) => ({ ...p, checkOut: e.target.value }))}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>

          <button type="submit" disabled={createMutation.isPending}
            className="px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-60 transition-colors">
            {createMutation.isPending ? 'Submitting...' : todayRecord ? 'Update Attendance' : 'Submit Attendance'}
          </button>
        </form>
      </div>

      {/* History */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-semibold text-slate-800">Attendance History</h3>
          <span className="text-xs text-slate-400">{attendances.length} records</span>
        </div>

        {isLoading ? (
          <div className="p-4 space-y-2 animate-pulse">
            {[1, 2, 3].map((i) => <div key={i} className="h-12 bg-slate-100 rounded" />)}
          </div>
        ) : !attendances.length ? (
          <div className="py-12 text-center text-slate-400 text-sm">
            <Clock size={32} className="mx-auto mb-3 opacity-40" />
            No attendance records yet
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  {['Date', 'Check In', 'Check Out', 'Notes'].map((h) => (
                    <th key={h} className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-6 py-3">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {attendances.map((item: Absence) => (
                  <tr key={item.id} className={`hover:bg-slate-50 transition-colors ${item.date === today() ? 'bg-blue-50/50' : ''}`}>
                    <td className="px-6 py-3.5 text-sm text-slate-700 font-medium">
                      {formatDate(item.date)}
                      {item.date === today() && <span className="ml-2 text-xs text-blue-500 font-normal">Today</span>}
                    </td>
                    <td className="px-6 py-3.5 text-sm text-slate-700">{formatTime(item.checkInTime)}</td>
                    <td className="px-6 py-3.5 text-sm text-slate-700">{formatTime(item.checkOutTime)}</td>
                    <td className="px-6 py-3.5 text-sm text-slate-500 max-w-[180px] truncate">{item.notes || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
