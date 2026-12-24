/* Mesin kotak hadiah: dipakai halaman pembuat dan halaman pembuka. Semua dibuat di HP pemakai, tanpa server.
   Kredit littlefindsbylia dan kode QR menyatu dengan gambar lembar, pada baris yang sama dengan nama toko. */
window.Kotak = (function () {
  'use strict';
  const K = { SITUS: 'https://littlefindsbylia.my.id/', DASAR: new URL('.', document.currentScript.src).href };
  // [nama, warna kotak, gelap, pita, latar halaman]
  K.WARNA = [['Hijau laut', '#2F9A92', '#22766F', '#F3C661', '#DDF0ED'], ['Jingga', '#E9853B', '#C46621', '#FFF3D6', '#FDEBD9'], ['Merah bata', '#CB5641', '#A34130', '#F6D98B', '#FBE3DC'], ['Ungu', '#6A5FA3', '#4F4681', '#F6D98B', '#E8E4F4'], ['Kuning', '#EDB53C', '#C89022', '#C95B45', '#FBF0D2']];
  const KASAR = /(anjing|bangsat|kontol|memek|ngentot|jancok|asu\b|babi\b|tolol|goblok|pepek|lonte|pelacur|bokep|porno|judi|slot\s*gacor|togel|fuck|shit|bitch)/i;
  K.nama = (s) => String(s || '').normalize('NFC').replace(/[^\p{L}\p{N} &'.,+!_-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 28);
  K.periksaNama = (s) => {
    const n = K.nama(s); if (n.length < 2) return 'Tulis nama tokonya dulu.';
    const polos = n.toLowerCase().replace(/[4@]/g, 'a').replace(/3/g, 'e').replace(/[1!]/g, 'i').replace(/0/g, 'o').replace(/5/g, 's').replace(/[._*-]/g, '');
    if (KASAR.test(n) || KASAR.test(polos)) return 'Nama ini tidak bisa dipakai. Coba nama toko yang lain.';
    if (/(https?:|www\.|\.(com|id|net|xyz|link|site|shop)\b|\d{7,})/i.test(n)) return 'Isi dengan nama toko saja, tanpa tautan atau nomor.';
    if (!/[a-z\u00c0-\u024f]/i.test(n)) return 'Nama toko perlu ada hurufnya.';
    return '';
  };
  K.ig = (s) => { const x = String(s || '').trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/^@/, '').replace(/[/?].*$/, ''); return /^[\w.]{1,30}$/.test(x) ? x : ''; };
  K.tautan = (d) => `${K.SITUS}kotak/buka/?t=${encodeURIComponent(d.t).replace(/%20/g, '+')}&w=${d.w + 1}${d.ig ? '&ig=' + d.ig : ''}`;
  K.dariTautan = () => { const q = new URLSearchParams(location.search); const t = K.nama(q.get('t')); if (K.periksaNama(t)) return null; const w = Math.min(K.WARNA.length, Math.max(1, parseInt(q.get('w'), 10) || 1)) - 1; return { t, w, ig: K.ig(q.get('ig')) }; };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  K.esc = esc;

  K.svg = (d, tanpaNama) => {
    const [, a, b, p] = K.WARNA[d.w]; const n = d.t || 'Nama Tokomu'; const uk = Math.min(34, 420 / Math.max(8, n.length));
    const lembar = (k, x) => `<g class="lbr ${k}" transform="translate(0 72)"><rect x="${x}" y="150" width="120" height="166" rx="7" fill="#fff" stroke="#D5DEDC" stroke-width="2"/><path d="M${x + 16} 176h64M${x + 16} 194h88" stroke="#17393A" stroke-width="6" stroke-linecap="round"/><circle cx="${x + 60}" cy="250" r="30" fill="none" stroke="#17393A" stroke-width="4"/><path d="M${x + 46} 246h.1M${x + 74} 246h.1" stroke="#17393A" stroke-width="7" stroke-linecap="round"/><path d="M${x + 50} 260q10 9 20 0" fill="none" stroke="#17393A" stroke-width="4" stroke-linecap="round"/></g>`;
    return `<svg viewBox="0 0 420 420" role="img" aria-label="Kotak hadiah dari ${esc(n)}" xmlns="http://www.w3.org/2000/svg"><ellipse cx="210" cy="398" rx="165" ry="14" fill="#17393A" opacity=".14"/><rect x="66" y="196" width="288" height="60" fill="${b}"/>${lembar('l1', 150)}${lembar('l2', 150)}${lembar('l3', 150)}<path d="M58 214H362V380Q362 396 346 396H74Q58 396 58 380Z" fill="${a}"/><rect x="190" y="214" width="40" height="182" fill="${p}"/><rect x="84" y="268" width="252" height="76" rx="12" fill="#FFF9EE"/>${tanpaNama ? '' : `<text x="210" y="${306 + uk * 0.34}" text-anchor="middle" font-family="'Baloo 2',sans-serif" font-weight="700" font-size="${uk}" fill="#17393A">${esc(n)}</text>`}<g class="tutup"><rect x="44" y="164" width="332" height="58" rx="10" fill="${b}"/><rect x="190" y="164" width="40" height="58" fill="${p}"/><path d="M210 166C150 90 96 96 108 134 116 160 170 164 210 166ZM210 166C270 90 324 96 312 134 304 160 250 164 210 166Z" fill="${p}"/><path d="M210 166C174 126 142 118 138 132 136 146 176 158 210 166ZM210 166C246 126 278 118 282 132 284 146 244 158 210 166Z" fill="${b}" opacity=".38"/><circle cx="210" cy="164" r="17" fill="${p}"/><circle cx="210" cy="164" r="17" fill="${b}" opacity=".2"/></g></svg>`;
  };

  // ---------------- gambar ----------------
  let hurufSiap; K.huruf = () => (hurufSiap = hurufSiap || Promise.all(["700 40px 'Baloo 2'", '700 20px Nunito', '400 20px Nunito'].map((f) => document.fonts.load(f))).catch(() => {}));
  const muat = (u) => new Promise((ya, tak) => { const i = new Image(); i.onload = () => ya(i); i.onerror = () => tak(new Error('Gambar tidak termuat')); i.src = u; });
  const gambarKotak = async (x, d, kiri, atas, sisi) => { // label digambar di kanvas supaya hurufnya sama dengan di laman
    const g = await muat('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(K.svg(d, true).replace('<svg ', '<svg width="840" height="840" '))); x.drawImage(g, kiri, atas, sisi, sisi);
    const s = sisi / 420, uk = Math.min(34, 420 / Math.max(8, d.t.length)); x.fillStyle = '#17393A'; x.textAlign = 'center'; x.font = `700 ${uk * s}px 'Baloo 2'`; x.fillText(d.t, kiri + 210 * s, atas + (306 + uk * 0.34) * s);
  };
  let daftar; K.lembar = () => (daftar = daftar || fetch(K.DASAR + 'lembar/daftar.json', { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(); return r.json(); }));
  K.urlLembar = (l) => K.DASAR + 'lembar/' + encodeURIComponent(l.berkas);
  const muatkan = (x, t, f, uk, lebar, min) => { do { x.font = f.replace('$', uk); uk -= 2; } while (x.measureText(t).width > lebar && uk > min); return uk + 2; };
  function qr(x, teks, kiri, atas, sisi) { const q = window.qrcode(0, 'M'); q.addData(teks); q.make(); const n = q.getModuleCount(), s = Math.floor(sisi / (n + 4)), w = s * (n + 4); x.fillStyle = '#fff'; x.fillRect(kiri, atas, w, w); x.fillStyle = '#17393A'; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) x.fillRect(kiri + (c + 2) * s, atas + (r + 2) * s, s, s); return w; }
  const kanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const LB = 1240, TG = 1754, PITA = 176; // A4, 150 titik per inci

  function bingkai(x, d, logo) { // pita kredit bawah + tulisan tepi, menyatu dengan gambar
    const [, a] = K.WARNA[d.w]; const y = TG - PITA; x.fillStyle = a; x.fillRect(0, y, LB, PITA); x.fillStyle = '#17393A'; x.globalAlpha = 0.28; x.fillRect(0, y, LB, PITA); x.globalAlpha = 1;
    const lq = qr(x, K.SITUS + 'kotak/?dari=lembar', LB - 40 - 148, y + 14, 148);
    x.save(); x.beginPath(); x.arc(108, y + PITA / 2, 54, 0, 7); x.fillStyle = '#fff'; x.fill(); x.beginPath(); x.arc(108, y + PITA / 2, 49, 0, 7); x.clip(); x.drawImage(logo, 59, y + PITA / 2 - 49, 98, 98); x.restore();
    const lebar = LB - 40 - lq - 24 - 186; x.fillStyle = '#fff'; x.textBaseline = 'alphabetic'; x.textAlign = 'left';
    muatkan(x, `${d.t} × littlefindsbylia`, "700 $px 'Baloo 2'", 46, lebar, 22); x.fillText(`${d.t} × littlefindsbylia`, 186, y + 80);
    muatkan(x, 'Boleh dibagikan gratis, tidak untuk dijual. Buat kotakmu: littlefindsbylia.my.id', '700 $px Nunito', 25, lebar, 14); x.fillText('Boleh dibagikan gratis, tidak untuk dijual. Buat kotakmu: littlefindsbylia.my.id', 186, y + 122);
    x.fillStyle = 'rgba(23,57,58,.42)'; x.font = '700 17px Nunito'; const t = `Hadiah dari ${d.t}, dibuat dengan littlefindsbylia`;
    [[24, -1], [LB - 24, 1]].forEach(([px, s]) => { x.save(); x.translate(px, (TG - PITA) / 2); x.rotate(s * Math.PI / 2); x.textAlign = 'center'; x.fillText(t, 0, 6); x.restore(); });
  }
  K.halaman = async (d, maju) => {
    await K.huruf(); const L = await K.lembar(); const logo = await muat(K.DASAR + '../aset/logo.jpg'); const out = []; const [, a, b, p, bg] = K.WARNA[d.w];
    { // halaman pembuka: nama toko besar
      const [c, x] = kanvas(LB, TG); x.fillStyle = bg; x.fillRect(0, 0, LB, TG); x.textAlign = 'center'; x.fillStyle = '#17393A'; x.font = "700 40px Nunito"; x.fillText('Hadiah kecil dari', LB / 2, 190);
      const u = muatkan(x, d.t, "700 $px 'Baloo 2'", 132, LB - 180, 40); x.fillText(d.t, LB / 2, 200 + u); await gambarKotak(x, d, 190, 350, 860);
      x.fillStyle = '#17393A'; x.font = "700 54px 'Baloo 2'"; x.fillText(`${L.lembar.length} lembar untuk bermain di rumah`, LB / 2, 1350); x.font = '400 34px Nunito'; x.fillText('Cetak di kertas A4, siapkan pensil warna.', LB / 2, 1410); if (d.ig) { x.font = '700 34px Nunito'; x.fillText('Instagram @' + d.ig, LB / 2, 1475); } bingkai(x, d, logo); out.push(c); }
    for (const l of L.lembar) {
      const g = await muat(K.urlLembar(l)); const [c, x] = kanvas(LB, TG); x.fillStyle = '#fff'; x.fillRect(0, 0, LB, TG); const wm = LB - 100, hm = TG - PITA - 44, s = Math.min(wm / g.naturalWidth, hm / g.naturalHeight), w = g.naturalWidth * s, h = g.naturalHeight * s; x.drawImage(g, (LB - w) / 2, 22 + (hm - h) / 2, w, h); bingkai(x, d, logo); out.push(c); if (maju) maju(out.length, L.lembar.length + 1); await new Promise((r) => setTimeout(r));
    }
    return out;
  };
  const keBlob = (c, t, q) => new Promise((r) => c.toBlob(r, t, q));
  // PDF paling sederhana: satu JPEG per halaman A4. Tidak ada lapisan teks yang bisa dihapus.
  K.pdf = async (d, maju) => {
    const hal = await K.halaman(d, maju); const enc = new TextEncoder(); const bag = []; let pos = 0; const letak = []; const tulis = (v) => { const u = typeof v === 'string' ? enc.encode(v) : v; bag.push(u); pos += u.length; }; const obj = (n, f) => { letak[n] = pos; tulis(`${n} 0 obj\n`); f(); tulis('\nendobj\n'); };
    const hex = (s) => '<FEFF' + [...s].map((ch) => { const c = ch.codePointAt(0); return c > 0xffff ? '' : c.toString(16).padStart(4, '0').toUpperCase(); }).join('') + '>';
    tulis('%PDF-1.4\n%âãÏÓ\n'); const n = hal.length; obj(1, () => tulis('<</Type/Catalog/Pages 2 0 R>>')); obj(2, () => tulis(`<</Type/Pages/Count ${n}/Kids[${hal.map((_, i) => `${4 + i * 3} 0 R`).join(' ')}]>>`));
    obj(3, () => tulis(`<</Title${hex('Kotak hadiah dari ' + d.t)}/Author${hex('littlefindsbylia')}/Producer${hex('littlefindsbylia.my.id/kotak')}>>`));
    for (let i = 0; i < n; i++) { const o = 4 + i * 3; const j = new Uint8Array(await (await keBlob(hal[i], 'image/jpeg', 0.86)).arrayBuffer()); hal[i].width = 0; const isi = 'q 595.28 0 0 841.89 0 0 cm /G Do Q'; obj(o, () => tulis(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</G ${o + 1} 0 R>>>>/Contents ${o + 2} 0 R>>`)); obj(o + 1, () => { tulis(`<</Type/XObject/Subtype/Image/Width ${LB}/Height ${TG}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>\nstream\n`); tulis(j); tulis('\nendstream'); }); obj(o + 2, () => tulis(`<</Length ${isi.length}>>\nstream\n${isi}\nendstream`)); }
    const x = pos, total = 4 + n * 3; tulis(`xref\n0 ${total}\n0000000000 65535 f \n`); for (let i = 1; i < total; i++) tulis(String(letak[i]).padStart(10, '0') + ' 00000 n \n'); tulis(`trailer\n<</Size ${total}/Root 1 0 R/Info 3 0 R>>\nstartxref\n${x}\n%%EOF`);
    return new Blob(bag, { type: 'application/pdf' });
  };
  K.story = async (d) => {
    await K.huruf(); const [c, x] = kanvas(1080, 1920); const [, a, b, p, bg] = K.WARNA[d.w]; const logo = await muat(K.DASAR + '../aset/logo.jpg'); x.fillStyle = bg; x.fillRect(0, 0, 1080, 1920);
    x.textAlign = 'center'; x.fillStyle = '#17393A'; x.font = '700 46px Nunito'; x.fillText('Ada hadiah kecil dari', 540, 330); const u = muatkan(x, d.t, "700 $px 'Baloo 2'", 128, 920, 44); x.fillText(d.t, 540, 345 + u);
    await gambarKotak(x, d, 130, 520, 820); x.font = "700 58px 'Baloo 2'"; x.fillText('Ketuk untuk membuka kotaknya', 540, 1430); x.font = '400 40px Nunito'; x.fillText('Lembar aktivitas anak, gratis', 540, 1490);
    x.fillStyle = '#17393A'; x.fillRect(0, 1720, 1080, 200); x.save(); x.beginPath(); x.arc(150, 1820, 58, 0, 7); x.fillStyle = '#fff'; x.fill(); x.beginPath(); x.arc(150, 1820, 52, 0, 7); x.clip(); x.drawImage(logo, 98, 1768, 104, 104); x.restore(); x.textAlign = 'left'; x.fillStyle = '#fff'; x.font = "700 40px 'Baloo 2'"; x.fillText('Dibuat dengan littlefindsbylia', 236, 1812); x.font = '400 30px Nunito'; x.fillText('littlefindsbylia.my.id', 236, 1856); return keBlob(c, 'image/png');
  };
  K.slug = (t) => t.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'toko';
  K.unduh = (blob, nama) => { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = nama; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); };
  K.salin = async (t) => { try { await navigator.clipboard.writeText(t); return true; } catch (e) { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); const ok = document.execCommand('copy'); a.remove(); return ok; } };
  K.hitung = (n, d) => { if (window.hitung) window.hitung(n, d); }; // nama toko tidak pernah dikirim
  K.sibuk = async (t, teks, f) => { const lama = t.textContent; t.disabled = true; t.textContent = teks; try { await f((s) => { t.textContent = s; }); t.textContent = lama; } catch (e) { t.textContent = 'Gagal. Ketuk untuk coba lagi'; setTimeout(() => { t.textContent = lama; }, 3000); } t.disabled = false; };
  return K;
})();
