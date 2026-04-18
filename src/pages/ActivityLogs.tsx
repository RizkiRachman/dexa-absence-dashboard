import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/context/AuthContext';
import { getActivityLogs } from '@/api/employees';
import { Activity, ChevronDown, ChevronRight } from 'lucide-react';
import { formatDateTime } from '@/utils/format';
import Pagination from '@/components/Pagination';
import type { ActivityAction, ActivityLog, ActivityType } from '@/types';

// ── badges ────────────────────────────────────────────────────────────────────

const actionStyles: Record<ActivityAction, string> = {
  CREATE: 'bg-green-100 text-green-700 border-green-200',
  UPDATE: 'bg-blue-100 text-blue-700 border-blue-200',
  DELETE: 'bg-red-100 text-red-700 border-red-200',
};

const typeLabels: Record<ActivityType, string> = {
  employee: 'Employee',
  daily_attendance: 'Daily Attendance',
  leave_request: 'Leave Request',
};

const typeStyles: Record<ActivityType, string> = {
  employee: 'bg-purple-50 text-purple-700 border-purple-200',
  daily_attendance: 'bg-slate-100 text-slate-600 border-slate-200',
  leave_request: 'bg-orange-50 text-orange-700 border-orange-200',
};

function ActionBadge({ action }: { action: ActivityAction }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${actionStyles[action]}`}>
      {action}
    </span>
  );
}

function TypeBadge({ type }: { type: ActivityType }) {
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${typeStyles[type]}`}>
      {typeLabels[type]}
    </span>
  );
}

// ── JSON diff viewer ──────────────────────────────────────────────────────────

function renderCellValue(value: unknown) {
  if (value === null || value === undefined) {
    return <span className="text-slate-400 italic">null</span>;
  }
  if (typeof value === 'object') {
    return <span className="font-mono text-slate-500">{JSON.stringify(value)}</span>;
  }

  const str = String(value);

  if (str.startsWith('data:image/')) {
    return (
      <a href={str} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800">
        <img src={str} alt="preview" className="w-8 h-8 object-cover rounded border border-slate-200 flex-shrink-0" />
        <span className="underline text-xs">preview</span>
      </a>
    );
  }

  if (str.startsWith('data:')) {
    return (
      <a href={str} download className="text-blue-600 underline text-xs hover:text-blue-800">
        download file
      </a>
    );
  }

  if (str.length > 128) {
    const uri = `data:text/plain;charset=utf-8,${encodeURIComponent(str)}`;
    return (
      <a href={uri} download="value.txt" className="text-blue-600 underline text-xs hover:text-blue-800">
        {str.slice(0, 32)}… <span className="text-slate-400">({str.length} chars, click to download)</span>
      </a>
    );
  }

  return str;
}

