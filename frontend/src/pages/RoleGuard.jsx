// src/pages/RoleGuard.jsx
import { useLocation, useNavigate } from 'react-router-dom';

export default function RoleGuard({ children }) {
  const location = useLocation();
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem('user'));

  // Jika belum login & bukan di halaman login/register → redirect
  if (!user && location.pathname !== '/login' && location.pathname !== '/register') {
    navigate('/login', { replace: true });
    return null;
  }

  // Jika sudah login, biarkan children render
  return children;
}