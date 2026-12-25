(function () {
  'use strict';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const baca = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const jalur = (n) => encodeURIComponent(n.slug) + '/';
  const ajak = { tamat: (n) => (n.ada_teks ? `Baca ${n.bab_gratis} bab gratis` : 'Buka bukunya'), ongoing: (n) => (n.ada_teks ? `Baca ${n.bab_gratis} bab gratis` : 'Lihat bab yang sudah terbit'), segera: (n) => (n.estimasi ? `Rilis ${esc(n.estimasi)}` : 'Baca sinopsisnya'), gratis: () => 'Baca sampai tamat, gratis' };
  const PAPAN = [['gratis', 'Gratis sampai tamat'], ['tamat', 'Sudah tamat'], ['ongoing', 'Sedang berjalan'], ['segera', 'Segera rilis']];
  fetch('daftar.json', { cache: 'no-cache' }).then((r) => r.json()).then((d) => {
    const s = d.novel || []; let h = '';
    const l = s.map((n) => ({ n, p: baca('byLia:novel:' + n.slug) })).filter((x) => x.n.ada_teks && x.p && x.p.waktu && !x.p.selesai).sort((a, b) => b.p.waktu - a.p.waktu)[0];
    if (l) h += `<a class="lanjut" href="${jalur(l.n)}#baca"><img src="${jalur(l.n)}sampul.jpg" alt=""><span style="flex:1"><b>Lanjut baca, bab ${esc(l.p.b)}</b><small>${esc(l.n.judul)}</small><i><u style="width:${Math.max(4, Math.min(100, +l.p.persen || 0))}%"></u></i></span></a>`;
    PAPAN.forEach(([k, t]) => { let x = s.filter((n) => n.status === k); if (k === 'segera') x = x.slice(0, 2); if (!x.length) return; h += `<section class="papan${x.length > 1 ? ' lebar' : ''}"><h2>${t}</h2><div class="isi">${x.map((n) => `<a class="buku-rak" href="${jalur(n)}"><img loading="lazy" src="${jalur(n)}sampul.jpg" alt="Sampul ${esc(n.judul)}"><span><b>${esc(n.judul)}</b><em>${esc(n.hook || n.sinopsis)}</em><small>${ajak[k](n)}</small></span></a>`).join('')}</div></section>`; });
    document.getElementById('rak').innerHTML = h;
    const T = window.LAMAN && LAMAN.traktir, w = document.getElementById('traktir');
    if (w && T && T.tampil && window.Traktir) { w.innerHTML = Traktir.html({ teks: 'Traktir penulisnya', tautan: T.tautan, klik: 'traktir_rak_novel' }); w.hidden = false; }
  }).catch(() => { document.getElementById('rak').innerHTML = '<p class="redup">Rak belum bisa dimuat. Coba muat ulang halaman ini.</p>'; });
})();