function DiffTable({
  before,
  after,
}: {
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
}) {
  const allKeys = Array.from(
    new Set([...Object.keys(before ?? {}), ...Object.keys(after ?? {})])
  );

  const hasBefore = before !== null;
  const hasAfter = after !== null;

  return (
    <div className="rounded-lg border border-slate-200 overflow-hidden">
      <table className="w-full text-xs">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-3 py-2 text-left font-semibold text-slate-500 uppercase tracking-wide w-1/4">Key</th>
            {hasBefore && <th className="px-3 py-2 text-left font-semibold text-slate-500 uppercase tracking-wide">Before</th>}
            {hasAfter && <th className="px-3 py-2 text-left font-semibold text-slate-500 uppercase tracking-wide">After</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {allKeys.map((key) => {
            const bVal = before?.[key];
            const aVal = after?.[key];
            const changed = hasBefore && hasAfter && JSON.stringify(bVal) !== JSON.stringify(aVal);
            return (
              <tr key={key} className={changed ? 'bg-amber-50' : 'even:bg-slate-50'}>
                <td className="px-3 py-1.5 font-medium text-slate-600 whitespace-nowrap">{key}</td>
                {hasBefore && (
                  <td className="px-3 py-1.5 text-slate-500 break-all">{renderCellValue(bVal)}</td>
                )}
                {hasAfter && (
                  <td className="px-3 py-1.5 text-slate-700 break-all">
                    <span className="inline-flex items-center gap-1.5">
                      {changed && (
                        <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-500 flex-shrink-0" title="changed" />
                      )}
                      {renderCellValue(aVal)}
                    </span>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function ExpandableRow({ log }: { log: ActivityLog }) {
  const [open, setOpen] = useState(false);
  const hasData = log.dataBefore !== null || log.dataAfter !== null;

  return (
    <>
      <tr
        className={`hover:bg-slate-50 transition-colors ${hasData ? 'cursor-pointer' : ''}`}
        onClick={() => hasData && setOpen((v) => !v)}
      >
        <td className="px-5 py-3.5 text-sm text-slate-500 whitespace-nowrap">
          {formatDateTime(String(log.createdAt))}
        </td>
        <td className="px-5 py-3.5">
          <ActionBadge action={log.action} />
        </td>
        <td className="px-5 py-3.5">
          <TypeBadge type={log.type} />
        </td>
        <td className="px-5 py-3.5 text-sm text-slate-500 font-mono max-w-[140px] truncate" title={log.referenceId ?? ''}>
          {log.referenceId ? `${log.referenceId.slice(0, 8)}…` : '-'}
        </td>
        <td className="px-5 py-3.5 text-right">
          {hasData && (
            <span className="text-slate-400">
              {open ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
            </span>
          )}
        </td>
      </tr>

      {open && hasData && (
        <tr className="bg-slate-50 border-t border-slate-100">
          <td colSpan={5} className="px-5 py-4">
            <DiffTable before={log.dataBefore} after={log.dataAfter} />
          </td>
        </tr>
      )}
    </>
  );
}

// ── page ──────────────────────────────────────────────────────────────────────

export default function ActivityLogs() {
  const { user } = useAuth();
  const employeeId = user!.employeeId;
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const handleLimitChange = (newLimit: number) => {
    setLimit(newLimit);
    setPage(1);
  };

  const { data, isLoading, isError } = useQuery({
    queryKey: ['activity-logs', employeeId, page, limit],
    queryFn: () => getActivityLogs(employeeId, page, limit),
    enabled: !!employeeId,
  });

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Activity Logs</h1>
        <p className="text-slate-500 text-sm mt-0.5">History of all actions on your account</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity size={17} className="text-slate-500" />
            <h3 className="font-semibold text-slate-800">Recent Activity</h3>
            {data?.meta && (
              <span className="text-xs text-slate-400">{data.meta.totalItems} total</span>
            )}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <span>Show</span>
            <select
              value={limit}
              onChange={(e) => handleLimitChange(Number(e.target.value))}
              className="border border-slate-200 rounded-md px-2 py-1 text-xs text-slate-700 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              {[10, 25, 50].map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
            <span>per page</span>
          </div>
        </div>

        {isLoading ? (
          <div className="p-4 space-y-2 animate-pulse">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-12 bg-slate-100 rounded-lg" />
            ))}
          </div>
        ) : isError ? (
          <div className="py-12 text-center text-slate-400 text-sm">
            <Activity size={32} className="mx-auto mb-3 opacity-40" />
            Failed to load activity logs
          </div>
        ) : !data?.data.length ? (
          <div className="py-12 text-center text-slate-400 text-sm">
            <Activity size={32} className="mx-auto mb-3 opacity-40" />
            No activity recorded yet
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    {['Timestamp', 'Action', 'Type', 'Reference', ''].map((h, i) => (
                      <th key={i} className="text-left text-xs font-semibold text-slate-500 uppercase tracking-wide px-5 py-3 whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.data.map((log) => (
                    <ExpandableRow key={log.id} log={log} />
                  ))}
                </tbody>
              </table>
            </div>

            {data.meta && (
              <div className="px-6 py-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-400">
                  Page {data.meta.page} of {data.meta.totalPages} &bull; {data.meta.totalItems} total
                </span>
                <Pagination meta={data.meta} onPageChange={setPage} />
              </div>
            )}
          </>
        )}
      </div>

      {/* Legend */}
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Legend</p>
        <div className="flex flex-wrap gap-4">
          <div className="space-y-1.5">
            <p className="text-xs text-slate-400 mb-1">Actions</p>
            <div className="flex gap-2 flex-wrap">
              {(['CREATE', 'UPDATE', 'DELETE'] as ActivityAction[]).map((a) => (
                <ActionBadge key={a} action={a} />
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <p className="text-xs text-slate-400 mb-1">Types</p>
            <div className="flex gap-2 flex-wrap">
              {(['employee', 'daily_attendance', 'leave_request'] as ActivityType[]).map((t) => (
                <TypeBadge key={t} type={t} />
              ))}
            </div>
          </div>
        </div>
        <p className="text-xs text-slate-400 mt-3">
          Click any row with changes to expand before/after details.
        </p>
      </div>
    </div>
  );
}
