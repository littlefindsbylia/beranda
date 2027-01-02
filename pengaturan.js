/* PENGATURAN LAMAN LITTLEFINDSBYLIA
   Satu-satunya berkas yang perlu diubah sendiri. Ubah nilainya, simpan (commit), laman ikut berubah dalam 1-2 menit.
   true = tampil, false = sembunyi. Teks selalu di antara tanda kutip ''. */
window.LAMAN = {
  // Tulisan di sebelah label "Baru" di bagian atas laman.
  baru: { tampil: true, teks: 'Jadi dosen di Orang Kampus', tautan: 'https://kampus.littlefindsbylia.my.id' },

  // Bagian kuning "Punya toko online?". Ganti tautan setelah produk kit reseller ada di lynk.
  reseller: { tampil: true, tautan: 'https://lynk.id/kap29' },

  // Tombol paket berbayar di halaman /kalender-puasa-anak/. Kalau harga di lynk berubah, ubah juga di sini.
  ramadan: { harga: 'Rp15.000', tautan: 'https://lynk.id/kap29/evkv2lvyeok6' },

  // Kotak hadiah untuk toko. Halamannya sudah jalan di /kotak/. Ubah ke true untuk memunculkan tombolnya di laman depan.
  kotak: { tampil: false },

  // Tombol "Traktir Pak RT" di kaki laman depan, dan "Traktir penulisnya" di halaman terakhir novel yang gratis sampai tamat.
  traktir: { tampil: true, tautan: 'https://trakteer.id/littlefindsbylia', teks: 'Komik, video, dan gamenya gratis. Makananku tidak.' },

  // Toko pilihan: toko yang menandai akun kita. Contoh: [{ nama: 'Toko Bunda', instagram: 'tokobunda' }]
  tokoPilihan: [],

  // ID Google Analytics 4 (contoh 'G-ABC123XYZ'). Kosong = tidak ada yang dihitung.
  ga4: 'G-G4SP2LMP2N',

  akun: {
    instagram: 'https://www.instagram.com/littlefindsbylia',
    lynk: 'https://lynk.id/kap29',
    karyakarsa: 'https://karyakarsa.com/bylia',
  },
};
