import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import { getAbsences, createAbsence, deleteLeaveRequest } from '@/api/absences';
import { FileText, CheckCircle2, AlertCircle, Trash2 } from 'lucide-react';
import { today, formatDate } from '@/utils/format';
import { StatusBadge, TypeBadge } from '@/components/StatusBadge';
import type { Absence, AbsenceType } from '@/types';

const LEAVE_TYPES: { value: AbsenceType; label: string }[] = [
  { value: 'sick', label: 'Sick Leave' },
  { value: 'wfh', label: 'Work From Home' },
  { value: 'annual_leave', label: 'Annual Leave' },
];

export default function LeaveRequest() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const employeeId = user!.employeeId;

  const [form, setForm] = useState({ type: 'sick' as AbsenceType, startDate: today(), endDate: today(), notes: '' });
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const { data: absences = [], isLoading } = useQuery({
    queryKey: ['absences-leave', employeeId],
    queryFn: () => getAbsences(employeeId),
  });

  // Only leave records (has leaveRequest), deduplicated by leaveRequestId
  const leaveMap = new Map<string, Absence>();
  absences.forEach((a: Absence) => {
    if (a.leaveRequest && !leaveMap.has(a.leaveRequest.id)) {
      leaveMap.set(a.leaveRequest.id, a);
    }
  });
  const leaves = Array.from(leaveMap.values()).sort(
    (a, b) => new Date(b.leaveRequest!.startDate ?? '').getTime() - new Date(a.leaveRequest!.startDate ?? '').getTime()
  );

  const deleteMutation = useMutation({
    mutationFn: (leaveRequestId: string) => deleteLeaveRequest(employeeId, leaveRequestId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['absences-leave', employeeId] }),
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { error?: { message?: string } } } }).response
        ?.data?.error?.message ?? 'Failed to delete leave request';
      setError(msg);
    },
  });

  const confirmDelete = (leaveId: string, type: string) => {
    if (!window.confirm(`Delete this ${type} leave request?`)) return;
    deleteMutation.mutate(leaveId);
  };

  const createMutation = useMutation({
    mutationFn: () =>
      createAbsence(employeeId, {
        type: form.type,
        startDate: form.startDate,
        endDate: form.endDate,
        ...(form.notes.trim() && { notes: form.notes.trim() }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['absences-leave', employeeId] });
      setSuccess(true);
      setForm({ type: 'sick', startDate: today(), endDate: today(), notes: '' });
      setError('');
      setTimeout(() => setSuccess(false), 4000);
    },
    onError: (err: unknown) => {
      const details = (err as { response?: { data?: { error?: { details?: { message: string }[] } } } })
        .response?.data?.error?.details;
      const msg = details?.[0]?.message
        ?? (err as { response?: { data?: { error?: { message?: string } } } }).response?.data?.error?.message
        ?? 'Failed to submit leave request';
      setError(msg);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    if (form.endDate < form.startDate) { setError('End date cannot be before start date'); return; }
    createMutation.mutate();
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Leave Request</h1>
        <p className="text-slate-500 text-sm mt-0.5">Submit and track your leave requests</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="flex items-center gap-2 mb-5">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <FileText size={16} className="text-blue-600" />
          </div>
          <h3 className="font-semibold text-slate-800">New Leave Request</h3>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="flex items-start gap-2 text-sm text-red-700 bg-red-50 border border-red-200 px-3 py-2.5 rounded-lg">
              <AlertCircle size={15} className="mt-0.5 flex-shrink-0" />{error}
            </div>
          )}
          {success && (
            <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 border border-green-200 px-3 py-2.5 rounded-lg">
              <CheckCircle2 size={15} />Leave request submitted successfully!
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Leave Type</label>
            <div className="grid grid-cols-3 gap-2">
              {LEAVE_TYPES.map(({ value, label }) => (
                <button key={value} type="button" onClick={() => setForm((p) => ({ ...p, type: value }))}
                  className={`py-2.5 px-3 rounded-lg text-sm font-medium border transition-colors ${
                    form.type === value
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-slate-600 border-slate-300 hover:border-blue-400 hover:text-blue-600'
                  }`}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Start Date</label>
              <input type="date" value={form.startDate} min={today()}
                onChange={(e) => setForm((p) => ({ ...p, startDate: e.target.value }))} required
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">End Date</label>
              <input type="date" value={form.endDate} min={form.startDate}
                onChange={(e) => setForm((p) => ({ ...p, endDate: e.target.value }))} required
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Notes <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <textarea value={form.notes} onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
              rows={3} placeholder="Add any additional notes..."
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
          </div>

          <button type="submit" disabled={createMutation.isPending}
            className="px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-60 transition-colors">
            {createMutation.isPending ? 'Submitting...' : 'Submit Request'}
          </button>
        </form>
      </div>

      {/* List */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-semibold text-slate-800">My Leave Requests</h3>
          <span className="text-xs text-slate-400">{leaves.length} requests</span>
        </div>

        {isLoading ? (
          <div className="p-4 space-y-2 animate-pulse">
            {[1, 2, 3].map((i) => <div key={i} className="h-14 bg-slate-100 rounded-lg" />)}
          </div>
        ) : !leaves.length ? (
          <div className="py-12 text-center text-slate-400 text-sm">
            <FileText size={32} className="mx-auto mb-3 opacity-40" />
            No leave requests found
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  {['Type', 'Period', 'Notes', 'Status', ''].map((h, i) => (
                    <th key={i} className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-6 py-3">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leaves.map((item: Absence) => {
                  const lr = item.leaveRequest!;
                  return (
                    <tr key={lr.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-3.5"><TypeBadge type={lr.type} /></td>
                      <td className="px-6 py-3.5 text-sm text-slate-700">
                        {lr.startDate === lr.endDate
                          ? formatDate(lr.startDate)
                          : `${formatDate(lr.startDate)} – ${formatDate(lr.endDate)}`}
                      </td>
                      <td className="px-6 py-3.5 text-sm text-slate-500 max-w-[180px] truncate">{lr.notes || '-'}</td>
                      <td className="px-6 py-3.5"><StatusBadge status={lr.status} /></td>
                      <td className="px-6 py-3.5 text-right">
                        <button
                          onClick={() => confirmDelete(lr.id, lr.type)}
                          disabled={deleteMutation.isPending}
                          className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-40"
                          title="Delete">
                          <Trash2 size={14} />
                        </button>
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
