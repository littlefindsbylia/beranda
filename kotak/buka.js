(function () {
  'use strict';
  const K = window.Kotak, $ = (i) => document.getElementById(i); const d = K.dariTautan(); if (!d) { location.replace('../'); return; }
  const tenang = matchMedia('(prefers-reduced-motion:reduce)').matches;
  document.body.style.setProperty('--bg', K.WARNA[d.w][4]); $('judul').textContent = `Hadiah kecil dari ${d.t}`; document.title = `Hadiah dari ${d.t}`; $('kotak').innerHTML = K.svg(d); K.hitung('kotak_lihat');
  function konfeti() { if (tenang) return; const w = document.createElement('div'); w.className = 'kertas-konfeti'; const c = ['#E9853B', '#2F9A92', '#F3C661', '#CB5641', '#6A5FA3']; for (let i = 0; i < 46; i++) { const k = document.createElement('i'); k.style.cssText = `left:${Math.random() * 100}%;background:${c[i % 5]};animation-duration:${2.2 + Math.random() * 1.8}s;animation-delay:${Math.random() * 0.5}s`; w.append(k); } document.body.append(w); setTimeout(() => w.remove(), 5200); }
  let sudah = false;
  $('kotak').onclick = async () => {
    if (sudah) return; sudah = true; $('kotak').classList.add('terbuka'); $('kotak').removeAttribute('aria-label'); $('ajak').hidden = true; setTimeout(konfeti, 250); K.hitung('kotak_dibuka');
    try { const L = await K.lembar(); $('ket').innerHTML = `Isinya <b>${L.lembar.length} lembar aktivitas</b> untuk dikerjakan di rumah.`; $('deret').innerHTML = L.lembar.map((l) => `<figure><img src="${K.esc(K.urlLembar(l))}" alt="">${K.esc(l.judul)}</figure>`).join(''); } catch (e) { $('ket').textContent = 'Isinya belum termuat. Periksa koneksi, lalu muat ulang halaman ini.'; $('unduh').hidden = true; }
    if (d.ig) { const a = document.createElement('a'); a.href = 'https://www.instagram.com/' + d.ig; a.target = '_blank'; a.rel = 'noopener nofollow'; a.textContent = `Ikuti @${d.ig} di Instagram`; a.style.fontWeight = '700'; $('ikut').append(a); $('ikut').hidden = false; }
    $('isi').hidden = false;
  };
  $('unduh').onclick = () => K.sibuk($('unduh'), 'Menyiapkan…', async (s) => { K.unduh(await K.pdf(d, (i, n) => s(`Halaman ${i} dari ${n}`)), `hadiah-dari-${K.slug(d.t)}.pdf`); K.hitung('kotak_pdf_pelanggan'); });
})();
