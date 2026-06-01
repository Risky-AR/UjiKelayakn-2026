import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MEMBERSHIP_PACKAGES, rupiah, VISIT_PACKAGE } from '../services/pricing';
import BackButton from './components/BackButton';

export default function SelectService() {
  const [selected, setSelected] = useState({ type: 'visit' });
  const navigate = useNavigate();

  const activePackage = useMemo(() => {
    if (selected.type === 'visit') return VISIT_PACKAGE;
    return MEMBERSHIP_PACKAGES.find((pack) => pack.months === selected.months) || MEMBERSHIP_PACKAGES[0];
  }, [selected]);

  const continuePayment = () => {
    const query = selected.type === 'membership' ? `?duration=${activePackage.months}` : '';
    navigate(`/payment/${selected.type}${query}`);
  };

  return (
    <section className="content-band">
      <BackButton to="/dashboard" />
      <div className="tile-copy page-heading">
        <span className="eyebrow">Pilih layanan</span>
        <h1>Visit atau membership.</h1>
        <p>Paket harga mengikuti requirement: visit Rp25.000 dan membership 1 sampai 6 bulan.</p>
      </div>

      <div className="service-layout">
        <button
          className={`service-option ${selected.type === 'visit' ? 'selected' : ''}`}
          onClick={() => setSelected({ type: 'visit' })}
        >
          <span className="eyebrow">Visit</span>
          <strong>{VISIT_PACKAGE.name}</strong>
          <span>{rupiah(VISIT_PACKAGE.price)}</span>
        </button>

        <div className={`service-option tall ${selected.type === 'membership' ? 'selected' : ''}`}>
          <button className="service-head" onClick={() => setSelected({ type: 'membership', months: 1 })}>
            <span className="eyebrow">Membership</span>
            <strong>Paket Bulanan</strong>
            <span>Mulai {rupiah(MEMBERSHIP_PACKAGES[0].price)}</span>
          </button>
          <div className="package-grid">
            {MEMBERSHIP_PACKAGES.map((pack) => (
              <button
                key={pack.id}
                className={`package-chip ${selected.type === 'membership' && selected.months === pack.months ? 'selected' : ''}`}
                onClick={() => setSelected({ type: 'membership', months: pack.months })}
              >
                <span>{pack.name}</span>
                <strong>{rupiah(pack.price)}</strong>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="sticky-checkout">
        <div>
          <span className="eyebrow">Total</span>
          <strong>{activePackage.name} - {rupiah(activePackage.price)}</strong>
        </div>
        <button className="button-primary" onClick={continuePayment}>Lanjutkan Pembayaran</button>
      </div>
    </section>
  );
}
