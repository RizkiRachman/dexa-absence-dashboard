import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/context/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import Layout from '@/components/Layout';
import Login from '@/pages/Login';
import Information from '@/pages/Information';
import Absence from '@/pages/Absence';
import DailyAttendance from '@/pages/DailyAttendance';
import LeaveRequest from '@/pages/LeaveRequest';
import Summary from '@/pages/Summary';
import Employees from '@/pages/AllAbsences';
import ActivityLogs from '@/pages/ActivityLogs';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30_000 },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route element={<ProtectedRoute />}>
              <Route element={<Layout />}>
                <Route index element={<Navigate to="/information" replace />} />
                <Route path="information" element={<Information />} />
                <Route path="absence" element={<Absence />} />
                <Route path="daily-attendance" element={<DailyAttendance />} />
                <Route path="leave-request" element={<LeaveRequest />} />
                <Route path="summary" element={<Summary />} />
                <Route path="activity-logs" element={<ActivityLogs />} />
                <Route element={<ProtectedRoute requireHR />}>
                  <Route path="employees" element={<Employees />} />
                </Route>
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
