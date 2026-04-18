import { NavLink } from 'react-router-dom';
import {
  User,
  Calendar,
  Clock,
  FileText,
  BarChart2,
  Users,
  Activity,
  X,
  Building2,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface Props {
  onClose?: () => void;
}

const navItems = [
  { to: '/information', label: 'Information', icon: User },
  { to: '/absence', label: 'Absence', icon: Calendar },
  { to: '/daily-attendance', label: 'Daily Attendance', icon: Clock },
  { to: '/leave-request', label: 'Leave Request', icon: FileText },
  { to: '/summary', label: 'Summary', icon: BarChart2 },
  { to: '/activity-logs', label: 'Activity Logs', icon: Activity },
];

const hrItems = [
  { to: '/employees', label: 'Employees', icon: Users },
];

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
    isActive
      ? 'bg-blue-600 text-white'
      : 'text-slate-300 hover:bg-slate-700 hover:text-white'
  }`;

export default function Sidebar({ onClose }: Props) {
  const { isHR } = useAuth();

  return (
    <div className="h-full flex flex-col bg-slate-800">
      <div className="px-4 py-5 border-b border-slate-700 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <Building2 size={18} className="text-white" />
          </div>
          <div>
            <p className="font-bold text-white text-sm leading-tight">Dexa</p>
            <p className="text-xs text-slate-400 leading-tight">Absence Dashboard</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="md:hidden text-slate-400 hover:text-white p-1 rounded"
        >
          <X size={18} />
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={linkClass} onClick={onClose}>
            <Icon size={18} className="flex-shrink-0" />
            {label}
          </NavLink>
        ))}

        {isHR && (
          <>
            <div className="pt-4 pb-2 px-3">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest">
                HR Management
              </p>
            </div>
            {hrItems.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} className={linkClass} onClick={onClose}>
                <Icon size={18} className="flex-shrink-0" />
                {label}
              </NavLink>
            ))}
          </>
        )}
      </nav>

      <div className="p-4 border-t border-slate-700">
        <p className="text-xs text-slate-500 text-center">
          &copy; {new Date().getFullYear()} Dexa Group
        </p>
      </div>
    </div>
  );
}
