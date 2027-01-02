# Laman littlefindsbylia

Situs statis di https://littlefindsbylia.my.id (GitHub Pages, cabang `main`, tanpa server).

| Alamat | Isi |
|---|---|
| `/` | Laman depan: game, YouTube, komik, novel, si kecil, reseller |
| `/novel/` | Rak novel. Tiap novel punya folder sendiri dengan pembaca yang dibalik seperti buku |
| `/kalender-puasa-anak/` | Kalender puasa anak, PDF gratis, dengan satu tombol ke paket Ramadan di lynk |
| `/kotak/` | Pembuat kotak hadiah untuk toko. Sudah jalan, tombolnya di laman depan masih disembunyikan |

## Yang bisa diubah sendiri: `pengaturan.js`
Buka berkasnya di GitHub, tekan ikon pensil, ubah, lalu Commit.
- `baru`: tulisan di sebelah label "Baru".
- `reseller.tautan`: ganti setelah produk kit reseller ada di lynk.
- `ramadan`: harga dan tautan tombol paket lengkap di halaman kalender puasa.
- `kotak.tampil`: ubah ke `true` untuk memunculkan tombol kotak hadiah.
- `traktir`: tombol Trakteer di kaki laman dan di bawah rak novel, dan di akhir novel gratis. `tampil: false` untuk menyembunyikan semuanya.
- `tokoPilihan`: toko yang menandai akun kita.
- `ga4`: ID Google Analytics. Kosong berarti tidak ada yang dihitung.

## Menambah atau memperbarui novel
Dari Novela Studio, tab Ekspor, panel **Ekspor ke laman byLia**. Jangan menulis naskah bab berbayar ke repo ini: semua isi repo bisa dibaca umum.
- Novel coming soon tampil semua di bagian paling bawah rak, tanpa batas jumlah, dari rilis terdekat. Tanpa perkiraan rilis, labelnya "Segera" dan letaknya di belakang. Tulis perkiraan rilis dengan bulan dan tahun, misalnya `Februari 2027`.
- Laman depan menampilkan satu novel utama dan dua judul lain yang sudah bisa dibaca.
- Kalau `novel/pembaca.js` atau `novel/novel.css` diubah, naikkan `?v=` di `novel/*/index.html` dan `VERSI_BERKAS` di `js/laman.js` Novela Studio.

- `sitemap.xml` ditulis ulang oleh Novela Studio setiap ada ekspor. Halaman yang bukan novel dicatat di `sitemap-laman.xml`, yang tidak ikut ditulis ulang. Keduanya disebut di `robots.txt`.

Periksa kapan saja: `node alat/periksa.js`.

## Mengganti lembar kotak hadiah
1. Unggah gambar lembar (PNG atau JPG, tegak, lebar sekitar 1240 piksel) ke `kotak/lembar/`. Nama toko, kredit, dan kode QR ditambahkan otomatis, jadi gambarnya tidak perlu menyisakan tempat.
2. Ubah `kotak/lembar/daftar.json`: judul dan nama berkas tiap lembar.


## Yang dihitung (setelah `ga4` diisi)
`klik` (per tombol, termasuk `traktir`, `traktir_rak_novel`, dan `traktir_novel`), `buka_bab1`, `selesai_gratis`, `klik_beli` (per novel), `unduh_kalender`, `klik_paket_ramadan`, `kotak_dibuat`, `kotak_dibuka`, `kotak_pdf_toko`, `kotak_pdf_pelanggan`. Nama toko tidak ikut dikirim.

Huruf: Baloo 2, Nunito, Playfair Display, Literata (SIL OFL). Kode QR: qrcode-generator (MIT).
