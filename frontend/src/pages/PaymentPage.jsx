import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import { MEMBERSHIP_PACKAGES, rupiah, VISIT_PACKAGE } from '../services/pricing';
import BackButton from './components/BackButton';

export default function PaymentPage() {
  const { serviceId } = useParams();
  const navigate = useNavigate();
  const params = new URLSearchParams(window.location.search);
  const duration = Number(params.get('duration') || 1);
  const [paymentMethod, setPaymentMethod] = useState('transfer');
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const selectedPackage = useMemo(() => {
    if (serviceId === 'membership') {
      return MEMBERSHIP_PACKAGES.find((pack) => pack.months === duration) || MEMBERSHIP_PACKAGES[0];
    }
    return VISIT_PACKAGE;
  }, [duration, serviceId]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (paymentMethod === 'transfer' && !file) {
      setError('Upload bukti transfer wajib untuk pembayaran transfer.');
      return;
    }

    const formData = new FormData();
    formData.append('service_type', serviceId);
    formData.append('amount', String(selectedPackage.price));
    formData.append('payment_method', paymentMethod);
    if (serviceId === 'membership') formData.append('duration_months', String(selectedPackage.months));
    if (file) formData.append('payment_proof', file);

    setLoading(true);
    try {
      await api.post('/user/payment', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const errors = err.response?.data?.errors;
      setError(errors ? Object.values(errors).flat().join(' ') : err.response?.data?.message || 'Gagal mengirim pembayaran.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="content-band">
      <BackButton to="/select-service" />
      <div className="payment-grid">
        <div className="tile-copy">
          <span className="eyebrow">Pembayaran</span>
          <h1>{selectedPackage.name}</h1>
          <p>Transfer membutuhkan bukti gambar JPG, JPEG, atau PNG maksimal 2MB. Cash tetap masuk status pending sampai admin verifikasi.</p>
        </div>

        <form className="payment-panel" onSubmit={handleSubmit}>
          <div className="summary-box">
            <span>Layanan</span><strong>{serviceId === 'membership' ? 'Membership' : 'Visit Harian'}</strong>
            <span>Durasi</span><strong>{serviceId === 'membership' ? `${selectedPackage.months} Bulan` : '1 Hari'}</strong>
            <span>Total</span><strong>{rupiah(selectedPackage.price)}</strong>
          </div>

          <div className="segmented-control">
            <button type="button" className={paymentMethod === 'transfer' ? 'active' : ''} onClick={() => setPaymentMethod('transfer')}>Transfer</button>
            <button type="button" className={paymentMethod === 'cash' ? 'active' : ''} onClick={() => setPaymentMethod('cash')}>Cash</button>
          </div>

          {paymentMethod === 'transfer' && (
            <label className="file-input">
              <span>Transfer ke no rek ini: 1234567890 (Bank BCA)</span>
              <span>Upload bukti transfer</span>
              <input type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png" onChange={(event) => setFile(event.target.files[0])} />
              <small>{file ? file.name : 'JPG, JPEG, PNG maksimal 2MB'}</small>
            </label>
          )}

          {error && <div className="form-alert">{error}</div>}
          <button className="button-primary wide" disabled={loading} type="submit">
            {loading ? 'Mengirim...' : 'Kirim Pembayaran'}
          </button>
        </form>
      </div>
    </section>
  );
}
