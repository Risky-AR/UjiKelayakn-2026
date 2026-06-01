import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { downloadBlob } from '../services/download';
import { rupiah, statusLabel } from '../services/pricing';
import BackButton from './components/BackButton';

export default function AdminDashboard() {
  const user = JSON.parse(localStorage.getItem('user'));
  const [dashboard, setDashboard] = useState(null);
  const [activeMembers, setActiveMembers] = useState([]);
  const [inactiveMembers, setInactiveMembers] = useState([]);
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [dashRes, activeRes, inactiveRes, visitsRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/active-members'),
        api.get('/admin/inactive-members'),
        api.get('/admin/daily-visits'),
      ]);
      setDashboard(dashRes.data?.data || null);
      setActiveMembers(activeRes.data?.data || []);
      setInactiveMembers(inactiveRes.data?.data || []);
      setVisits(visitsRes.data?.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, []);

  const exportPdf = async (type) => {
    const endpoint = type === 'members' ? '/admin/export-members' : '/admin/export-transactions';
    const filename = type === 'members' ? 'laporan-member.pdf' : 'laporan-transaksi.pdf';
    await downloadBlob(api.get(endpoint, { responseType: 'blob' }), filename);
  };

  const deleteMember = async (member) => {
    const confirmed = window.confirm(`Hapus member ${member.name}? Semua transaksi, membership, visit, dan bukti pembayaran terkait akan ikut terhapus.`);
    if (!confirmed) return;

    await api.delete(`/admin/members/${member.id}`);
    await loadData();
  };

  const reopenPayment = async (transaction) => {
    await api.post(`/admin/reopen-payment/${transaction.id}`);
    await loadData();
  };

  const stats = dashboard?.stats || {};

  return (
    <>
      <section className="product-tile dark dashboard-hero">
        <BackButton to="/" />
        <div className="tile-copy">
          <span className="eyebrow">Dashboard Admin</span>
          <h1>Kelola GymFlow, {user?.name || 'Admin'}.</h1>
          <p>Verifikasi pembayaran, pantau member aktif dan tidak aktif, lihat visit harian, lalu export PDF.</p>
          <div className="action-row">
            <Link className="button-primary" to="/admin/verify-payments">Verifikasi Pembayaran</Link>
            <button className="button-secondary dark" onClick={() => exportPdf('transactions')}>Export Transaksi</button>
          </div>
        </div>
      </section>

      <section className="content-band">
        <div className="dashboard-grid">
          <StatCard label="Total member" value={stats.total_members || 0} />
          <StatCard label="Member aktif" value={stats.active_memberships || 0} />
          <StatCard label="Member tidak aktif" value={stats.inactive_members || 0} />
          <StatCard label="Pending" value={stats.pending_payments || 0} />
          <StatCard label="Visit hari ini" value={stats.daily_visits_today || 0} />
        </div>

        <div className="admin-actions">
          <Link className="utility-card action-card" to="/admin/verify-payments">
            <span className="eyebrow">Pembayaran</span>
            <h3>Buka verifikasi</h3>
            <p>Setujui atau tolak pembayaran pending.</p>
          </Link>
          <button className="utility-card action-card" onClick={() => exportPdf('members')}>
            <span className="eyebrow">PDF</span>
            <h3>Export member</h3>
            <p>Unduh laporan member aktif dan tidak aktif.</p>
          </button>
          <button className="utility-card action-card" onClick={() => exportPdf('transactions')}>
            <span className="eyebrow">PDF</span>
            <h3>Export transaksi</h3>
            <p>Unduh laporan semua transaksi.</p>
          </button>
        </div>

        {loading ? <p>Memuat dashboard...</p> : (
          <>
            <MemberTable title="Member Aktif" members={activeMembers} onDelete={deleteMember} />
            <MemberTable title="Member Tidak Aktif" members={inactiveMembers} onDelete={deleteMember} />
            <VisitTable visits={visits} />
            <RecentTransactions transactions={dashboard?.recent_transactions || []} onReopen={reopenPayment} />
          </>
        )}
      </section>
    </>
  );
}

function StatCard({ label, value }) {
  return (
    <article className="utility-card stat-card">
      <span className="eyebrow">{label}</span>
      <h3>{value}</h3>
    </article>
  );
}

function MemberTable({ title, members, onDelete }) {
  return (
    <div className="table-panel">
      <div className="table-heading"><h2>{title}</h2></div>
      {members.length === 0 ? <p>Belum ada data.</p> : (
        <div className="table-scroll">
          <table>
            <thead><tr><th>Nama</th><th>Email</th><th>HP</th><th>Status terakhir</th><th>Aksi</th></tr></thead>
            <tbody>
              {members.map((member) => {
                const latest = member.memberships?.[0];
                return (
                  <tr key={member.id}>
                    <td>{member.name}</td>
                    <td>{member.email}</td>
                    <td>{member.phone || '-'}</td>
                    <td>{latest ? statusLabel(latest.status) : 'Belum ada membership'}</td>
                    <td>
                      <button className="button-secondary danger small" onClick={() => onDelete(member)}>Hapus</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function VisitTable({ visits }) {
  return (
    <div className="table-panel">
      <div className="table-heading"><h2>Data Visit Harian</h2></div>
      {visits.length === 0 ? <p>Belum ada visit.</p> : (
        <div className="table-scroll">
          <table>
            <thead><tr><th>Nama</th><th>Tanggal</th><th>Check in</th><th>Check out</th></tr></thead>
            <tbody>
              {visits.map((visit) => (
                <tr key={visit.id}>
                  <td>{visit.user?.name || '-'}</td>
                  <td>{visit.visit_date}</td>
                  <td>{visit.check_in_time}</td>
                  <td>{visit.check_out_time || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function RecentTransactions({ transactions, onReopen }) {
  return (
    <div className="table-panel">
      <div className="table-heading"><h2>Transaksi Terbaru</h2></div>
      {transactions.length === 0 ? <p>Belum ada transaksi.</p> : (
        <div className="table-scroll">
          <table>
            <thead><tr><th>Nama</th><th>Layanan</th><th>Status</th><th>Total</th><th>Aksi</th></tr></thead>
            <tbody>
              {transactions.map((item) => (
                <tr key={item.id}>
                  <td>{item.user?.name || '-'}</td>
                  <td>{item.membership?.type === 'membership' ? `${item.membership.duration_months} Bulan` : 'Visit Harian'}</td>
                  <td><span className={`status-badge ${item.payment_status}`}>{statusLabel(item.payment_status)}</span></td>
                  <td>{rupiah(item.amount)}</td>
                  <td>
                    {item.payment_status === 'rejected' ? (
                      <button className="button-secondary small" onClick={() => onReopen(item)}>Kembalikan</button>
                    ) : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
