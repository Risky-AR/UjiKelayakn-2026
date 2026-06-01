import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { downloadBlob } from '../services/download';
import { rupiah, statusLabel } from '../services/pricing';
import BackButton from './components/BackButton';

export default function UserDashboard() {
  const user = JSON.parse(localStorage.getItem('user'));
  const [membership, setMembership] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [membershipRes, transactionRes] = await Promise.all([
        api.get('/user/membership'),
        api.get('/user/transactions'),
      ]);
      setMembership(membershipRes.data?.data || null);
      setTransactions(transactionRes.data?.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, []);

  const downloadReceipt = async (id) => {
    await downloadBlob(
      api.get(`/user/download-receipt/${id}`, { responseType: 'blob' }),
      `struk-gymflow-${id}.pdf`,
    );
  };

  return (
    <>
      <section className="product-tile parchment dashboard-hero">
        <BackButton to="/" />
        <div className="tile-copy">
          <span className="eyebrow">Dashboard User</span>
          <h1>Halo, {user?.name}</h1>
          <p>Pilih layanan, pantau status transaksi, dan download struk PDF dari riwayat pembayaran.</p>
          <Link className="button-primary" to="/select-service">Pilih Layanan</Link>
        </div>
      </section>

      <section className="content-band">
        <div className="dashboard-grid">
          <article className="utility-card">
            <span className="eyebrow">Membership</span>
            <h3>{membership ? statusLabel(membership.status) : 'Belum aktif'}</h3>
            <p>{membership ? `${membership.type === 'membership' ? 'Membership' : 'Visit Harian'} sampai ${membership.end_date}` : 'Belum ada membership aktif.'}</p>
          </article>
          <article className="utility-card">
            <span className="eyebrow">Transaksi</span>
            <h3>{transactions.length}</h3>
            <p>Total transaksi yang pernah dibuat oleh akun ini.</p>
          </article>
          <article className="utility-card dark-card">
            <span className="eyebrow">Aksi</span>
            <h3>Bayar paket baru</h3>
            <Link className="button-secondary dark" to="/select-service">Buka paket</Link>
          </article>
        </div>

        <div className="table-panel">
          <div className="table-heading">
            <div>
              <span className="eyebrow">Riwayat transaksi</span>
              <h2>Status pembayaran</h2>
            </div>
          </div>
          {loading ? (
            <p>Memuat data...</p>
          ) : transactions.length === 0 ? (
            <p>Belum ada transaksi.</p>
          ) : (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Layanan</th>
                    <th>Metode</th>
                    <th>Status</th>
                    <th>Total</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((item) => (
                    <tr key={item.id}>
                      <td>#{item.id}</td>
                      <td>{item.membership?.type === 'membership' ? `${item.membership.duration_months} Bulan` : 'Visit Harian'}</td>
                      <td>{item.payment_method}</td>
                      <td><span className={`status-badge ${item.payment_status}`}>{statusLabel(item.payment_status)}</span></td>
                      <td>{rupiah(item.amount)}</td>
                      <td>
                        <button className="text-button" onClick={() => downloadReceipt(item.id)}>Download PDF</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
