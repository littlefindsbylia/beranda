(function () {
  'use strict';
  const L = window.LAMAN || {}; const $ = (id) => document.getElementById(id);
  const baca = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const tulis = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* abaikan */ } };

  // tautan ke luar laman dibuka di tab baru, tautan di dalam laman tetap di tab yang sama
  const luar = (a) => { if (a.host === location.host) { a.removeAttribute('target'); a.removeAttribute('rel'); } else { a.target = '_blank'; a.rel = 'noopener'; } };
  // sakelar dari pengaturan.js
  if (L.baru) { if (!L.baru.tampil) $('pilBaru').hidden = true; else { $('pilTeks').textContent = L.baru.teks; $('pilBaru').href = L.baru.tautan; luar($('pilBaru')); } }
  if (L.reseller) { if (!L.reseller.tampil) { $('reseller').hidden = true; document.querySelector('.ke-reseller').hidden = true; } else { $('tblReseller').href = L.reseller.tautan; luar($('tblReseller')); } }
  $('tblKotak').hidden = !(L.kotak && L.kotak.tampil);
  if ((L.tokoPilihan || []).length) {
    const p = $('tokoPilihan'); p.append('Toko pilihan: ');
    L.tokoPilihan.forEach((t, i) => { if (i) p.append(', '); const ig = String(t.instagram || '').replace(/[^\w.]/g, ''); const a = document.createElement(ig ? 'a' : 'span'); a.textContent = t.nama; if (ig) { a.href = 'https://www.instagram.com/' + ig; luar(a); } p.append(a); });
    p.hidden = false;
  }

  // tombol Traktir Pak RT di kaki laman
  const T = L.traktir; if (window.Traktir && T && T.tampil) { const w = $('traktir'); w.innerHTML = Traktir.html({ ket: T.teks, tautan: T.tautan, klik: 'traktir' }); w.hidden = false; }

  // Pak RT
  const S = 'aset/pakrt-santai.webp', N = 'aset/pakrt-sinis.webp', K = 'aset/pakrt-kaget.webp';
  const jam = new Date().getHours(); const pernah = baca('byLia:mampir');
  const sapa = pernah ? [N, 'Balik lagi? Sandalnya masih di tempat yang sama.']
    : jam < 4 || jam >= 22 ? [N, 'Jam segini belum tidur? Ya sudah, masuk.'] : [S, 'Masuk saja. Sandalnya dilepas.'];
  const garis = [sapa, [N, 'Kamar mana pun boleh. Asal jangan berisik.'], [K, 'Lho, kok saya yang diketuk? Pintunya di sana.'], [N, 'Masih di sini? Bagus. Duduk dulu.'], [S, 'Kamar 04 paling sepi. Yang baca novel memang begitu.'], [K, 'Itu sandal siapa di teras? Bukan punya saya.']];
  let i = 0; const img = document.querySelector('#ketuk img');
  const pasang = () => { img.src = garis[i][0]; $('ucapan').textContent = garis[i][1]; };
  pasang(); tulis('byLia:mampir', Date.now());
  $('ketuk').addEventListener('click', () => { i = (i + 1) % garis.length; pasang(); if (i === 1) { [N, K].forEach((x) => { new Image().src = x; }); window.hitung && hitung('ketuk_pakrt'); } });

  // rak novel mengikuti novel/daftar.json
  const KET = { tamat: 'Sudah tamat', ongoing: 'Sedang berjalan', segera: 'Segera rilis', gratis: 'Gratis sampai tamat' };
  const ket = (n) => n.status === 'segera' ? `Segera rilis${n.estimasi ? ', ' + n.estimasi : ''}` : n.status === 'ongoing' ? 'Sedang berjalan, bab baru di KaryaKarsa' : n.status === 'gratis' ? KET.gratis : `Sudah tamat, ${n.bab_gratis} bab pertama gratis`;
  fetch('novel/daftar.json', { cache: 'no-cache' }).then((r) => r.json()).then((d) => {
    const semua = d.novel || []; if (!semua.length) return;
    const utama = semua.find((n) => n.unggulan) || semua.find((n) => n.status === 'tamat') || semua.find((n) => n.status !== 'segera') || semua[0];
    const url = `novel/${encodeURIComponent(utama.slug)}/`;
    $('nvBuku').href = $('nvTombol').href = url; const g = $('nvBuku').querySelector('img'); g.src = url + 'sampul.jpg'; g.alt = 'Sampul novel ' + utama.judul;
    $('nvJudul').textContent = utama.judul; $('nvHook').textContent = utama.hook || ''; $('nvStatus').textContent = ket(utama);
    $('nvTombol').textContent = utama.ada_teks ? 'Baca dari bab 1, gratis' : 'Buka bukunya';
    const wadah = $('nvLain'); wadah.textContent = '';
    if (semua.length > 1) $('nvSemua').textContent = `Lihat semua ${semua.length} novel`;
    const lain = semua.filter((n) => n !== utama); // yang sudah bisa dibaca dulu, coming soon hanya pengisi
    lain.filter((n) => n.status !== 'segera').concat(lain.filter((n) => n.status === 'segera')).slice(0, 2).forEach((n) => {
      const a = document.createElement('a'); a.className = 'nv-kecil'; a.href = `novel/${encodeURIComponent(n.slug)}/`;
      const im = document.createElement('img'); im.loading = 'lazy'; im.alt = ''; im.src = a.getAttribute('href') + 'sampul.jpg';
      const s = document.createElement('span'), b = document.createElement('b'), k = document.createElement('small'); b.textContent = n.judul; k.textContent = ket(n); s.append(b, k); a.append(im, s); wadah.append(a);
    });
    // pembaca yang kembali: ajak melanjutkan, bukan mulai dari awal
    const akhir = semua.map((n) => ({ n, s: baca('byLia:novel:' + n.slug) })).filter((x) => x.s && x.s.waktu && !x.s.selesai).sort((a, b) => b.s.waktu - a.s.waktu)[0];
    if (akhir) { const p = $('pilLanjut'); p.href = `novel/${encodeURIComponent(akhir.n.slug)}/#baca`; p.textContent = `Lanjut baca ${akhir.n.judul}, bab ${akhir.s.b}`; p.hidden = false; }
  }).catch(() => { /* isi bawaan di HTML tetap dipakai */ });
})();
