(function () {
  'use strict';
  const K = window.Kotak, $ = (i) => document.getElementById(i); const L = window.LAMAN || {};
  const simpan = (v) => { try { localStorage.setItem('byLia:kotak', JSON.stringify(v)); } catch (e) { /* abaikan */ } };
  let d = { t: '', w: 0, ig: '' }, jadi = false, pilih = false, urlStory, blobStory;
  try { const s = JSON.parse(localStorage.getItem('byLia:kotak')); if (s && !K.periksaNama(s.t)) d = { t: K.nama(s.t), w: K.WARNA[s.w] ? s.w : 0, ig: K.ig(s.ig) }; } catch (e) { /* mulai baru */ }
  $('toko').value = d.t; $('ig').value = d.ig ? '@' + d.ig : '';
  if (L.reseller) $('kit').href = L.reseller.tautan;
  K.WARNA.forEach((w, i) => { const b = document.createElement('button'); b.type = 'button'; b.style.background = w[1]; b.setAttribute('aria-label', w[0]); b.onclick = () => { d.w = i; pilih = true; gambar(); if (jadi) hasil(false); }; $('warna').append(b); });
  function gambar() {
    document.body.style.setProperty('--bg', K.WARNA[d.w][4]); $('pratinjau').innerHTML = K.svg(d); [...$('warna').querySelectorAll('button')].forEach((b, i) => b.setAttribute('aria-pressed', i === d.w));
    const ok = !K.periksaNama(d.t); $('l1').classList.toggle('beres', ok); $('l2').classList.toggle('beres', ok && (pilih || jadi)); $('l3').classList.toggle('beres', ok && jadi);
  }
  const galat = (t) => { $('salah').textContent = t; $('salah').hidden = !t; };
  $('toko').addEventListener('input', () => { const t = K.nama($('toko').value); const e = K.periksaNama(t); d.t = e && t.length > 1 ? '' : t; galat(t.length > 1 ? e : ''); jadi = false; $('hasil').hidden = $('kabar').hidden = true; gambar(); });
  $('ig').addEventListener('input', () => { d.ig = K.ig($('ig').value); if (jadi) hasil(false); });
  async function hasil(gulir) {
    const u = K.tautan(d); $('hJudul').textContent = `Kotak ${d.t} sudah jadi`; $('tautan').textContent = u.replace('https://', ''); $('tautan').href = u;
    const teks = `Ada hadiah kecil dari ${d.t} untuk si kecil. Isinya lembar aktivitas yang bisa langsung dicetak, gratis.\n\nBuka kotaknya di sini: ${u}`; $('teks').textContent = teks; $('wa').href = 'https://wa.me/?text=' + encodeURIComponent(teks);
    $('hasil').hidden = $('kabar').hidden = false; if (gulir) { $('hasil').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); $('hasil').focus({ preventScroll: true }); }
    try { const n = (await K.lembar()).lembar.length; $('ketLembar').textContent = `${n} lembar A4 dengan nama ${d.t}. Bisa dikirim langsung atau dicetak untuk bonus belanja.`; } catch (e) { $('ketLembar').textContent = 'Lembar belum termuat. Periksa koneksi internet.'; }
    const b = await K.story(d); blobStory = b; if (urlStory) URL.revokeObjectURL(urlStory); urlStory = URL.createObjectURL(b); $('story').src = urlStory;
  }
  $('form').addEventListener('submit', (e) => { e.preventDefault(); d.t = K.nama($('toko').value); const g = K.periksaNama(d.t); galat(g); if (g) { $('toko').focus(); return; } if ($('ig').value.trim() && !d.ig) { galat('Nama akun Instagram-nya belum pas. Contoh: @tokobundarara'); $('ig').focus(); return; } jadi = true; simpan(d); gambar(); hasil(true); K.hitung('kotak_dibuat', { warna: K.WARNA[d.w][0], pakai_ig: d.ig ? 'ya' : 'tidak' }); });
  const kedip = (b, t) => { const l = b.dataset.l || (b.dataset.l = b.textContent); b.textContent = t; clearTimeout(b._j); b._j = setTimeout(() => { b.textContent = l; }, 1800); };
  $('salin').onclick = async () => { kedip($('salin'), (await K.salin(K.tautan(d))) ? 'Tersalin' : 'Tahan tautannya untuk menyalin'); K.hitung('kotak_salin'); };
  $('salinTeks').onclick = async () => kedip($('salinTeks'), (await K.salin($('teks').textContent)) ? 'Tersalin' : 'Tahan teksnya untuk menyalin');
  $('wa').onclick = () => K.hitung('kotak_wa');
  $('uStory').onclick = () => K.sibuk($('uStory'), 'Menyiapkan…', async () => { K.unduh(blobStory || await K.story(d), `story-${K.slug(d.t)}.png`); K.hitung('kotak_story'); });
  $('uPdf').onclick = () => K.sibuk($('uPdf'), 'Menyiapkan…', async (s) => { K.unduh(await K.pdf(d, (i, n) => s(`Halaman ${i} dari ${n}`)), `kotak-hadiah-${K.slug(d.t)}.pdf`); K.hitung('kotak_pdf_toko'); });
  $('dm').onclick = async () => { await K.salin(`Halo, ini kotak hadiah tokoku: ${K.tautan(d)}\nBoleh kabari aku kalau ada kotak baru.`); K.hitung('kotak_dm'); open('https://ig.me/m/littlefindsbylia', '_blank', 'noopener'); };
  gambar(); K.huruf().then(gambar);
  if (new URLSearchParams(location.search).get('dari')) K.hitung('kotak_datang', { dari: new URLSearchParams(location.search).get('dari') === 'buka' ? 'buka' : 'lembar' });
})();
