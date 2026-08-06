import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/Layout';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { AlertsPage, AuditLogsPage, DashboardPage, DepartmentsPage, DevicesPage, InterfacesPage, IpAllocationsPage, LoginPage, SettingsPage, SubnetsPage, VlansPage } from './pages';

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/devices" element={<DevicesPage />} />
          <Route path="/subnets" element={<SubnetsPage />} />
          <Route path="/ip-allocations" element={<IpAllocationsPage />} />
          <Route path="/departments" element={<DepartmentsPage />} />
          <Route path="/vlans" element={<VlansPage />} />
          <Route path="/interfaces" element={<InterfacesPage />} />
          <Route path="/alerts" element={<AlertsPage />} />
          <Route path="/audit-logs" element={<AuditLogsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}