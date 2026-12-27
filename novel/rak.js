(function () {
  'use strict';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const baca = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const jalur = (n) => encodeURIComponent(n.slug) + '/';
  const ajak = { tamat: (n) => (n.buka === 'traktir' ? 'Baca semua, traktir seikhlasnya' : n.ada_teks ? `Baca ${n.bab_gratis} bab gratis` : 'Buka bukunya'), ongoing: (n) => (n.ada_teks ? `Baca ${n.bab_gratis} bab gratis${n.buka === 'traktir' ? ', lalu traktir seikhlasnya' : ''}` : 'Lihat bab yang sudah terbit'), gratis: () => 'Baca sampai tamat, gratis' };
  const PAPAN = [['gratis', 'Gratis sampai tamat'], ['tamat', 'Sudah tamat'], ['ongoing', 'Sedang berjalan']];
  // Estimasi berupa teks bebas ("Februari 2027", "awal Maret 2027", "15 April 2027"). Hasilnya angka untuk mengurutkan; tanpa tahun atau bulan yang dikenali = paling belakang.
  const BULAN = ['jan', 'feb', 'mar', 'apr', 'me[iy]', 'jun', 'jul', 'agu|aug', 'sep', 'o[kc]t', 'nov', 'de[sc]'].map((x) => new RegExp('\\b(?:' + x + ')', 'i'));
  function waktuRilis(t) {
    t = String(t || ''); const th = (t.match(/\b20\d\d\b/) || [])[0]; if (!th) return Infinity;
    const angka = t.match(/\b(0?[1-9]|1[0-2])[/.-]20\d\d\b/); let bl = BULAN.findIndex((x) => x.test(t)); if (bl < 0 && angka) bl = angka[1] - 1;
    const tg = t.match(/\b(0?[1-9]|[12]\d|3[01])\s+[a-z]/i); const hr = /\bawal\b/i.test(t) ? 5 : /\b(pertengahan|tengah)\b/i.test(t) ? 15 : /\bakhir\b/i.test(t) ? 28 : tg ? +tg[1] : 31;
    if (bl < 0) return th * 10000 + (hr === 5 ? 399 : hr === 15 ? 799 : 1299); // "awal 2027", "pertengahan 2027", atau tahun saja
    return th * 10000 + (bl + 1) * 100 + hr;
  }
  const kapan = (n) => (!n.estimasi ? 'Segera' : waktuRilis(n.estimasi) === Infinity ? esc(n.estimasi) : `Rilis ${esc(n.estimasi)}`);
  const kartuSegera = (n, i, semua) => `<a class="${semua.length > 1 ? 'buku-segera' : 'buku-rak'}" href="${jalur(n)}"><img loading="lazy" src="${jalur(n)}sampul.jpg" alt="Sampul ${esc(n.judul)}"><span><b>${esc(n.judul)}</b>${n.genre ? `<em>${esc(n.genre)}</em>` : ''}<small>${kapan(n)}</small>${n.buka ? '<strong class="duluan">Baca duluan</strong>' : ''}</span></a>`;
  fetch('daftar.json', { cache: 'no-cache' }).then((r) => r.json()).then((d) => {
    const s = d.novel || []; let h = '';
    const l = s.map((n) => ({ n, p: baca('byLia:novel:' + n.slug) })).filter((x) => (x.n.ada_teks || x.n.buka) && x.p && x.p.waktu && !x.p.selesai).sort((a, b) => b.p.waktu - a.p.waktu)[0];
    if (l) h += `<a class="lanjut" href="${jalur(l.n)}#baca"><img src="${jalur(l.n)}sampul.jpg" alt=""><span style="flex:1"><b>Lanjut baca, bab ${esc(l.p.b)}</b><small>${esc(l.n.judul)}</small><i><u style="width:${Math.max(4, Math.min(100, +l.p.persen || 0))}%"></u></i></span></a>`;
    PAPAN.forEach(([k, t]) => { const x = s.filter((n) => n.status === k); if (!x.length) return; h += `<section class="papan${x.length > 1 ? ' lebar' : ''}"><h2>${t}</h2><div class="isi">${x.map((n) => `<a class="buku-rak" href="${jalur(n)}"><img loading="lazy" src="${jalur(n)}sampul.jpg" alt="Sampul ${esc(n.judul)}"><span><b>${esc(n.judul)}</b><em>${esc(n.hook || n.sinopsis)}</em><small>${ajak[k](n)}</small></span></a>`).join('')}</div></section>`; });
    // Segera rilis: semua judul tampil, dari rilis terdekat. Dua judul atau lebih = deretan sampul; satu judul = kartu biasa supaya sejajar dengan papan di sebelahnya
    const segera = s.filter((n) => n.status === 'segera').map((n, i) => ({ n, i, w: waktuRilis(n.estimasi) })).sort((a, b) => (a.w === b.w ? a.i - b.i : a.w < b.w ? -1 : 1)).map((x) => x.n);
    if (segera.length) h += `<section class="papan segera${segera.length > 1 ? ' lebar' : ''}"><h2>Segera rilis</h2><div class="${segera.length > 1 ? 'deret' : 'isi'}">${segera.map(kartuSegera).join('')}</div></section>`;
    document.getElementById('rak').innerHTML = h;
    // Pak RT: mengajak baca duluan bila ada novel segera yang bisa dibuka, kalau tidak ada tetap tombol traktir
    const T = window.LAMAN && LAMAN.traktir, w = document.getElementById('traktir'), dl = segera.find((n) => n.buka);
    if (w && window.Traktir && (dl || (T && T.tampil))) { w.innerHTML = dl ? Traktir.html({ ket: 'Tidak sabar menunggu rilis? Pak RT pegang kuncinya.', teks: `Baca duluan ${dl.judul}`, tautan: jalur(dl), dalam: true, klik: 'rak_baca_duluan' }) : Traktir.html({ teks: 'Traktir penulisnya', tautan: T.tautan, klik: 'traktir_rak_novel' }); w.hidden = false; }
  }).catch(() => { document.getElementById('rak').innerHTML = '<p class="redup">Rak belum bisa dimuat. Coba muat ulang halaman ini.</p>'; });
})();
