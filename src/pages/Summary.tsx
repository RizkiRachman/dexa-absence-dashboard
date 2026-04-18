import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import { getAbsences } from '@/api/absences';
import { BarChart2, Calendar, CheckCircle, Clock, XCircle } from 'lucide-react';
import { formatDate } from '@/utils/format';
import { StatusBadge, TypeBadge } from '@/components/StatusBadge';
import type { Absence, AbsenceType } from '@/types';

function calcStats(records: Absence[]) {
  const attendances = records.filter((r) => r.leaveRequest === null);

  // Deduplicate leave requests
  const leaveMap = new Map<string, Absence>();
  records.forEach((r) => {
    if (r.leaveRequest && !leaveMap.has(r.leaveRequest.id)) leaveMap.set(r.leaveRequest.id, r);
  });
  const leaves = Array.from(leaveMap.values());

  const approved = leaves.filter((r) => r.leaveRequest!.status === 'approved').length;
  const pending = leaves.filter((r) => r.leaveRequest!.status === 'pending').length;
  const rejected = leaves.filter((r) => r.leaveRequest!.status === 'rejected').length;

  const byType = {
    sick: leaves.filter((r) => r.leaveRequest!.type === 'sick'),
    wfh: leaves.filter((r) => r.leaveRequest!.type === 'wfh'),
    annual_leave: leaves.filter((r) => r.leaveRequest!.type === 'annual_leave'),
  };

  return { totalAttendance: attendances.length, totalLeaves: leaves.length, approved, pending, rejected, byType };
}

export default function Summary() {
  const { user } = useAuth();
  const employeeId = user!.employeeId;

  const { data: records = [], isLoading } = useQuery({
    queryKey: ['summary', employeeId],
    queryFn: () => getAbsences(employeeId),
  });

  const stats = calcStats(records);

  // Recent 5 unique items (by leave request id or absence id)
  const recent = [...records]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .filter((item, idx, arr) => {
      if (!item.leaveRequest) return true;
      return arr.findIndex((x) => x.leaveRequest?.id === item.leaveRequest?.id) === idx;
    })
    .slice(0, 5);

  if (isLoading) {
    return (
      <div className="max-w-3xl space-y-6 animate-pulse">
        <div className="h-8 w-32 bg-slate-200 rounded" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-24 bg-slate-200 rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Summary</h1>
        <p className="text-slate-500 text-sm mt-0.5">Overview of your absence records</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={<Clock size={20} className="text-blue-600" />} bg="bg-blue-50"
          label="Attendance Days" value={stats.totalAttendance} />
        <StatCard icon={<CheckCircle size={20} className="text-green-600" />} bg="bg-green-50"
          label="Approved Leaves" value={stats.approved} />
        <StatCard icon={<Calendar size={20} className="text-yellow-600" />} bg="bg-yellow-50"
          label="Pending Leaves" value={stats.pending} />
        <StatCard icon={<XCircle size={20} className="text-red-500" />} bg="bg-red-50"
          label="Rejected Leaves" value={stats.rejected} />
      </div>

      {/* Leave breakdown */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="flex items-center gap-2 px-6 py-4 border-b border-slate-100">
          <BarChart2 size={18} className="text-slate-500" />
          <h3 className="font-semibold text-slate-800">Leave Breakdown</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                {['Type', 'Total', 'Approved', 'Pending', 'Rejected'].map((h) => (
                  <th key={h} className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-6 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(Object.entries(stats.byType) as [AbsenceType, Absence[]][]).map(([type, rows]) => (
                <tr key={type} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-3.5"><TypeBadge type={type} /></td>
                  <td className="px-6 py-3.5 text-sm font-semibold text-slate-700">{rows.length}</td>
                  <td className="px-6 py-3.5 text-sm text-green-600">{rows.filter((r) => r.leaveRequest!.status === 'approved').length}</td>
                  <td className="px-6 py-3.5 text-sm text-yellow-600">{rows.filter((r) => r.leaveRequest!.status === 'pending').length}</td>
                  <td className="px-6 py-3.5 text-sm text-red-500">{rows.filter((r) => r.leaveRequest!.status === 'rejected').length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent */}
      {recent.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h3 className="font-semibold text-slate-800">Recent Activity</h3>
          </div>
          <ul className="divide-y divide-slate-100">
            {recent.map((item) => {
              const isLeave = item.leaveRequest !== null;
              return (
                <li key={item.id} className="px-6 py-3.5 flex items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <TypeBadge type={isLeave ? item.leaveRequest!.type : null} />
                      <span className="text-sm text-slate-500">
                        {isLeave
                          ? `${formatDate(item.leaveRequest!.startDate)} – ${formatDate(item.leaveRequest!.endDate)}`
                          : formatDate(item.date)}
                      </span>
                    </div>
                    {item.notes && <p className="text-xs text-slate-400 mt-0.5 truncate">{item.notes}</p>}
                  </div>
                  {isLeave && <StatusBadge status={item.leaveRequest!.status} />}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, bg, label, value }: { icon: React.ReactNode; bg: string; label: string; value: number }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <div className={`w-10 h-10 ${bg} rounded-lg flex items-center justify-center mb-3`}>{icon}</div>
      <p className="text-2xl font-bold text-slate-800">{value}</p>
      <p className="text-xs text-slate-500 mt-0.5">{label}</p>
    </div>
  );
}
