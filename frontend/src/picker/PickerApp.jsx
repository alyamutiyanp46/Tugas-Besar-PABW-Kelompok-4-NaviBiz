const roles = [
  {
    title: 'Admin & Pemerintah',
    desc: 'Kelola pengguna, UMKM, laporan, dan program pembinaan.',
    href: './admin-pemerintah.html#/login',
  },
  {
    title: 'Pemilik UMKM',
    desc: 'Kelola produk, stok, pesanan, dan laporan usaha Anda.',
    href: './pemilik-umkm.html#/login',
  },
  {
    title: 'Konsumen',
    desc: 'Temukan dan belanja produk dari UMKM lokal di sekitarmu.',
    href: './konsumen.html#/masuk',
  },
  {
    title: 'Calon Pemilik UMKM',
    desc: 'Daftarkan ide usahamu dan mulai perjalanan bisnis bersama NaviBiz.',
    href: './calon-pemilik.html#/login',
  },
];

export default function PickerApp() {
  return (
    <main className="picker">
      <h1>NaviBiz</h1>
      <p className="picker-lead">Pilih peran untuk masuk ke panel yang sesuai.</p>
      <div className="picker-grid">
        {roles.map((role) => (
          <a key={role.href} className="picker-card" href={role.href}>
            <span className="picker-card-title">{role.title}</span>
            <span className="picker-card-desc">{role.desc}</span>
          </a>
        ))}
      </div>
    </main>
  );
}
