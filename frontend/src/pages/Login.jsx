import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import BackButton from './components/BackButton';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (localStorage.getItem('token') && localStorage.getItem('user')) {
      navigate('/dashboard', { replace: true });
    }
  }, [navigate]);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/auth/login', form);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Login gagal. Pastikan server Laravel berjalan.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-section">
      <div className="auth-card">
        <BackButton to="/" />
        <span className="eyebrow">JWT Login</span>
        <h1>Masuk ke GymFlow</h1>
        <p>Gunakan akun member atau admin untuk membuka dashboard yang sesuai.</p>
        {error && <div className="form-alert">{error}</div>}
        <form className="form-stack" onSubmit={handleSubmit}>
          <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="Email" required />
          <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="Password" required />
          <button className="button-primary wide" disabled={loading} type="submit">
            {loading ? 'Memproses...' : 'Login'}
          </button>
        </form>
        <p className="fine-text">Belum punya akun? <Link to="/register">Register</Link></p>
      </div>
    </section>
  );
}
