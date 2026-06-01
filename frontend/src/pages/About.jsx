import BackButton from './components/BackButton';

export default function About() {
  return (
    <>
      <section className="product-tile parchment">
        <BackButton to="/" />
        <div className="tile-copy narrow">
          <h1>About Gym</h1>
          <p>
            GymFlow adalah pusat kebugaran modern dengan fasilitas latihan beban, kardio,
            area fungsional, dan sistem membership digital untuk memudahkan member serta admin.
          </p>
        </div>
      </section>
      <section className="product-tile light">
        <div className="feature-grid">
          <article className="utility-card">
            <h3>Visit Harian</h3>
            <p>Akses satu hari untuk latihan fleksibel tanpa komitmen bulanan.</p>
          </article>
          <article className="utility-card">
            <h3>Membership</h3>
            <p>Paket 1 sampai 6 bulan dengan status aktif setelah pembayaran diverifikasi.</p>
          </article>
          <article className="utility-card">
            <h3>Pembayaran</h3>
            <p>Transfer dengan upload bukti atau cash yang tetap masuk ke proses verifikasi admin.</p>
          </article>
        </div>
      </section>
    </>
  );
}
