import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getEmployees, createEmployee, deleteEmployee } from '@/api/employees';
import { getAbsences, deleteAbsence, deleteLeaveRequest } from '@/api/absences';
import { Users, ChevronLeft, Search, Plus, Trash2, AlertCircle, X } from 'lucide-react';
import { formatDate, getInitials } from '@/utils/format';
import { StatusBadge, TypeBadge } from '@/components/StatusBadge';
import Pagination from '@/components/Pagination';
import type { Employee, Absence } from '@/types';

const DEPARTMENTS = ['HR', 'IT', 'FINANCE', 'MARKETING', 'SALES'];

const EMPTY_FORM = { username: '', email: '', displayName: '', position: '', departmentId: 'IT' };

function getApiError(err: unknown): string {
  const e = err as { response?: { data?: { error?: { message?: string; details?: { message: string }[] } } } };
  return e.response?.data?.error?.details?.[0]?.message
    ?? e.response?.data?.error?.message
    ?? 'Something went wrong';
}

// ─── Create Employee Modal ────────────────────────────────────────────────────

function CreateEmployeeModal({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');

  const mutation = useMutation({
    mutationFn: () => createEmployee(form),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['employees'] });
      onClose();
    },
    onError: (err) => setError(getApiError(err)),
  });

  const set = (k: keyof typeof EMPTY_FORM) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((p) => ({ ...p, [k]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    mutation.mutate();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 className="font-semibold text-slate-800">New Employee</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 rounded">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="flex items-start gap-2 text-sm text-red-700 bg-red-50 border border-red-200 px-3 py-2.5 rounded-lg">
              <AlertCircle size={15} className="mt-0.5 flex-shrink-0" />{error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <Field label="Full Name" required>
              <input value={form.username} onChange={set('username')} required placeholder="Budi Santoso"
                className={inputCls} />
            </Field>
            <Field label="Display Name" required>
              <input value={form.displayName} onChange={set('displayName')} required placeholder="Budi"
                className={inputCls} />
            </Field>
          </div>

          <Field label="Email" required>
            <input type="email" value={form.email} onChange={set('email')} required placeholder="budi@dexa.com"
              className={inputCls} />
          </Field>

          <Field label="Position" required>
            <input value={form.position} onChange={set('position')} required placeholder="Software Engineer"
              className={inputCls} />
          </Field>

          <Field label="Department" required>
            <select value={form.departmentId} onChange={set('departmentId')} className={inputCls}>
              {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </Field>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 py-2.5 border border-slate-300 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={mutation.isPending}
              className="flex-1 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-60 transition-colors">
              {mutation.isPending ? 'Creating...' : 'Create Employee'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const inputCls = 'w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500';

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1.5">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  );
}

// ─── Employee Detail ──────────────────────────────────────────────────────────

function EmployeeDetail({ employee, onBack }: { employee: Employee; onBack: () => void }) {
  const qc = useQueryClient();

  const { data: absences = [], isLoading } = useQuery({
    queryKey: ['employee-absences', employee.id],
    queryFn: () => getAbsences(employee.id),
  });

  const delAbsenceMutation = useMutation({
    mutationFn: (absenceId: string) => deleteAbsence(employee.id, absenceId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['employee-absences', employee.id] }),
  });

  const delLeaveMutation = useMutation({
    mutationFn: (leaveRequestId: string) => deleteLeaveRequest(employee.id, leaveRequestId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['employee-absences', employee.id] }),
  });

  const confirmDeleteAbsence = (absenceId: string, date: string | null) => {
    if (!window.confirm(`Delete attendance record for ${formatDate(date)}?`)) return;
    delAbsenceMutation.mutate(absenceId);
  };

  const confirmDeleteLeave = (leaveId: string, type: string) => {
    if (!window.confirm(`Delete this ${type} leave request?`)) return;
    delLeaveMutation.mutate(leaveId);
  };

  // Split into attendance and leave (deduplicated)
  const leaveMap = new Map<string, Absence>();
  const attendances: Absence[] = [];
  absences.forEach((a: Absence) => {
    if (a.leaveRequest) {
      if (!leaveMap.has(a.leaveRequest.id)) leaveMap.set(a.leaveRequest.id, a);
    } else {
      attendances.push(a);
    }
  });
  const leaves = Array.from(leaveMap.values()).sort(
    (a, b) => new Date(b.leaveRequest!.startDate ?? '').getTime() - new Date(a.leaveRequest!.startDate ?? '').getTime()
  );
  const sortedAttendances = attendances.sort(
    (a, b) => new Date(b.date ?? '').getTime() - new Date(a.date ?? '').getTime()
  );

  return (
    <div className="max-w-4xl space-y-6">
      <button onClick={onBack}
        className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition-colors">
        <ChevronLeft size={18} />All Employees
      </button>

      {/* Employee header */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-sm flex-shrink-0">
          {getInitials(employee.name)}
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-slate-800">{employee.name}</p>
          <p className="text-sm text-slate-500">{employee.position} &bull; {employee.departmentId}</p>
          <p className="text-xs text-slate-400">{employee.email}</p>
        </div>
      </div>

      {isLoading ? (
        <div className="bg-white rounded-xl border border-slate-200 p-8 animate-pulse space-y-2">
          {[1, 2, 3].map((i) => <div key={i} className="h-10 bg-slate-100 rounded" />)}
        </div>
      ) : (
        <>
          {/* Leave requests */}
          <AbsenceTable
            title="Leave Requests"
            empty="No leave requests"
            rows={leaves.map((item) => {
              const lr = item.leaveRequest!;
              return {
                key: lr.id,
                col1: <TypeBadge type={lr.type} />,
                col2: lr.startDate === lr.endDate
                  ? formatDate(lr.startDate)
                  : `${formatDate(lr.startDate)} – ${formatDate(lr.endDate)}`,
                col3: <StatusBadge status={lr.status} />,
                col4: lr.notes || '-',
                onDelete: () => confirmDeleteLeave(lr.id, lr.type),
                deleting: delLeaveMutation.isPending,
              };
            })}
            headers={['Type', 'Period', 'Status', 'Notes']}
          />

          {/* Daily attendance */}
          <AbsenceTable
            title="Daily Attendance"
            empty="No attendance records"
            rows={sortedAttendances.map((item) => ({
              key: item.id,
              col1: formatDate(item.date),
              col2: item.checkInTime ?? '-',
              col3: item.checkOutTime ?? '-',
              col4: item.notes || '-',
              onDelete: () => confirmDeleteAbsence(item.id, item.date),
              deleting: delAbsenceMutation.isPending,
            }))}
            headers={['Date', 'Check In', 'Check Out', 'Notes']}
          />
        </>
      )}
    </div>
  );
}

function AbsenceTable({ title, empty, rows, headers }: {
  title: string; empty: string;
  headers: string[];
  rows: { key: string; col1: React.ReactNode; col2: React.ReactNode; col3: React.ReactNode; col4: React.ReactNode; onDelete: () => void; deleting: boolean }[];
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
        <h3 className="font-semibold text-slate-800">{title}</h3>
        <span className="text-xs text-slate-400">{rows.length} records</span>
      </div>
      {!rows.length ? (
        <div className="py-10 text-center text-slate-400 text-sm">{empty}</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50">
              <tr>
                {headers.map((h) => (
                  <th key={h} className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-6 py-3 whitespace-nowrap">{h}</th>
                ))}
                <th className="px-6 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row) => (
                <tr key={row.key} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-3.5 text-sm text-slate-700">{row.col1}</td>
                  <td className="px-6 py-3.5 text-sm text-slate-700 whitespace-nowrap">{row.col2}</td>
                  <td className="px-6 py-3.5 text-sm text-slate-700">{row.col3}</td>
                  <td className="px-6 py-3.5 text-sm text-slate-500 max-w-[160px] truncate">{row.col4}</td>
                  <td className="px-6 py-3.5 text-right">
                    <button onClick={row.onDelete} disabled={row.deleting}
                      className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-40"
                      title="Delete">
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function Employees() {
  const qc = useQueryClient();
  const [empPage, setEmpPage] = useState(1);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Employee | null>(null);
  const [showCreate, setShowCreate] = useState(false);

  const { data: empData, isLoading: empLoading } = useQuery({
    queryKey: ['employees', empPage],
    queryFn: () => getEmployees(empPage, 10),
  });

  const delEmployeeMutation = useMutation({
    mutationFn: (id: string) => deleteEmployee(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['employees'] }),
  });

  const confirmDeleteEmployee = (emp: Employee) => {
    if (!window.confirm(`Delete employee "${emp.name}"? This action cannot be undone.`)) return;
    delEmployeeMutation.mutate(emp.id);
  };

  const filteredEmployees = (empData?.data ?? []).filter(
    (e) =>
      !search ||
      e.name.toLowerCase().includes(search.toLowerCase()) ||
      e.email.toLowerCase().includes(search.toLowerCase()) ||
      e.departmentId.toLowerCase().includes(search.toLowerCase())
  );

  if (selected) {
    return <EmployeeDetail employee={selected} onBack={() => setSelected(null)} />;
  }

  return (
    <div className="max-w-4xl space-y-6">
      {showCreate && <CreateEmployeeModal onClose={() => setShowCreate(false)} />}

      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Employees</h1>
          <p className="text-slate-500 text-sm mt-0.5">Manage employees and view their absences</p>
        </div>
        <button onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors flex-shrink-0">
          <Plus size={16} />
          New Employee
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users size={18} className="text-slate-500" />
            <span className="font-semibold text-slate-800">All Employees</span>
            {empData?.meta && <span className="text-xs text-slate-400">({empData.meta.totalItems} total)</span>}
          </div>
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..."
              className="pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-48" />
          </div>
        </div>

        {empLoading ? (
          <div className="p-4 space-y-2 animate-pulse">
            {[1, 2, 3, 4, 5].map((i) => <div key={i} className="h-14 bg-slate-100 rounded-lg" />)}
          </div>
        ) : !filteredEmployees.length ? (
          <div className="py-12 text-center text-slate-400 text-sm">
            <AlertCircle size={32} className="mx-auto mb-3 opacity-40" />
            {search ? 'No employees match your search' : 'No employees found'}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    {['Employee', 'Position', 'Department', 'Actions'].map((h) => (
                      <th key={h} className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-6 py-3 whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredEmployees.map((emp) => (
                    <tr key={emp.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-xs flex-shrink-0">
                            {getInitials(emp.name)}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-800">{emp.name}</p>
                            <p className="text-xs text-slate-400">{emp.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-3.5 text-sm text-slate-600">{emp.position}</td>
                      <td className="px-6 py-3.5">
                        <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded-full font-medium">
                          {emp.departmentId}
                        </span>
                      </td>
                      <td className="px-6 py-3.5">
                        <div className="flex items-center gap-2">
                          <button onClick={() => setSelected(emp)}
                            className="text-xs text-blue-600 hover:text-blue-700 font-medium">
                            View Absences
                          </button>
                          <span className="text-slate-300">|</span>
                          <button
                            onClick={() => confirmDeleteEmployee(emp)}
                            disabled={delEmployeeMutation.isPending}
                            className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-40"
                            title="Delete employee">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {empData?.meta && (
              <div className="px-6 py-4 border-t border-slate-100">
                <Pagination meta={empData.meta} onPageChange={setEmpPage} />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
