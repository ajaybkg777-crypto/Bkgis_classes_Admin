import Schools from './pages/Schools';
import NavigationScroll from './components/NavigationScroll';
import { lazy, Suspense } from 'react';
import { Route, Routes, Navigate, Link, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import AdminLayout from './layouts/AdminLayout';
import Login from './pages/auth/Login';
import Courses from './pages/Courses';
import WebsiteEditor from './pages/WebsiteEditor';
import Records from './pages/Records';
import Staff from './pages/Staff';
import Audit from './pages/Audit';
const Dashboard = lazy(() => import('./pages/dashboard/Dashboard'));
const TalentManagement=lazy(()=>import('./pages/talent/TalentManagement'));
function DashboardPage({ preview = false }) {
  return <Suspense fallback={<div className="skeleton" style={{ height: 220, width: '100%' }} role="status"><span className="sr-only">Loading dashboard…</span></div>}><Dashboard preview={preview} /></Suspense>;
}

function ProtectedRoute({ children }) {
  const { status } = useAuth();
  const location = useLocation();
  if (status === 'checking') return <main className="session-loading" role="status">Checking your session…</main>;
  return status === 'authenticated' ? children : <Navigate to="/login" replace state={{ from: location.pathname + location.search + location.hash }} />;
}
export default function App() {
  return <ToastProvider><AuthProvider><NavigationScroll/><Routes>
    <Route path="/login" element={<Login />} />
    <Route path="/" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}><Route index element={<DashboardPage />} /><Route path="schools" element={<Schools />} /><Route path="courses" element={<Courses />} /><Route path="website/:section" element={<WebsiteEditor />} /><Route path="manage/:resource" element={<Records />} /><Route path="staff" element={<Staff />} /><Route path="activity" element={<Audit />} /><Route path="talent" element={<Suspense fallback={<p role="status">Loading talent exam management...</p>}><TalentManagement /></Suspense>} /></Route>
    <Route path="/preview" element={<AdminLayout preview />}><Route index element={<DashboardPage preview />} /></Route>
    <Route path="*" element={<main className="not-found"><h1>Page not found</h1><p>This address does not exist.</p><Link className="button primary" to="/">Back to dashboard</Link></main>} />
  </Routes></AuthProvider></ToastProvider>;
}

