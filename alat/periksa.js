// Memeriksa data novel sebelum terbit: node alat/periksa.js
const fs = require('fs'), path = require('path'); const D = path.join(__dirname, '..', 'novel'); let salah = 0; const galat = (t) => { salah++; console.error('SALAH: ' + t); };
const d = JSON.parse(fs.readFileSync(path.join(D, 'daftar.json'))); const folder = fs.readdirSync(D, { withFileTypes: true }).filter((x) => x.isDirectory()).map((x) => x.name);
folder.forEach((f) => { if (!d.novel.some((n) => n.slug === f)) galat(`folder ${f} tidak ada di daftar.json`); });
d.novel.forEach((n) => {
  ['index.html', 'buku.json', 'sampul.jpg', 'bagikan.jpg'].forEach((x) => { if (!fs.existsSync(path.join(D, n.slug, x))) galat(`${n.slug}/${x} belum ada`); });
  const b = JSON.parse(fs.readFileSync(path.join(D, n.slug, 'buku.json')));
  (b.bab || []).forEach((x) => { if (x.isi && n.status !== 'gratis' && !(x.no <= n.bab_gratis)) galat(`${n.slug}: naskah bab ${x.no} terbuka padahal berbayar`); if ((x.teaser || '').length > 320) galat(`${n.slug}: cuplikan bab ${x.no} terlalu panjang`); });
  const k = b.kunci; if (k) { // kunci naskah hanya boleh terbuka pada novel traktir yang sudah rilis; kode tidak pernah ada di repo
    const tr = k.cara === 'traktir'; if (tr !== !!k.isi) galat(`${n.slug}: kunci naskah ${k.isi ? 'terbuka padahal bukan traktir' : 'traktir tidak ada'}`); if (tr && n.status === 'segera') galat(`${n.slug}: coming soon tidak boleh memakai traktir`); if (k.kode) galat(`${n.slug}: kode ikut terkirim`);
    if (!fs.existsSync(path.join(D, n.slug, 'terkunci.json'))) galat(`${n.slug}/terkunci.json belum ada`);
  }
  console.log(`${n.judul}: ${n.status}, ${(b.bab || []).filter((x) => x.isi).length} bab terbuka, ${(b.bab || []).filter((x) => !x.isi).length} hanya judul`);
});
console.log(salah ? `${salah} masalah` : 'Aman.'); process.exitCode = salah ? 1 : 0;
