/* Tombol kembali ke atas: tangan Pak RT muncul dari tepi bawah layar.
   Saat laman digulir ia bersembunyi, saat berhenti ia muncul. Kalau di bawahnya ada tulisan, ia hanya mengintip supaya tulisannya tetap terbaca. */
(function () {
  'use strict';
  const G = '#4A2530', OR = '#F79A3E', TUA = '#CF6A28', BB = '#FF9B96';
  const LENGAN = 'M15 40H49V104H15Z', TELAPAK = 'M32 5C50 5 59 17 59 31C59 46 48 55 32 55C16 55 5 46 5 31C5 17 14 5 32 5Z';
  const gaya = document.createElement('style');
  gaya.textContent = `#keAtas{position:fixed;right:calc(12px + env(safe-area-inset-right));bottom:0;z-index:40;width:60px;height:84px;margin:0;padding:0;border:0;background:none;cursor:pointer;transform:translateY(110%);visibility:hidden;transition:transform .38s cubic-bezier(.3,1.5,.5,1),visibility 0s .38s;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
#keAtas.muncul{transform:none;visibility:visible;transition:transform .38s cubic-bezier(.3,1.5,.5,1)}
#keAtas.intip{transform:translateY(54px);visibility:visible;transition:transform .25s ease-out}
#keAtas svg{display:block;width:60px;height:98px;overflow:visible;transform-origin:50% 100%;animation:ka-panggil 5s ease-in-out infinite}
#keAtas:hover svg{animation-duration:1.1s}
#keAtas.tepuk svg{animation:ka-tepuk .5s ease-out}
#keAtas:focus-visible{outline:3px solid #E07B2E;outline-offset:3px;border-radius:26px 26px 0 0}
@keyframes ka-panggil{0%,62%,100%{transform:none}70%{transform:rotate(-7deg)}78%{transform:rotate(6deg)}86%{transform:rotate(-5deg)}94%{transform:rotate(3deg)}}
@keyframes ka-tepuk{30%{transform:scale(1.1,.86)}60%{transform:scale(.94,1.1)}}
@media print{#keAtas{display:none}}
@media (prefers-reduced-motion:reduce){#keAtas,#keAtas.muncul,#keAtas.intip{transition:none}#keAtas svg,#keAtas.tepuk svg{animation:none}}`;
  document.head.append(gaya);
  const b = document.createElement('button'); b.id = 'keAtas'; b.type = 'button'; b.title = 'Kembali ke atas'; b.setAttribute('aria-label', 'Kembali ke atas');
  b.innerHTML = `<svg viewBox="0 0 64 104" aria-hidden="true" fill="none" stroke-linejoin="round" stroke-linecap="round"><g fill="#FFF9EE" stroke="#FFF9EE" stroke-width="10"><path d="${LENGAN}"/><path d="${TELAPAK}"/></g><path d="${LENGAN}" fill="${OR}" stroke="${G}" stroke-width="3.2"/><path d="M17 68h9M17 80h11M47 68h-9M47 80h-11" stroke="${TUA}" stroke-width="5"/><path d="${TELAPAK}" fill="${OR}" stroke="${G}" stroke-width="3.2"/><g fill="${BB}" stroke="${G}" stroke-width="2"><ellipse cx="14.5" cy="27" rx="4.6" ry="5.6" transform="rotate(-24 14.5 27)"/><ellipse cx="25" cy="16" rx="4.8" ry="6" transform="rotate(-8 25 16)"/><ellipse cx="39" cy="16" rx="4.8" ry="6" transform="rotate(8 39 16)"/><ellipse cx="49.5" cy="27" rx="4.6" ry="5.6" transform="rotate(24 49.5 27)"/><path d="M32 25L47 40Q50 47 43 48H21Q14 47 17 40Z"/></g><path d="M25 40.5L32 33.5L39 40.5" stroke="#fff" stroke-width="4"/></svg>`;
  document.body.append(b);

  // ada tulisan atau tombol tepat di bawah tangannya?
  function menutupi() {
    const x0 = innerWidth - 70, y0 = innerHeight - 82;
    for (let y = y0; y < innerHeight - 4; y += 13) for (let x = x0; x < innerWidth - 12; x += 14) {
      const e = document.elementsFromPoint(x, y).find((q) => q !== b && !b.contains(q)); if (!e) continue;
      if (e.closest('a,button,input') && !e.closest('.kartu,.buku,.pintu')) return true;
      for (const n of e.childNodes) if (n.nodeType === 3 && n.data.trim()) { const r = document.createRange(); r.selectNodeContents(n); for (const k of r.getClientRects()) if (x > k.left - 8 && x < k.right + 8 && y > k.top - 6 && y < k.bottom + 6) return true; }
    }
    return false;
  }
  const atur = (k) => { b.classList.toggle('muncul', k === 'muncul'); b.classList.toggle('intip', k === 'intip'); };
  let jam = 0, naik = false;
  function berhenti() { naik = false; atur(scrollY < innerHeight * 0.9 ? '' : menutupi() ? 'intip' : 'muncul'); }
  addEventListener('scroll', () => { if (!naik) atur(scrollY < innerHeight * 0.9 ? '' : 'intip'); clearTimeout(jam); jam = setTimeout(berhenti, 220); }, { passive: true });
  addEventListener('resize', () => { clearTimeout(jam); jam = setTimeout(berhenti, 220); });
  b.addEventListener('click', () => {
    b.classList.add('tepuk'); setTimeout(() => b.classList.remove('tepuk'), 520); naik = true; if (window.hitung) hitung('klik', { tombol: 'ke_atas' });
    scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth' });
  });
  berhenti();
})();
