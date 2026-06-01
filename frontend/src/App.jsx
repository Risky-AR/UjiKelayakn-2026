import { BrowserRouter as Router, Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import About from './pages/About';
import AdminDashboard from './pages/AdminDashboard';
import Home from './pages/Home';
import Login from './pages/Login';
import PaymentPage from './pages/PaymentPage';
import Register from './pages/Register';
import SelectService from './pages/SelectService';
import UserDashboard from './pages/UserDashboard';
import VerifyPayments from './pages/VerifyPayments';

function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('user'));
  } catch {
    return null;
  }
}

function isAdmin(user) {
  return user?.role?.name === 'admin' || user?.role_id === 1;
}

function AppHeader() {
  const user = getStoredUser();
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/', { replace: true });
  };

  return (
    <>
      <header className="global-nav">
        <Link to="/" className="brand-mark">GymFlow</Link>
        <nav className="nav-links">
          <Link to="/about">About Gym</Link>
          {user && <Link to="/dashboard">Dashboard</Link>}
          {!user && <Link to="/register">Register</Link>}
          {!user ? (
            <Link className="nav-pill" to="/login">Login</Link>
          ) : (
            <button className="nav-pill" onClick={logout}>Logout</button>
          )}
        </nav>
      </header>
      <div className="sub-nav">
        <span>{user ? `Halo, ${user.name}` : 'Modern gym membership system'}</span>
        <Link className="button-primary small" to={user ? '/dashboard' : '/register'}>
          {user ? (isAdmin(user) ? 'Admin' : 'Member') : 'Daftar'}
        </Link>
      </div>
    </>
  );
}

function ProtectedRoute({ children, adminOnly = false }) {
  const token = localStorage.getItem('token');
  const user = getStoredUser();

  if (!token || !user) return <Navigate to="/login" replace />;
  if (adminOnly && !isAdmin(user)) return <Navigate to="/dashboard" replace />;

  return children;
}

function DashboardRoute() {
  const user = getStoredUser();
  if (!localStorage.getItem('token') || !user) return <Navigate to="/login" replace />;
  return isAdmin(user) ? <AdminDashboard /> : <UserDashboard />;
}

export default function App() {
  return (
    <Router>
      <div className="app-shell">
        <AppHeader />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/dashboard" element={<DashboardRoute />} />
            <Route
              path="/select-service"
              element={<ProtectedRoute><SelectService /></ProtectedRoute>}
            />
            <Route
              path="/payment/:serviceId"
              element={<ProtectedRoute><PaymentPage /></ProtectedRoute>}
            />
            <Route
              path="/admin/verify-payments"
              element={<ProtectedRoute adminOnly><VerifyPayments /></ProtectedRoute>}
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}
