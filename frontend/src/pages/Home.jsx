import { Link } from 'react-router-dom';
import { MEMBERSHIP_PACKAGES, rupiah, VISIT_PACKAGE } from '../services/pricing';

const heroImage = 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1800&q=85';

export default function Home() {
  return (
    <>
      <section className="hero-tile photo-tile" style={{ backgroundImage: `url(${heroImage})` }}>
        <div className="hero-copy">
          <h1>GymFlow</h1>
          <p>Kelola visit harian, membership, pembayaran, dan verifikasi admin dalam satu sistem yang bersih.</p>
          <div className="action-row">
            <Link className="button-primary" to="/register">Mulai sekarang</Link>
            <Link className="button-secondary dark" to="/about">About Gym</Link>
          </div>
        </div>
      </section>

      <section className="product-tile light">
        <div className="tile-copy">
          <p>Pilih visit harian atau membership bulanan, lalu bayar transfer atau cash.</p>
        </div>
        <div className="pricing-grid">
          <article className="utility-card">
            <span className="eyebrow">Visit</span>
            <h3>{VISIT_PACKAGE.name}</h3>
            <p className="price">{rupiah(VISIT_PACKAGE.price)}</p>
            <Link className="text-link" to="/register">Pilih visit</Link>
          </article>
          {MEMBERSHIP_PACKAGES.map((pack) => (
            <article className="utility-card" key={pack.id}>
              <span className="eyebrow">Membership</span>
              <h3>{pack.name}</h3>
              <p className="price">{rupiah(pack.price)}</p>
              <Link className="text-link" to="/register">Pilih paket</Link>
            </article>
          ))}
        </div>
      </section>

    </>
  );
}
