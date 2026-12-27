/* Halaman satu novel + pembaca flipbook byLia.
   Isi datang dari buku.json di folder novel ini. Bab terkunci hanya punya judul dan cuplikan.
   Bila novel punya N.kunci, naskahnya ada di terkunci.json dalam bentuk teracak. Cara membukanya (N.kunci.cara):
   traktir = pembaca membuka Trakteer, lalu kembali; kunci naskahnya ada di buku.json, pembayarannya tidak bisa diperiksa dari sini.
   dm      = kode dikirim lewat DM Instagram. Novel "segera" selalu dm, juga berkas lama yang belum punya cara.
   (tanpa cara, sudah rilis) = berkas lama: kode dari Trakteer dengan harga tetap, sampai dikirim ulang dari Novela Studio. */
(function () {
  'use strict';
  const $ = (s, a) => (a || document).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const url = (u) => (/^https:\/\//i.test(u || '') ? esc(u) : '');
  const ambil = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  const taruh = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* mode privat */ } };
  const hitung = (n, d) => { if (window.hitung) window.hitung(n, Object.assign({ novel: SLUG }, d)); };
  const SLUG = document.body.dataset.slug;
  const IG = (window.LAMAN && LAMAN.akun && LAMAN.akun.instagram) || 'https://www.instagram.com/littlefindsbylia';
  const tenang = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const LS_KUNCI = 'byLia:kunci:' + SLUG, LS_TRAKTIR = 'byLia:traktir:' + SLUG;
  const DM = 'https://ig.me/m/' + (IG.replace(/[?#].*$/, '').split('/').filter(Boolean).pop() || 'littlefindsbylia');
  let N, BAB, POS, SET, BEBASAN = null, TERBUKA = false;

  const ikon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const IK = { tutup: ikon('<path d="M6 6l12 12M18 6L6 18"/>'), isi: ikon('<path d="M4 6h16M4 12h16M4 18h10"/>'), aa: ikon('<path d="M3 18L8.5 5 14 18M5 13.5h7M16 18l2.7-7 2.6 7M16.8 15.8h3.8"/>'), pita: ikon('<path d="M7 4h10v16l-5-4-5 4z"/>'), kiri: ikon('<path d="M15 5l-7 7 7 7"/>'), kanan: ikon('<path d="M9 5l7 7-7 7"/>') };

  // ------------------------------------------------------------ tombol beli sesuai status
  const tb = (kelas, href, teks, asal) => (url(href) ? `<a class="${kelas}" href="${url(href)}" target="_blank" rel="noopener" data-beli="${asal}">${teks}</a>` : '');
  const bisaKunci = () => !!(N.kunci && !TERBUKA);
  const cara = () => (!N.kunci ? '' : N.status === 'segera' ? 'dm' : N.kunci.cara || 'lama');
  const rupiah = () => 'Rp' + String(N.kunci.harga).replace(/\B(?=(\d{3})+$)/g, '.');
  // Tombol utama sesuai cara buka. Tautannya tetap tautan biasa supaya jalan juga di browser dalam Instagram dan Threads.
  function pembuka() {
    const c = cara(), T = window.LAMAN && LAMAN.traktir;
    if (c === 'traktir') return { teks: 'Traktir seikhlasnya, lalu baca', tautan: url(T && T.tautan) ? T.tautan : 'https://trakteer.id/littlefindsbylia', data: 'data-ke-traktir' };
    if (c === 'dm') return { teks: N.status === 'segera' ? 'Mau baca duluan? DM kami' : 'Mau lanjut baca? DM kami', tautan: DM, data: 'data-ke-dm' };
    return { kunci: true, teks: `Buka kunci, ${rupiah()}` };
  }
  const tombolBiasa = (o) => (o.kunci ? `<button class="tbl" data-kunci>${o.teks}</button>` : `<a class="tbl" href="${esc(o.tautan)}" target="_blank" rel="noopener" ${o.data}>${o.teks}</a>`);
  const tombolKembali = () => `<div class="kembali" data-kembali${menunggu() ? '' : ' hidden'}><button class="tbl" data-sudah-kembali>Sudah kembali? Buka novelnya</button><p role="status"></p></div>`;
  const kabarDM = () => '<p class="kabar-dm" role="status" hidden></p>';
  // Kartu ajakan di halaman novel: Pak RT yang bergerak menjaga kuncinya, makanannya terisi saat tombolnya ditekan
  function kartuKunci() {
    if (!bisaKunci()) return ''; const sg = N.status === 'segera'; const isi = isiKunci().replace(/^./, (c) => c.toUpperCase());
    const c = cara(), o = pembuka(); const tombol = window.Traktir && Traktir.tombol ? Traktir.tombol(o) : tombolBiasa(o); const kode = '<button class="polos kecil-tbl" data-kunci="kode">Sudah punya kode?</button>';
    const bawah = c === 'traktir' ? `<p class="kk-kecil">Setelah dari Trakteer, kembali ke sini. Novelnya langsung terbuka dan dibaca di website ini.</p>${tombolKembali()}`
      : c === 'dm' ? `<p class="kk-kecil">Judul novelnya ikut tersalin, tinggal tempel di DM Instagram.</p>${kabarDM()}<p class="kk-kecil">${kode}</p>`
        : `<p class="kk-kecil">Bayarnya ${N.kunci.mangkuk} makanan kucing di Trakteer, sekali saja. ${kode}</p>`;
    return `<section class="traktir kartu-kunci">${window.Traktir && Traktir.gambar ? Traktir.gambar() : ''}<div class="kk-teks"><h2>${sg ? 'Baca duluan sebelum rilis' : 'Kuncinya dijaga Pak RT'}</h2><p>${isi} ${sg ? `sudah siap dibaca${N.estimasi ? `, tanpa menunggu ${esc(N.estimasi)}` : ''}.` : `terbuka ${c === 'traktir' ? 'setelah kamu traktir Pak RT. Jumlahnya seikhlasnya' : c === 'dm' ? 'di sini dengan kode yang kami kirim lewat DM' : 'langsung di sini'}.`}${susulan()}</p></div>${tombol}${bawah}</section>`;
  }
  function tombolBeli(kedua, tanpaKunci) {
    const t = N.tautan || {}; const kk = t.karyakarsa, ly = t.lynk; const g = kedua || 'tbl garis';
    if (TERBUKA) { // sudah membayar: jangan ditawari lagi. Yang mentraktir seikhlasnya tetap melihat edisi lengkap dan KaryaKarsa.
      if (cara() === 'traktir') return (N.status === 'tamat' ? tb(g, ly, 'Beli lengkap di lynk', 'lynk') : '') + tb(g, kk, 'Per bab di KaryaKarsa', 'karyakarsa');
      return N.status === 'segera' ? `<a class="${g}" href="${esc(IG)}" target="_blank" rel="noopener" data-klik="ikuti_ig">Kabari saya saat rilis</a>` : '';
    }
    if (bisaKunci()) {
      const o = pembuka(), c = cara(); const utama = tanpaKunci ? '' : (window.Traktir && Traktir.tombol ? Traktir.html(Object.assign({ ket: 'Kuncinya dijaga Pak RT' }, o)) : tombolBiasa(o)) + (c === 'traktir' ? tombolKembali() : c === 'dm' ? kabarDM() + '<button class="polos" data-kunci="kode">Sudah punya kode?</button>' : '');
      if (N.status === 'segera') return utama + `<a class="${g}" href="${esc(IG)}" target="_blank" rel="noopener" data-klik="ikuti_ig">Kabari saya saat rilis</a>`;
      return utama + (N.status === 'tamat' ? tb(g, ly, 'Beli lengkap di lynk', 'lynk') : '') + tb(g, kk, 'Per bab di KaryaKarsa', 'karyakarsa');
    }
    if (N.status === 'tamat') return (ly ? tb('tbl', ly, 'Beli lengkap di lynk', 'lynk') + tb(g, kk, 'Atau per bab di KaryaKarsa', 'karyakarsa') : tb('tbl', kk, 'Baca sampai tamat di KaryaKarsa', 'karyakarsa'));
    if (N.status === 'ongoing') return tb('tbl', kk, 'Lanjut di KaryaKarsa', 'karyakarsa');
    if (N.status === 'segera') return `<a class="tbl" href="${esc(IG)}" target="_blank" rel="noopener" data-klik="ikuti_ig">Ikuti Instagram untuk kabar rilis</a>`;
    return '';
  }

  // Coming soon: ajak membaca novel yang gratis sampai tamat; kalau belum ada, ke rak
  function sambilMenunggu() {
    if (N.status !== 'segera') return ''; const g = BEBASAN, f = g ? `../${encodeURIComponent(g.slug)}/` : '../';
    return `<a class="lanjut" href="${f}" data-klik="segera_baca_gratis">${g ? `<img src="${f}sampul.jpg" alt="">` : ''}<span><b>Sambil menunggu, baca yang gratis</b><small>${g ? esc(g.judul) : 'Novel lain di rak'}</small></span></a>`;
  }

  // ------------------------------------------------------------ halaman novel
  const paragraf = (t) => String(t || '').split(/\n{2,}/).filter(Boolean).map((p) => `<p>${esc(p)}</p>`).join('');
  function gambarHalaman() {
    const bebas = BAB.filter((b) => b.isi); const ada = bebas.length > 0; const t = N.tautan || {};
    const lanjut = ada && POS.waktu && !POS.selesai;
    const st = { tamat: 'Sudah tamat', ongoing: 'Sedang berjalan', segera: 'Segera rilis' + (N.estimasi ? ', ' + esc(N.estimasi) : ''), gratis: 'Gratis sampai tamat' }[N.status] || '';
    const bacaT = TERBUKA && !lanjut ? 'Baca sekarang' : lanjut ? `Lanjut dari bab ${POS.b}` : N.status === 'gratis' ? 'Baca sampai tamat, gratis' : `Baca ${bebas.length} bab gratis`;
    const nGratis = N.bab_gratis || 0;
    $('#app').innerHTML = `<div class="novel">
      <div class="sisi">${ada ? `<button class="buku-besar bisa" data-buka aria-label="Buka buku ${esc(N.judul)}">` : '<div class="buku-besar">'}<span class="isi-buku"></span><img src="sampul.jpg" alt="Sampul ${esc(N.judul)}">${ada ? '</button><small>Ketuk sampulnya untuk membuka</small>' : '</div>'}</div>
      <div class="rinci"><p class="status">${st}</p><h1>${esc(N.judul)}</h1><p class="oleh">Novel ${esc(N.penulis || 'byLia')}${N.genre ? `, ${esc(N.genre)}` : ''}</p>
        ${N.hook ? `<p class="hook">${esc(N.hook)}</p>` : ''}${kartuKunci()}<div class="sinopsis">${paragraf(N.sinopsis)}</div>
        <div class="aksi">${ada ? `<button class="tbl${N.status === 'gratis' || TERBUKA ? '' : ' garis'}" data-buka>${bacaT}</button>` : ''}${ada || N.status === 'segera' ? '' : nGratis ? tb(N.status === 'ongoing' ? 'tbl' : 'tbl garis', t.karyakarsa, `Baca ${nGratis} bab gratis di KaryaKarsa`, 'karyakarsa_gratis') : ''}${ada || N.status !== 'ongoing' || N.kunci ? tombolBeli('polos', true) : ''}</div>${TERBUKA ? `<p class="kecil">Sudah terbuka di perangkat ini.${susulan()}</p>` : ''}${TERBUKA ? '' : sambilMenunggu()}
        ${N.status === 'ongoing' && N.jadwal ? `<p class="kecil">${esc(N.jadwal)}</p>` : ''}
        ${N.penerbit && N.penerbit.nama ? `<p class="kecil">Diterbitkan oleh ${url(N.penerbit.tautan) ? `<a href="${url(N.penerbit.tautan)}" target="_blank" rel="noopener">${esc(N.penerbit.nama)}</a>` : esc(N.penerbit.nama)}</p>` : ''}
        <button class="polos" data-bagi>Kirim ke teman</button></div></div>
      ${BAB.length ? `<section class="daftar-bab"><h2>Daftar bab</h2><ol>${BAB.map((b) => barisBab(b, t, nGratis)).join('')}</ol></section>` : ''}
      ${N.pernyataan ? `<p class="kecil" style="margin-top:28px">${esc(N.pernyataan)}</p>` : ''}`;
  }
  function barisBab(b, t, nGratis) {
    const no = b.no === 'EPILOG' ? '✦' : b.no; const tz = b.teaser ? `<span class="tz">${esc(b.teaser)}</span>` : '';
    if (b.isi) return `<li><button data-buka="${esc(b.no)}"><span class="no">${no}</span><span class="jd">${esc(b.judul)}</span><span class="kt">Baca</span></button></li>`;
    const gratisLuar = b.no !== 'EPILOG' && b.no <= nGratis && url(t.karyakarsa);
    if (gratisLuar) return `<li><a href="${gratisLuar}" target="_blank" rel="noopener" data-beli="karyakarsa_gratis"><span class="no">${no}</span><span class="jd">${esc(b.judul)}</span><span class="kt">Gratis</span>${tz}</a></li>`;
    if (bisaKunci() && dalamKunci(b)) return `<li><button data-kunci><span class="no">${no}</span><span class="jd">${esc(b.judul)}</span><span class="kt">Buka kunci</span>${tz}</button></li>`;
    return `<li><div class="kunci"><span class="no">${no}</span><span class="jd">${esc(b.judul)}</span><span class="kt">${b.tanggal ? esc(b.tanggal) : N.kunci ? 'Menyusul' : 'Terkunci'}</span>${tz}</div></li>`;
  }

  // ------------------------------------------------------------ buka kunci
  const dalamKunci = (b) => (b.no === 'EPILOG' ? !!N.kunci.epilog : b.no >= N.kunci.dari && b.no <= N.kunci.sampai);
  const utuh = () => N.kunci.sampai >= N.kunci.total;
  const isiKunci = () => `${N.kunci.dari === 1 && utuh() ? `semua ${N.kunci.total} bab` : `bab ${N.kunci.dari} sampai ${utuh() ? 'tamat' : N.kunci.sampai}`}${N.kunci.epilog ? ' dan epilog' : ''}`;
  const susulan = () => (utuh() ? '' : ` Baru sampai bab ${N.kunci.sampai} dari ${N.kunci.total}; bab berikutnya terbuka sendiri di sini begitu selesai.`);
  const dariB = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const keB = (u) => btoa(String.fromCharCode.apply(null, u));
  const intiKode = (k) => String(k || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(-8);
  const AAD = new TextEncoder().encode(SLUG);
  async function kunciDariKode(kode) { // kode salah = dekripsi gagal = null
    const k = N.kunci, S = crypto.subtle; const d = await S.importKey('raw', new TextEncoder().encode(intiKode(kode)), 'PBKDF2', false, ['deriveKey']);
    const w = await S.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: dariB(k.garam), iterations: k.iterasi }, d, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    try { return new Uint8Array(await S.decrypt({ name: 'AES-GCM', iv: dariB(k.iv), additionalData: AAD }, w, dariB(k.bungkus))); } catch (e) { return null; }
  }
  let TERACAK = null;
  async function bukaNaskah(isi) { // false = kunci tidak cocok; melempar = berkas tidak terambil
    if (!TERACAK) { const r = await fetch('terkunci.json', { cache: 'no-cache' }); if (!r.ok) throw new Error(r.status); TERACAK = await r.json(); }
    let bab; try { const kk = await crypto.subtle.importKey('raw', isi, 'AES-GCM', false, ['decrypt']); bab = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: dariB(TERACAK.iv), additionalData: AAD }, kk, dariB(TERACAK.data)))); } catch (e) { return false; }
    const baru = new Map(bab.map((b) => [b.no, b])); const adaEpilog = bab.some((b) => b.no > N.kunci.total);
    BAB = BAB.filter((b) => !(b.no === 'EPILOG' && adaEpilog)).map((b) => { const x = baru.get(b.no); if (!x) return b; baru.delete(b.no); return Object.assign({}, b, x, { tanggal: '', teaser: '' }); }).concat([...baru.values()]);
    if (N.status === 'segera') N.jumlah_bab = N.kunci.total; if (adaEpilog) N.jumlah_bab = N.kunci.total + 1; TERBUKA = true; susunBebas(); return true;
  }
  function susunBebas() { BEBAS = BAB.filter((b) => Array.isArray(b.isi) && b.isi.length); BEBAS.forEach((b) => { b._kata = b.isi.join(' ').split(/\s+/).length; }); }
  // Kunjungan berikutnya: kunci tersimpan di perangkat. Kalau kuncinya tidak cocok lagi, kode lama dicoba sekali.
  async function bukaDariPerangkat() {
    const s = ambil(LS_KUNCI, null); if (!s || !N.kunci || !(window.crypto && crypto.subtle)) return;
    try { if (cara() === 'traktir') { if (await bukaNaskah(dariB(N.kunci.isi))) taruh(LS_KUNCI, Object.assign({}, s, { k: N.kunci.isi })); return; } if (s.k && await bukaNaskah(dariB(s.k))) return; const k = s.kode && await kunciDariKode(s.kode); if (k && await bukaNaskah(k)) taruh(LS_KUNCI, { k: keB(k), kode: s.kode }); } catch (e) { /* luring: coba lagi nanti */ }
  }
  // --- traktir seikhlasnya: kepergian ke Trakteer dicatat di perangkat, karena browser dalam aplikasi sering memuat ulang halaman saat kembali
  let kunjungan = null, pergi = false, membuka = false;
  const menunggu = () => kunjungan || ambil(LS_TRAKTIR, null);
  const pesanKembali = (t) => document.querySelectorAll('[data-kembali] p').forEach((x) => { x.textContent = t; });
  function keTraktir() {
    kunjungan = { w: Date.now(), buku: B.buka }; taruh(LS_TRAKTIR, kunjungan); hitung('traktir_novel_ditekan', { dari: gerbang ? 'panel' : B.buka ? 'akhir_bab_gratis' : 'halaman_novel' });
    document.querySelectorAll('[data-kembali]').forEach((x) => { x.hidden = false; });
  }
  async function bukaSetelahTraktir() {
    const s = menunggu(); if (!s || !N || TERBUKA || membuka || cara() !== 'traktir') return false; membuka = true; pesanKembali('Membuka…');
    try {
      if (!(window.crypto && crypto.subtle)) { pesanKembali('Browser ini terlalu lama untuk membuka novelnya. Coba di Chrome terbaru.'); return false; }
      if (!(await bukaNaskah(dariB(N.kunci.isi)))) { TERACAK = null; pesanKembali('Naskahnya sedang diperbarui. Coba lagi beberapa menit lagi.'); return false; }
    } catch (e) { TERACAK = null; pesanKembali('Naskahnya belum bisa diambil. Periksa internet, lalu tekan lagi.'); return false; } finally { membuka = false; }
    taruh(LS_KUNCI, { k: N.kunci.isi, traktir: 1 }); kunjungan = null; try { localStorage.removeItem(LS_TRAKTIR); } catch (e) { /* mode privat */ } hitung('terbuka_setelah_traktir'); tutupKunci();
    const teks = utuh() ? 'Semua bab sudah terbuka. Selamat membaca.' : `Sampai bab ${N.kunci.sampai} sudah terbuka. Selamat membaca.`; const sudahHabis = s.buku || (POS.ga && POS.ga.selesai_gratis);
    if (B.buka) { ulang(); loncat(N.kunci.dari, 0); } else { gambarHalaman(); await buka(sudahHabis ? N.kunci.dari : 0); } roti(teks, null, null, 5000); return true;
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { pergi = !!menunggu(); } else if (pergi) { pergi = false; bukaSetelahTraktir(); } });
  addEventListener('pageshow', (e) => { if (e.persisted) bukaSetelahTraktir(); });

  // --- DM Instagram: pesannya disalin dulu, karena tautan DM tidak bisa membawa isi pesan
  function salin(t) {
    const f = document.activeElement, a = document.createElement('textarea'); a.value = t; a.readOnly = true; a.style.cssText = 'position:fixed;left:0;top:0;opacity:0;font-size:16px'; (gerbang || document.body).append(a); let ok = false;
    try { a.select(); a.setSelectionRange(0, t.length); ok = document.execCommand('copy'); } catch (e) { /* coba cara kedua */ } a.remove(); if (f && f.focus) f.focus({ preventScroll: true });
    return ok ? Promise.resolve(true) : navigator.clipboard ? navigator.clipboard.writeText(t).then(() => true, () => false) : Promise.resolve(false);
  }
  function keDM() {
    const t = `Halo byLia, saya mau ${N.status === 'segera' ? 'baca duluan' : 'lanjut baca'} novel "${N.judul}".`; hitung('dm_novel_ditekan', { dari: gerbang ? 'panel' : B.buka ? 'akhir_bab_gratis' : 'halaman_novel' });
    salin(t).then((ok) => document.querySelectorAll('.kabar-dm').forEach((x) => { x.textContent = ok ? `Pesan ini sudah tersalin, tempel di DM: ${t}` : `Tulis pesan ini di DM: ${t}`; x.hidden = false; }));
  }
  let gerbang = null, asalFokus = null;
  function panelKunci(dariTautan) {
    if (!bisaKunci() || gerbang) return; const k = N.kunci, c = cara(), sg = N.status === 'segera', o = pembuka(); asalFokus = document.activeElement;
    gerbang = document.createElement('div'); gerbang.className = 'gerbang'; gerbang.setAttribute('role', 'dialog'); gerbang.setAttribute('aria-modal', 'true'); gerbang.setAttribute('aria-label', 'Buka kunci ' + N.judul);
    const kode = `<form><label for="kodeKunci">${c === 'dm' ? 'Sudah punya kode? Ketik di sini' : 'Kode dari Trakteer'}</label><div class="isian"><input id="kodeKunci" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX" maxlength="40"><button class="tbl" type="submit">Buka</button></div><p class="pesan" role="status"></p></form>`;
    gerbang.innerHTML = `<div><button class="x" data-tutup-kunci aria-label="Tutup">${IK.tutup}</button><img src="../../aset/mangkuk.webp" alt=""><h2>${sg ? 'Baca duluan' : 'Buka kunci'}: ${esc(N.judul)}</h2>
      <p>${isiKunci().replace(/^./, (x) => x.toUpperCase())}${sg ? `, sebelum rilis${N.estimasi ? ' ' + esc(N.estimasi) : ''}` : ''}. ${c === 'traktir' ? 'Traktir Pak RT seikhlasnya di Trakteer, lalu kembali ke sini.' : c === 'dm' ? 'Kirim DM ke kami, nanti kami balas dengan cara mendapatkan kodenya.' : 'Dibaca di sini, sekali bayar.'}${susulan()}</p>
      ${c === 'traktir' ? `${tombolBiasa(o)}<p class="kecil">Novelnya langsung terbuka saat kamu kembali, dan dibaca di website ini.</p>${tombolKembali()}`
    : c === 'dm' ? `${tombolBiasa(o)}<p class="kecil">Judul novelnya ikut tersalin, tinggal tempel di DM Instagram.</p>${kabarDM()}${kode}`
      : `<p class="harga"><b>${rupiah()}</b> ${k.mangkuk} makanan kucing</p>
      <a class="tbl" href="${url(k.tautan)}" target="_blank" rel="noopener" data-ke-trakteer>Kasih makan Pak RT di Trakteer</a><p class="kecil">Belum termasuk biaya layanan Trakteer. Kodenya muncul di sana setelah pembayaran. Kembali ke sini dan ketik kodenya.</p>${kode}`}</div>`;
    document.body.append(gerbang); document.body.classList.add('kunci-gulir'); hitung('buka_panel_kunci', { dari: B.buka ? 'akhir_bab_gratis' : dariTautan ? 'tautan_trakteer' : 'halaman_novel' });
    if (dariTautan && $('#kodeKunci', gerbang)) $('#kodeKunci', gerbang).focus(); else $('.x', gerbang).focus({ preventScroll: true });
    gerbang.addEventListener('click', (e) => { if (e.target === gerbang || e.target.closest('[data-tutup-kunci]')) tutupKunci(); if (e.target.closest('[data-ke-trakteer]')) hitung('klik_trakteer_kunci'); });
    gerbang.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') tutupKunci(); if (e.key === 'Tab') { const f = [...gerbang.querySelectorAll('button,a,input')].filter((x) => !x.disabled); const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } });
    if ($('form', gerbang)) $('form', gerbang).addEventListener('submit', cobaKode);
  }
  async function cobaKode(e) {
    e.preventDefault(); const g = gerbang, i = $('#kodeKunci', g), p = $('.pesan', g), t = $('form .tbl', g); const nilai = i.value.trim(); const pesan = (x) => { p.textContent = x; };
    if (intiKode(nilai).length < 8) return pesan('Kodenya belum lengkap. Salin persis seperti yang kamu terima.');
    if (!(window.crypto && crypto.subtle)) return pesan('Browser ini terlalu lama untuk membuka kunci. Coba di Chrome terbaru.');
    t.disabled = true; pesan('Memeriksa kode…');
    try {
      const k = await kunciDariKode(nilai); if (!k) { hitung('kode_salah'); return pesan('Kodenya tidak cocok. Periksa lagi, dan pastikan kodenya untuk novel ini.'); }
      if (!(await bukaNaskah(k))) { TERACAK = null; return pesan('Naskahnya sedang diperbarui. Coba lagi beberapa menit lagi.'); }
      taruh(LS_KUNCI, { k: keB(k), kode: nilai }); hitung('buka_kunci_berhasil', { cara: cara() }); const dibuku = B.buka; const mulai = N.kunci.dari; tutupKunci();
      if (dibuku) { ulang(); loncat(mulai, 0); roti('Kunci terbuka. Selamat membaca.'); } else { POS.selesai = false; gambarHalaman(); buka(mulai); }
    } catch (x) { TERACAK = null; pesan('Naskahnya belum bisa diambil. Periksa internet, lalu tekan Buka lagi.'); } finally { t.disabled = false; }
    return undefined;
  }
  function tutupKunci() { if (!gerbang) return; gerbang.remove(); gerbang = null; if (!B.buka) document.body.classList.remove('kunci-gulir'); if (location.hash === '#buka') history.replaceState(null, '', location.pathname); if (asalFokus && asalFokus.isConnected) asalFokus.focus({ preventScroll: true }); }

  // ------------------------------------------------------------ pembaca
  const G = 40; // jarak antarkolom
  const B = { hal: [], i: 0, dua: false, W: 0, H: 0, sibuk: false, antre: 0, buka: false };
  let el, BEBAS;

  const teksHtml = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '$1').replace(/\*([^*\n]+)\*/g, '<i>$1</i>').replace(/(^|\s)_([^_\n]+)_(?=\s|[.,!?]|$)/g, '$1<i>$2</i>');
  function isiBab(b) {
    if (b._html) return b._html; let awal = true;
    b._html = `<div class="kepala"><span>Bab ${b.no}</span><h2>${esc(b.judul)}</h2></div>` + b.isi.map((p) => { if (/^\s*(\*\s*){3}$/.test(p)) return '<p class="pisah">•••</p>'; const k = awal ? ' class="awal"' : ''; awal = false; return `<p${k}>${teksHtml(p)}</p>`; }).join('');
    return b._html;
  }
  // Hanya novel yang gratis sampai tamat. Novel berbayar tetap punya satu ajakan saja: KaryaKarsa.
  function traktir() { const T = window.LAMAN && LAMAN.traktir; return N.status === 'gratis' && T && T.tampil && window.Traktir ? Traktir.html({ teks: 'Suka ceritanya? Traktir penulisnya', tautan: T.tautan, klik: 'traktir_novel' }) : ''; }
  function halamanAkhir() {
    const kunci = BAB.filter((b) => !b.isi); const lanjut = kunci[0]; const total = N.jumlah_bab || BAB.filter((b) => b.no !== 'EPILOG').length;
    if (N.status === 'gratis' || !lanjut) return `<div class="hal-tengah"><h2>Tamat</h2><p>Terima kasih sudah membaca sampai halaman terakhir.</p><button class="tbl" data-bagi>Kirim ke teman yang butuh cerita</button>${traktir()}<a class="polos" href="../">Novel lain di rak</a></div>`;
    const titik = total <= 24 ? `<div class="bab-ini" aria-hidden="true">${Array.from({ length: total }, (_, i) => `<i class="${i < BEBAS.length ? 'sudah' : ''}"></i>`).join('')}</div>` : '';
    return `<div class="hal-tengah"><p class="samar">Berikutnya, bab ${esc(lanjut.no)}</p><h2>${esc(lanjut.judul)}</h2>${lanjut.teaser ? `<p class="tz">${esc(lanjut.teaser)}</p>` : ''}${TERBUKA ? '<p>Bab ini sedang disiapkan. Begitu selesai, terbuka sendiri di sini.</p>' : ''}${titik}<p class="samar">${BEBAS.length} dari ${total} bab sudah kamu baca.${lanjut.tanggal && N.status === 'ongoing' ? ` Bab ${esc(lanjut.no)}: ${esc(lanjut.tanggal)}.` : ''}</p>${tombolBeli('polos')}<button class="polos" data-bagi>Kirim ke teman</button></div>`;
  }
  const htmlJudul = () => `<div class="hal-tengah"><p class="samar">Novel</p><h2>${esc(N.judul)}</h2><p>${esc(N.penulis || 'byLia')}</p>${N.penerbit && N.penerbit.nama ? `<p class="samar">Diterbitkan oleh ${esc(N.penerbit.nama)}</p>` : ''}</div>`;

  function kerangka() {
    el = document.createElement('div'); el.className = 'baca'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Membaca ' + N.judul);
    el.innerHTML = `<div class="bilah"><button data-a="tutup" aria-label="Tutup buku">${IK.tutup}</button><button data-a="isi" aria-label="Daftar isi dan pita">${IK.isi}</button><div class="judul"></div><button data-a="aa" aria-label="Ukuran huruf dan warna halaman">${IK.aa}</button><button data-a="pita" aria-label="Pasang pita pembatas">${IK.pita}</button></div>
      <div class="panggung"><div class="jilid"><div class="muka dasar kiri" data-m="L"></div><div class="muka dasar" data-m="R"></div><div class="bayang"></div><div class="lembar" hidden><div class="muka depan"></div><div class="muka kiri belakang"></div></div></div></div>
      <div class="gulir" hidden tabindex="0"><div class="alir"></div></div>
      <div class="bawah"><button data-a="mundur" aria-label="Halaman sebelumnya">${IK.kiri}</button><span class="nomor"></span><div class="garis-maju"><u></u></div><span class="sisa"></span><button data-a="maju" aria-label="Halaman berikutnya">${IK.kanan}</button></div>
      <div class="ukur" aria-hidden="true"><div class="alir"></div></div>`;
    document.body.append(el); pasangGerak();
    el.addEventListener('click', (e) => { const t = e.target.closest('[data-a]'); if (t) aksi(t.dataset.a); });
  }
  function aksi(a) {
    if (a === 'tutup') return tutup();
    if (a === 'maju') return balik(1);
    if (a === 'mundur') return balik(-1);
    if (a === 'pita') return gantiPita();
    if (a === 'aa') return laciSetelan();
    if (a === 'isi') return laciIsi();
    return undefined;
  }
  function gayaBaca() {
    el.className = 'baca ' + SET.tema; el.style.setProperty('--uk', SET.ukuran + 'px');
    const gulir = SET.mode === 'gulir'; $('.panggung', el).hidden = gulir; $('.gulir', el).hidden = !gulir;
    el.querySelectorAll('[data-a=maju],[data-a=mundur]').forEach((x) => { x.hidden = gulir; });
  }

  // --- pengukuran: satu bab mengalir dalam kolom selebar halaman; halaman = kolom ke-k
  function gayaAlir(a) { a.style.width = B.W + 'px'; a.style.columnWidth = B.W + 'px'; a.style.columnGap = G + 'px'; }
  const simpul = (akar) => { const w = document.createTreeWalker(akar, NodeFilter.SHOW_TEXT); const d = []; let n, m = 0; while ((n = w.nextNode())) { d.push([n, m]); m += n.length; } return { d, total: m }; };
  function kotakHuruf(s, c) { // kotak huruf ke-c; lompati spasi yang tidak tergambar
    for (let x = Math.max(0, Math.min(c, s.total - 1)); x < s.total; x++) {
      let a = 0, z = s.d.length - 1; while (a < z) { const m = (a + z + 1) >> 1; if (s.d[m][1] <= x) a = m; else z = m - 1; }
      const r = document.createRange(); const o = x - s.d[a][1]; if (o >= s.d[a][0].length) continue; r.setStart(s.d[a][0], o); r.setEnd(s.d[a][0], o + 1); const k = r.getClientRects()[0]; if (k && k.width) return k;
    }
    return null;
  }
  function ukurBab(b) { const u = $('.ukur .alir', el); u.innerHTML = isiBab(b); return { u, s: simpul(u), kiri: u.getBoundingClientRect().left }; }
  const kolomHuruf = (m, c) => { const k = kotakHuruf(m.s, c); return k ? Math.max(0, Math.floor((k.left - m.kiri + 1) / (B.W + G))) : 0; };
  function hurufAwal(b, k) { // jangkar: selama masih di halaman yang sama, letak lama dipakai supaya ganti ukuran huruf bolak-balik tidak bergeser
    const m = ukurBab(b), j = B.jangkar; if (j && j.b === b.no && kolomHuruf(m, j.c) === k) return j.c;
    const c = k ? cariAwal(m, k) : 0; B.jangkar = { b: b.no, c }; return c;
  }
  function cariAwal(m, k) { let a = 0, z = m.s.total - 1; while (a < z) { const t = (a + z) >> 1; if (kolomHuruf(m, t) >= k) z = t; else a = t + 1; } return a; }

  function susun() {
    const p = $('.panggung', el), lw = p.clientWidth, tg = p.clientHeight; const cadar = parseFloat(getComputedStyle(el).getPropertyValue('--uk'));
    B.dua = lw >= 860 && lw > tg * 1.1;
    const T = Math.min(tg - (B.dua ? 28 : 8), 900); let L = B.dua ? Math.min((lw - 70) / 2, T * 0.72, 580) : Math.min(lw - 14, 620, T * 0.86);
    L = Math.floor(L); const mx = Math.round(Math.max(20, L * (B.dua ? 0.1 : 0.068))), my = Math.round(Math.max(24, T * 0.045));
    B.L = L; B.T = Math.floor(T); B.W = L - mx * 2; B.H = Math.floor((B.T - my - 44) / (cadar * 1.62)) * cadar * 1.62; B.mx = mx; B.my = my;
    const j = $('.jilid', el); j.classList.toggle('dua', B.dua); j.style.width = (B.dua ? L * 2 : L) + 'px'; j.style.height = B.T + 'px'; j.style.setProperty('--lb', L + 'px');
    const kiri = B.dua ? L : 0; $('[data-m=L]', el).style.cssText = `left:0;width:${L}px;display:${B.dua ? 'block' : 'none'}`; $('[data-m=R]', el).style.cssText = `left:${kiri}px;width:${L}px`; const lb = $('.lembar', el); lb.style.left = kiri + 'px'; lb.style.width = L + 'px';
    const w = $('.ukur', el); w.style.width = B.W + 'px'; w.style.height = B.H + 'px'; gayaAlir($('.ukur .alir', el));
    B.hal = [{ t: 'sampul' }, { t: 'judul' }];
    BEBAS.forEach((b) => {
      const m = ukurBab(b); const n = Math.max(1, Math.round((m.u.scrollWidth + G) / (B.W + G))); b._n = n;
      const pita = POS.pita.filter((x) => x.b === b.no).map((x) => kolomHuruf(m, x.c));
      for (let k = 0; k < n; k++) B.hal.push({ t: 'bab', b, k, pita: pita.includes(k) });
    });
    B.hal.push({ t: 'akhir' }); if (B.dua && B.hal.length % 2 === 0) B.hal.push({ t: 'kosong' });
    el.querySelectorAll('.muka').forEach((x) => { x._k = null; });
  }
  function halamanDari(no, c) { B.jangkar = { b: no, c: c || 0 }; const b = BEBAS.find((x) => x.no === no) || BEBAS[0]; const k = kolomHuruf(ukurBab(b), c || 0); return B.hal.findIndex((h) => h.t === 'bab' && h.b === b && h.k === Math.min(k, b._n - 1)); }
  const rapikan = (i) => (B.dua ? (i <= 0 ? 0 : i % 2 ? i : i - 1) : i); // mode dua halaman: i = halaman kiri (ganjil)

  function isiMuka(m, i) {
    const h = B.hal[i]; m.classList.toggle('lenyap', !h); if (!h) { m._k = null; return; }
    const kunci = h.t === 'bab' ? 'bab' + h.b.no : h.t;
    if (m._k !== kunci) {
      m._k = kunci;
      if (h.t === 'bab') { m.innerHTML = `<div class="jendela" style="left:${B.mx}px;top:${B.my}px;width:${B.W}px;height:${B.H}px"><div class="alir">${isiBab(h.b)}</div></div><div class="folio"></div><span class="pita" hidden></span>`; gayaAlir($('.alir', m)); }
      else m.innerHTML = h.t === 'sampul' ? '<img class="penuh" src="sampul.jpg" alt="Sampul">' : h.t === 'judul' ? htmlJudul() : h.t === 'akhir' ? halamanAkhir() : '';
    }
    if (h.t === 'bab') { $('.alir', m).style.transform = `translateX(${-(B.W + G) * h.k}px)`; $('.folio', m).textContent = `${h.k + 1} / ${h.b._n}`; $('.pita', m).hidden = !h.pita; }
  }
  const L_ = () => $('[data-m=L]', el), R_ = () => $('[data-m=R]', el);
  function tampil(i) {
    B.i = rapikan(Math.max(0, Math.min(i, B.hal.length - 1)));
    if (B.dua) { if (B.i === 0) { isiMuka(L_(), -1); isiMuka(R_(), 0); } else { isiMuka(L_(), B.i); isiMuka(R_(), B.i + 1); } } else isiMuka(R_(), B.i);
    $('.jilid', el).classList.toggle('tertutup', B.dua && B.i === 0); catat();
  }
  function catat() {
    const h = B.hal[B.i], h2 = B.dua ? B.hal[B.i + 1] : null; const b = h && h.t === 'bab' ? h : h2 && h2.t === 'bab' ? h2 : null; const akhir = (h && h.t === 'akhir') || (h2 && h2.t === 'akhir');
    $('.judul', el).textContent = b ? `Bab ${b.b.no}: ${b.b.judul}` : N.judul;
    $('.nomor', el).textContent = b ? `Bab ${b.b.no} dari ${N.jumlah_bab || BEBAS.length}` : '';
    const sisa = b ? b.b._n - 1 - b.k - (B.dua ? 1 : 0) : 0; const perHal = b ? b.b._kata / b.b._n : 0; const mnt = Math.round(sisa * perHal / 200);
    $('.sisa', el).textContent = !b ? '' : sisa <= 0 ? 'Akhir bab' : mnt < 1 ? 'Sebentar lagi' : `${mnt} menit lagi`;
    $('.garis-maju u', el).style.width = (B.i / Math.max(1, B.hal.length - (B.dua ? 2 : 1)) * 100) + '%';
    $('[data-a=mundur]', el).disabled = B.i <= 0; $('[data-a=maju]', el).disabled = B.i >= rapikan(B.hal.length - 1);
    $('[data-a=pita]', el).classList.toggle('aktif', !!(b && b.pita)); 
    if (b) { clearTimeout(B.tunda); B.tunda = setTimeout(() => simpanPosisi(b.b, b.k), 250); if (b.b === BEBAS[0]) sekali('buka_bab1'); }
    if (akhir) { sekali('selesai_gratis'); if (N.status === 'gratis') { clearTimeout(B.tunda); POS.selesai = true; simpanPos(); } }
  }
  const sekali = (n) => { POS.ga = POS.ga || {}; if (!POS.ga[n]) { POS.ga[n] = 1; simpanPos(); hitung(n); } };
  const simpanPos = () => { POS.waktu = POS.waktu || Date.now(); taruh('byLia:novel:' + SLUG, POS); };
  function simpanPosisi(b, k) { if (!B.buka || SET.mode === 'gulir') return; POS.b = b.no; POS.c = hurufAwal(b, k); POS.waktu = Date.now(); POS.persen = Math.round(B.i / B.hal.length * 100); POS.selesai = false; simpanPos(); }

  // --- gerak balik halaman
  function sudut(d, jalan) { const l = $('.lembar', el), y = $('.bayang', el); l.classList.toggle('jalan', !!jalan); y.classList.toggle('jalan', !!jalan); l.style.transform = `rotateY(${d}deg)`; y.style.opacity = String(0.22 * Math.sin(Math.PI * Math.min(1, Math.abs(d) / 180))); }
  const tujuan = (a) => (B.dua ? (a > 0 ? (B.i === 0 ? 1 : B.i + 2) : (B.i === 1 ? 0 : B.i - 2)) : B.i + a);
  const boleh = (a) => { const t = tujuan(a); return t >= 0 && t <= rapikan(B.hal.length - 1); };
  function siap(a) {
    const l = $('.lembar', el), dp = $('.depan', el), bl = $('.belakang', el), t = tujuan(a); sudut(a > 0 ? 0 : -180, false);
    if (B.dua) {
      const kn = (i) => (i === 0 ? 0 : i + 1); // halaman kanan
      if (a > 0) { isiMuka(dp, kn(B.i)); isiMuka(bl, t); l.hidden = false; isiMuka(R_(), kn(t)); }
      else { isiMuka(dp, kn(t)); isiMuka(bl, B.i); l.hidden = false; isiMuka(L_(), t === 0 ? -1 : t); }
      $('.jilid', el).classList.toggle('tertutup', t === 0 && a < 0);
    } else { bl._k = null; bl.innerHTML = ''; if (a > 0) { isiMuka(dp, B.i); l.hidden = false; isiMuka(R_(), t); } else { isiMuka(dp, t); l.hidden = false; } }
  }
  function tuntas(a, jadi) {
    const akhir = () => { const t = jadi ? tujuan(a) : B.i; tampil(t); $('.lembar', el).hidden = true; sudut(0, false); B.sibuk = false; if (B.antre) { const q = B.antre; B.antre = 0; balik(q); } };
    if (tenang) return akhir();
    sudut(a > 0 ? (jadi ? -180 : 0) : (jadi ? 0 : -180), true); clearTimeout(B.jam); B.jam = setTimeout(akhir, 580); return undefined;
  }
  function balik(a) {
    if (SET.mode === 'gulir') return; if (B.sibuk) { B.antre = a; return; } if (!boleh(a)) return;
    B.sibuk = true; bunyi(); if (tenang) { tuntas(a, true); return; }
    siap(a); void $('.lembar', el).offsetWidth; requestAnimationFrame(() => tuntas(a, true));
  }
  function pasangGerak() {
    const p = $('.panggung', el); let g = null;
    p.addEventListener('pointerdown', (e) => { if (B.sibuk || e.button || e.target.closest('a,button')) return; g = { x: e.clientX, y: e.clientY, t: performance.now(), a: 0, f: 0 }; });
    addEventListener('pointermove', (e) => {
      if (!g) return; const dx = e.clientX - g.x, dy = e.clientY - g.y;
      if (!g.a) { if (Math.abs(dx) < 10) return; if (Math.abs(dy) > Math.abs(dx)) { g = null; return; } const a = dx < 0 ? 1 : -1; if (!boleh(a) || tenang) { if (tenang && boleh(a)) balik(a); g = null; return; } g.a = a; B.sibuk = true; siap(a); }
      g.f = Math.max(0, Math.min(1, -dx * g.a / (B.L * (B.dua ? 1.7 : 1)))); sudut(g.a > 0 ? -180 * g.f : -180 * (1 - g.f), false);
    });
    const lepas = (e) => {
      if (!g) return; const s = g; g = null;
      if (!s.a) { if (e.type === 'pointerup' && Math.abs(e.clientY - s.y) < 10) { const r = $('.jilid', el).getBoundingClientRect(); balik(e.clientX - r.left > r.width * (B.dua ? 0.5 : 0.32) ? 1 : -1); } return; }
      const cepat = s.f / Math.max(1, performance.now() - s.t) > 0.0012; const jadi = s.f > 0.33 || (cepat && s.f > 0.07); if (jadi) bunyi(); tuntas(s.a, jadi);
    };
    addEventListener('pointerup', lepas); addEventListener('pointercancel', lepas);
    addEventListener('keydown', (e) => { if (!B.buka || gerbang) return; if (e.key === 'Escape') { const l = $('.laci', el); if (l) l.remove(); else tutup(); return; } if (SET.mode === 'gulir' || $('.laci', el)) return; if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { if (e.key === ' ' && e.target.closest('button,a')) return; e.preventDefault(); balik(1); } else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); balik(-1); } });
    let j; let ukuran = ''; addEventListener('resize', () => { if (!B.buka) return; clearTimeout(j); j = setTimeout(() => { const u = innerWidth + 'x' + innerHeight; if (u !== ukuran) { ukuran = u; ulang(); } }, 180); });
    let gj; $('.gulir', el).addEventListener('scroll', () => { clearTimeout(gj); gj = setTimeout(catatGulir, 200); }, { passive: true });
  }
  let actx;
  function bunyi() {
    if (!SET.suara) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext; actx = actx || new AC(); if (actx.state === 'suspended') actx.resume();
      const dur = 0.24, n = Math.floor(actx.sampleRate * dur), buf = actx.createBuffer(1, n, actx.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < n; i++) { const t = i / n; d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * t) * (0.6 + 0.4 * Math.sin(t * 40)); }
      const s = actx.createBufferSource(); s.buffer = buf; const f = actx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.8; const t0 = actx.currentTime; f.frequency.setValueAtTime(2800, t0); f.frequency.exponentialRampToValueAtTime(800, t0 + dur); const v = actx.createGain(); v.gain.value = 0.22; s.connect(f); f.connect(v); v.connect(actx.destination); s.start();
    } catch (e) { /* tanpa suara */ }
  }

  // --- pita, setelan, daftar isi
  function halBab() { const h = B.hal[B.i]; if (h && h.t === 'bab') return h; const r = B.dua && B.hal[B.i + 1]; return r && r.t === 'bab' ? r : null; }
  function letakSekarang() {
    if (SET.mode === 'gulir') return letakGulir();
    const h = halBab(); return h ? { b: h.b.no, c: hurufAwal(h.b, h.k), h } : null;
  }
  function gantiPita() {
    const x = letakSekarang(); if (!x) return roti('Pita dipasang di halaman cerita.');
    const b = BEBAS.find((y) => y.no === x.b); const m = ukurBab(b); 
    const ada = POS.pita.findIndex((y) => y.b === x.b && (x.h ? kolomHuruf(m, y.c) === x.h.k : Math.abs(y.c - x.c) < 400));
    if (ada >= 0) { POS.pita.splice(ada, 1); if (x.h) x.h.pita = false; roti('Pita dilepas.'); }
    else { POS.pita.push({ b: x.b, c: x.c, cuplik: m.u.textContent.slice(x.c, x.c + 90).trim() }); if (x.h) x.h.pita = true; roti('Pita terpasang. Lihat semuanya di daftar isi.'); }
    simpanPos(); if (SET.mode !== 'gulir') tampil(B.i); return undefined;
  }
  function laci(html) { const l = document.createElement('div'); l.className = 'laci'; l.innerHTML = `<div>${html}</div>`; el.append(l); l.addEventListener('click', (e) => { if (e.target === l) l.remove(); }); return l; }
  function laciSetelan() {
    const pil = (g, v, t) => `<button data-g="${g}" data-v="${v}" class="${String(SET[g]) === String(v) ? 'aktif' : ''}">${t}</button>`;
    const l = laci(`<h3>Atur bacaan</h3><div class="grup"><span>Ukuran huruf</span><div class="pilih">${pil('ukuran', 16, 'Kecil')}${pil('ukuran', 18, 'Sedang')}${pil('ukuran', 21, 'Besar')}${pil('ukuran', 25, 'Jumbo')}</div></div><div class="grup"><span>Warna halaman</span><div class="pilih">${pil('tema', 'kertas', 'Kertas')}${pil('tema', 'sepia', 'Sepia')}${pil('tema', 'malam', 'Malam')}</div></div><div class="grup"><span>Cara membaca</span><div class="pilih">${pil('mode', 'balik', 'Balik halaman')}${pil('mode', 'gulir', 'Gulir ke bawah')}</div></div><div class="grup"><span>Suara halaman</span><div class="pilih">${pil('suara', true, 'Nyala')}${pil('suara', false, 'Mati')}</div></div>`);
    l.addEventListener('click', (e) => { const t = e.target.closest('[data-g]'); if (!t) return; const p = letakSekarang(); SET[t.dataset.g] = t.dataset.g === 'ukuran' ? +t.dataset.v : t.dataset.g === 'suara' ? t.dataset.v === 'true' : t.dataset.v; taruh('byLia:baca', SET); l.querySelectorAll(`[data-g=${t.dataset.g}]`).forEach((x) => x.classList.toggle('aktif', x === t)); gayaBaca(); if (t.dataset.g === 'suara') bunyi(); else if (t.dataset.g !== 'tema') ulang(p); });
  }
  function laciIsi() {
    const x = letakSekarang(); const l = laci(`<h3>Daftar isi</h3><ul>${BAB.map((b) => (b.isi ? `<li><button data-ke="${b.no}" data-c="0" class="${x && x.b === b.no ? 'aktif' : ''}">Bab ${b.no}: ${esc(b.judul)}</button></li>` : `<li><div>${b.no === 'EPILOG' ? '' : `Bab ${b.no}: `}${esc(b.judul)}<small>${b.tanggal ? esc(b.tanggal) : N.kunci && !dalamKunci(b) ? 'Menyusul' : 'Terkunci'}</small></div></li>`)).join('')}</ul>${POS.pita.length ? `<h3 style="margin-top:24px">Pita pembatas</h3><ul>${POS.pita.map((p) => `<li><button data-ke="${p.b}" data-c="${p.c}">Bab ${p.b}<small>${esc(p.cuplik)}…</small></button></li>`).join('')}</ul>` : ''}`);
    l.addEventListener('click', (e) => { const t = e.target.closest('[data-ke]'); if (!t) return; l.remove(); loncat(+t.dataset.ke, +t.dataset.c); });
  }
  function loncat(no, c) { if (SET.mode === 'gulir') gulirKe(no, c); else { clearTimeout(B.jam); $('.lembar', el).hidden = true; B.sibuk = false; tampil(halamanDari(no, c)); } }
  function roti(t, tombol, f, lama) { const l = $('.roti', el); if (l) l.remove(); const r = document.createElement('div'); r.className = 'roti'; r.setAttribute('role', 'status'); r.textContent = t; if (tombol) { const b = document.createElement('button'); b.textContent = tombol; b.onclick = () => { r.remove(); f(); }; r.append(b); } el.append(r); setTimeout(() => r.remove(), lama || (tombol ? 5000 : 2200)); }

  // --- mode gulir
  function susunGulir() { const a = $('.gulir .alir', el); a.style.cssText = ''; a.innerHTML = BEBAS.map((b) => `<article data-b="${b.no}">${isiBab(b)}</article>`).join(''); let t = $('.gulir > .tutup', el); if (!t) { t = document.createElement('div'); t.className = 'tutup'; $('.gulir', el).append(t); } t.innerHTML = halamanAkhir(); }
  function gulirKe(no, c) { const g = $('.gulir', el), ar = $(`article[data-b="${no}"]`, g); if (!ar) return; if (!c) { g.scrollTop += ar.getBoundingClientRect().top - g.getBoundingClientRect().top; } else { const k = kotakHuruf(simpul(ar), c); if (k) g.scrollTop += k.top - g.getBoundingClientRect().top - 24; } catatGulir(); }
  function letakGulir() {
    const g = $('.gulir', el), y = g.getBoundingClientRect().top + 20; let ar = null; g.querySelectorAll('article').forEach((x) => { if (x.getBoundingClientRect().top <= y + 60) ar = x; }); ar = ar || $('article', g); if (!ar) return null;
    const s = simpul(ar); let a = 0, z = s.total - 1; while (a < z) { const m = (a + z) >> 1; const k = kotakHuruf(s, m); if (!k || k.bottom >= y) z = m; else a = m + 1; } return { b: +ar.dataset.b, c: a };
  }
  function catatGulir() {
    if (!B.buka || SET.mode !== 'gulir') return; const g = $('.gulir', el), x = letakGulir(); if (!x) return; const b = BEBAS.find((y) => y.no === x.b); const f = g.scrollTop / Math.max(1, g.scrollHeight - g.clientHeight);
    $('.judul', el).textContent = `Bab ${b.no}: ${b.judul}`; $('.nomor', el).textContent = `Bab ${b.no} dari ${N.jumlah_bab || BEBAS.length}`; $('.sisa', el).textContent = Math.round(f * 100) + '%'; $('.garis-maju u', el).style.width = f * 100 + '%';
    POS.b = x.b; POS.c = x.c; POS.waktu = Date.now(); POS.persen = Math.round(f * 100); POS.selesai = false; sekali('buka_bab1'); if (f > 0.985) { sekali('selesai_gratis'); if (N.status === 'gratis') POS.selesai = true; } simpanPos();
  }

  function ulang(p) {
    const x = p || (POS.waktu ? { b: POS.b, c: POS.c } : null); clearTimeout(B.jam); clearTimeout(B.tunda); B.sibuk = false; $('.lembar', el).hidden = true;
    if (SET.mode === 'gulir') { susunGulir(); if (x) gulirKe(x.b, x.c); else catatGulir(); return; }
    const diSampul = !p && B.hal.length && B.i === 0, diAkhir = !p && B.hal[B.i] && B.hal[B.i].t === 'akhir'; susun(); tampil(diSampul ? 0 : diAkhir ? B.hal.findIndex((h) => h.t === 'akhir') : x ? halamanDari(x.b, x.c) : 0);
  }
  async function buka(no) {
    if (B.buka || !BEBAS.length) return; const baru = !el; if (baru) kerangka(); el.hidden = false; B.buka = true; document.body.classList.add('kunci-gulir'); gayaBaca();
    try { await Promise.race([Promise.all(['400 18px Literata', 'italic 400 18px Literata', "500 20px 'Playfair Display'"].map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 2500))]); } catch (e) { /* pakai huruf cadangan */ }
    if (location.hash !== '#baca') history.pushState({ baca: 1 }, '', '#baca');
    const pernah = POS.waktu && POS.b;
    if (SET.mode === 'gulir') { susunGulir(); if (no) gulirKe(no, 0); else if (pernah) gulirKe(POS.b, POS.c); else catatGulir(); }
    else { susun(); if (no) tampil(halamanDari(no, 0)); else if (pernah) { tampil(halamanDari(POS.b, POS.c)); roti(`Lanjut dari bab ${POS.b}.`, 'Mulai dari awal', () => tampil(0)); } else { tampil(0); setTimeout(() => { if (B.buka && B.i === 0) balik(1); }, 650); } }
    $('[data-a=tutup]', el).focus({ preventScroll: true });
  }
  function sembunyi() { if (!B.buka) return; if (SET.mode === 'gulir') catatGulir(); B.buka = false; clearTimeout(B.tunda); clearTimeout(B.jam); B.sibuk = false; $('.lembar', el).hidden = true; el.hidden = true; const l = $('.laci', el); if (l) l.remove(); document.body.classList.remove('kunci-gulir'); gambarHalaman(); }
  function tutup() { const h = SET.mode !== 'gulir' && halBab(); if (h) simpanPosisi(h.b, h.k); if (history.state && history.state.baca) history.back(); else { history.replaceState(null, '', location.pathname); sembunyi(); } }
  addEventListener('popstate', () => { if (location.hash === '#baca') buka(); else { tutupKunci(); sembunyi(); if (location.hash === '#buka') panelKunci(true); } });

  async function bagi() { const u = location.origin + location.pathname, t = `${N.judul}. ${N.hook || ''}`.trim(); hitung('bagikan'); try { if (navigator.share) await navigator.share({ title: N.judul, text: t, url: u }); else { await navigator.clipboard.writeText(u); (B.buka ? roti : alert)('Tautan novel tersalin.'); } } catch (e) { /* batal */ } }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-buka]'); if (b) return buka(b.dataset.buka ? +b.dataset.buka : 0);
    if (e.target.closest('[data-kunci]')) { const kd = e.target.closest('[data-kunci]').dataset.kunci; panelKunci(); if (kd && gerbang && $('#kodeKunci', gerbang)) $('#kodeKunci', gerbang).focus(); return undefined; }
    if (e.target.closest('[data-ke-traktir]')) return keTraktir();
    if (e.target.closest('[data-ke-dm]')) return keDM();
    if (e.target.closest('[data-sudah-kembali]')) return bukaSetelahTraktir();
    if (e.target.closest('[data-bagi]')) return bagi();
    const j = e.target.closest('[data-beli]'); if (j) hitung('klik_beli', { tempat: j.dataset.beli, dari: B.buka ? 'akhir_bab_gratis' : 'halaman_novel' }); return undefined;
  });

  // dimuat dari sini, bukan dari index.html, supaya ekspor ulang dari Novela Studio tidak menghilangkannya
  const ka = document.createElement('script'); ka.src = '../../aset/keatas.js?v=2'; document.head.append(ka);
  const muatTraktir = new Promise((ok) => { const s = document.createElement('script'); s.src = '../../aset/traktir.js?v=3'; s.onload = s.onerror = ok; document.head.append(s); setTimeout(ok, 3000); });
  fetch('buku.json', { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error(r.status); return Promise.all([r.json(), muatTraktir]); }).then(async ([d]) => {
    if (d.status === 'segera') { try { BEBASAN = (await (await fetch('../daftar.json', { cache: 'no-cache' })).json()).novel.find((n) => n.status === 'gratis' && n.slug !== SLUG) || null; } catch (e) { /* tautan ke rak saja */ } }
    N = d; BAB = d.bab || []; susunBebas(); await bukaDariPerangkat();
    POS = Object.assign({ pita: [] }, ambil('byLia:novel:' + SLUG, {})); if (POS.b && !BEBAS.some((b) => b.no === POS.b)) { POS.b = 0; POS.waktu = 0; }
    SET = Object.assign({ ukuran: 18, tema: 'kertas', suara: true, mode: 'balik' }, ambil('byLia:baca', {}));
    gambarHalaman(); if (await bukaSetelahTraktir()) return; if (location.hash === '#baca') buka(); else if (location.hash === '#buka') { if (bisaKunci()) panelKunci(true); else history.replaceState(null, '', location.pathname); }
  }).catch(() => { /* halaman tetap menampilkan sinopsis bawaan */ });
})();
