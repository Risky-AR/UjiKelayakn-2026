import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import BackButton from './components/BackButton';

export default function Register() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    phone: '',
    address: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const validationMessage = (err) => {
    const errors = err.response?.data?.errors;
    if (!errors) return err.response?.data?.message || 'Gagal daftar. Coba lagi.';
    return Object.values(errors).flat().join(' ');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/auth/register', form);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(validationMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-section">
      <div className="auth-card">
        <BackButton to="/" />
        <span className="eyebrow">Register</span>
        <h1>Buat akun member</h1>
        <p>Setelah daftar, kamu bisa memilih visit atau membership dan mengirim pembayaran.</p>
        {error && <div className="form-alert">{error}</div>}
        <form className="form-stack" onSubmit={handleSubmit}>
          <input name="name" value={form.name} onChange={handleChange} placeholder="Nama lengkap" required />
          <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="Email" required />
          <input name="password" type="password" value={form.password} onChange={handleChange} placeholder="Password minimal 6 karakter" required />
          <input name="password_confirmation" type="password" value={form.password_confirmation} onChange={handleChange} placeholder="Konfirmasi password" required />
          <input name="phone" value={form.phone} onChange={handleChange} placeholder="Nomor HP" />
          <textarea name="address" value={form.address} onChange={handleChange} placeholder="Alamat" rows="3" />
          <button className="button-primary wide" disabled={loading} type="submit">
            {loading ? 'Mendaftarkan...' : 'Daftar Sekarang'}
          </button>
        </form>
        <p className="fine-text">Sudah punya akun? <Link to="/login">Login</Link></p>
      </div>
    </section>
  );
}
