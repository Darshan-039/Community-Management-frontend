import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Pages
import HomePage          from './pages/HomePage';
import LoginPage         from './pages/LoginPage';
import DashboardPage     from './pages/DashboardPage';
import PublicSubmitPage  from './pages/PublicSubmitPage';
import PublicResultsPage from './pages/PublicResultsPage';
import ResultListPage    from './pages/ResultListPage';
import PendingResultsPage from './pages/PendingResultsPage';
import TopRankersPage    from './pages/TopRankersPage';
import ProfilePage       from './pages/ProfilePage';
import NotFoundPage      from './pages/NotFoundPage';

// Layout
import DashboardLayout from './components/common/DashboardLayout';

const Spinner = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
  </div>
);

// Only admin can access dashboard
const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  if (!user)              return <Navigate to="/login" replace />;
  if (user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
};

// Login page: redirect to dashboard if already admin, else show login
const LoginRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  if (user && user.role === 'admin') return <Navigate to="/dashboard" replace />;
  return children;
};

export default function App() {
  return (
    <Routes>
      {/* ── Public routes ── */}
      <Route path="/"       element={<HomePage />} />
      <Route path="/submit" element={<PublicSubmitPage />} />
      <Route path="/results" element={<PublicResultsPage />} />

      {/* ── Admin login only ── */}
      <Route path="/login"    element={<LoginRoute><LoginPage /></LoginRoute>} />

      {/* ── Register & any other auth path → redirect home ── */}
      <Route path="/register" element={<Navigate to="/" replace />} />

      {/* ── Admin dashboard ── */}
      <Route path="/dashboard" element={<AdminRoute><DashboardLayout /></AdminRoute>}>
        <Route index           element={<DashboardPage />} />
        <Route path="results"  element={<ResultListPage />} />
        <Route path="pending"  element={<PendingResultsPage />} />
        <Route path="top-rankers" element={<TopRankersPage />} />
        <Route path="profile"  element={<ProfilePage />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
