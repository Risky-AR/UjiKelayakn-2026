import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { rupiah, statusLabel } from '../services/pricing';
import BackButton from './components/BackButton';

export default function VerifyPayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const loadPayments = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/verify-payments');
      setPayments(res.data?.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadPayments();
  }, []);

  const verify = async (id, status) => {
    setBusyId(id);
    try {
      await api.post(`/admin/verify-payment/${id}`, { status });
      await loadPayments();
    } finally {
      setBusyId(null);
    }
  };

  const reopen = async (id) => {
    await api.post(`/admin/reopen-payment/${id}`);
    await loadPayments();
  };

  const viewProof = async (payment) => {
    const response = await api.get(`/admin/payment-proof/${payment.id}`, { responseType: 'blob' });
    const blob = new Blob([response.data], {
      type: response.headers['content-type'] || 'image/png',
    });
    const url = window.URL.createObjectURL(blob);
    window.open(url, '_blank', 'noopener,noreferrer');
    setTimeout(() => window.URL.revokeObjectURL(url), 60000);
  };

  return (
    <section className="content-band">
      <BackButton to="/dashboard" />
      <div className="table-panel">
        <div className="table-heading">
          <div>
            <span className="eyebrow">Admin</span>
            <h1>Verifikasi Pembayaran</h1>
          </div>
          <Link className="button-secondary" to="/dashboard">Dashboard</Link>
        </div>

        {loading ? (
          <p>Memuat pembayaran pending dan rejected...</p>
        ) : payments.length === 0 ? (
          <p>Tidak ada pembayaran pending atau rejected.</p>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nama</th>
                  <th>Layanan</th>
                  <th>Metode</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Bukti</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment.id}>
                    <td>#{payment.id}</td>
                    <td>{payment.user?.name || '-'}</td>
                    <td>{payment.membership?.type === 'membership' ? `${payment.membership.duration_months} Bulan` : 'Visit Harian'}</td>
                    <td>{payment.payment_method}</td>
                    <td>{rupiah(payment.amount)}</td>
                    <td><span className={`status-badge ${payment.payment_status}`}>{statusLabel(payment.payment_status)}</span></td>
                    <td>
                      {payment.payment_proof?.file_path ? (
                        <button className="text-button" onClick={() => viewProof(payment)}>Lihat</button>
                      ) : '-'}
                    </td>
                    <td className="button-cell">
                      {payment.payment_status === 'rejected' ? (
                        <button className="button-secondary small" disabled={busyId === payment.id} onClick={() => reopen(payment.id)}>Kembalikan</button>
                      ) : (
                        <>
                          <button className="button-primary small" disabled={busyId === payment.id} onClick={() => verify(payment.id, 'success')}>Success</button>
                          <button className="button-secondary danger small" disabled={busyId === payment.id} onClick={() => verify(payment.id, 'rejected')}>Reject</button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
