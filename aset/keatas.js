/* Tombol kembali ke atas: kepala Pak RT mengintip dari balik tombol bulat berpanah.
   Saat laman digulir ia bersembunyi, saat berhenti ia muncul. Kalau di bawahnya ada tulisan, hanya telinga dan matanya yang kelihatan supaya tulisannya tetap terbaca. */
(function () {
  'use strict';
  const G = '#4A2530', OR = '#F79A3E', TUA = '#CF6A28', KR = '#FFE8CC', TEPI = '#FFF9EE';
  const KEPALA = 'M70 15C96 15 109 33 109 50C109 68 92 78 70 78C48 78 31 68 31 50C31 33 44 15 70 15Z', KIRI = 'M37 37L36 5Q37 0 41.5 2.5L62 19Z', KANAN = 'M103 37L104 5Q103 0 98.5 2.5L78 19Z';
  const gaya = document.createElement('style');
  gaya.textContent = `#keAtas{position:fixed;right:calc(12px + env(safe-area-inset-right));bottom:calc(10px + env(safe-area-inset-bottom));z-index:40;width:58px;height:90px;margin:0;padding:0;border:0;background:none;cursor:pointer;transform:translateY(calc(100% + 40px));visibility:hidden;transition:transform .34s cubic-bezier(.3,1.35,.5,1),visibility 0s .34s;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
#keAtas.muncul{transform:none;visibility:visible;transition:transform .34s cubic-bezier(.3,1.35,.5,1)}
#keAtas.intip{transform:translateY(62px);visibility:visible;transition:transform .25s ease-out}
#keAtas svg{display:block;width:58px;height:90px;overflow:visible}
#keAtas .ka-kl{transform-origin:46px 26px;animation:ka-kl 4.2s infinite}
#keAtas .ka-kr{transform-origin:94px 26px;animation:ka-kr 5.4s infinite}
#keAtas .ka-bola{animation:ka-lirik 5s ease-in-out infinite}
#keAtas .ka-lid{transform:translateY(-14px);animation:ka-kedip 4.6s infinite}
#keAtas .ka-panah{animation:ka-naik 2.4s ease-in-out infinite}
#keAtas.tepuk .ka-lid{animation:ka-pejam .5s ease-out}
#keAtas.tepuk .ka-bulat{transform-origin:32px 71px;animation:ka-tekan .3s ease-out}
#keAtas:focus-visible{outline:3px solid #E07B2E;outline-offset:3px;border-radius:26px}
@keyframes ka-kl{0%,86%,100%{transform:none}90%{transform:rotate(-14deg)}95%{transform:rotate(5deg)}}
@keyframes ka-kr{0%,60%,72%,100%{transform:none}64%{transform:rotate(14deg)}68%{transform:rotate(-5deg)}}
@keyframes ka-lirik{0%,30%,82%,100%{transform:none}38%,74%{transform:translateY(-3px)}}
@keyframes ka-kedip{0%,91%,100%{transform:translateY(-14px)}94%,96%{transform:none}}
@keyframes ka-pejam{0%,100%{transform:translateY(-14px)}20%,75%{transform:none}}
@keyframes ka-naik{50%{transform:translateY(-3px)}}
@keyframes ka-tekan{50%{transform:scale(.92)}}
@media print{#keAtas{display:none}}
@media (prefers-reduced-motion:reduce){#keAtas,#keAtas.muncul,#keAtas.intip{transition:none}#keAtas svg *{animation:none!important}}`;
  document.head.append(gaya);
  const b = document.createElement('button'); b.id = 'keAtas'; b.type = 'button'; b.title = 'Kembali ke atas'; b.setAttribute('aria-label', 'Kembali ke atas');
  const mata = (x) => `<clipPath id="ka${x}"><ellipse cx="${x}" cy="46" rx="12.6" ry="11"/></clipPath><g clip-path="url(#ka${x})"><ellipse cx="${x}" cy="46" rx="11" ry="9.4" fill="#fff"/><g class="ka-bola"><circle cx="${x}" cy="48.5" r="5.4" fill="${G}"/><circle cx="${x + 2.2}" cy="46.6" r="1.9" fill="#fff"/></g><ellipse cx="${x}" cy="46" rx="11" ry="9.4" stroke="${G}" stroke-width="3"/><path class="ka-lid" fill="${OR}" stroke="${G}" stroke-width="3.4" d="M${x - 16} 27h32v27h-32z"/></g>`;
  const LETAK = 'translate(-15.5 1.5) scale(.68)';
  b.innerHTML = `<svg viewBox="0 0 64 99" aria-hidden="true" fill="none" stroke-linejoin="round" stroke-linecap="round"><g fill="${TEPI}" stroke="${TEPI}"><g transform="${LETAK}" stroke-width="11"><path d="${KEPALA}"/><path class="ka-kl" d="${KIRI}"/><path class="ka-kr" d="${KANAN}"/></g><circle cx="32" cy="71" r="25" stroke-width="5"/></g>
<g transform="${LETAK}" stroke="${G}" stroke-width="4"><g class="ka-kl"><path d="${KIRI}" fill="${OR}"/><path d="M42 29l0-17 12 9z" fill="#FF9B96" stroke="none"/></g><g class="ka-kr"><path d="${KANAN}" fill="${OR}"/><path d="M98 29l0-17-12 9z" fill="#FF9B96" stroke="none"/></g><path d="${KEPALA}" fill="${OR}"/><path d="M70 53C80 53 92 60 91 66C88 74 80 76.5 70 76.5C60 76.5 52 74 49 66C48 60 60 53 70 53Z" fill="${KR}" stroke="none"/><path d="M57 19l2 8M70 18v10M83 19l-2 8" stroke="${TUA}" stroke-width="6"/>${mata(53)}${mata(87)}<path d="M44 31l16 4M96 31l-16 4" stroke-width="4.6"/><path d="M65.5 56h9L70 61z" fill="#F47C6E" stroke-width="2"/><path d="M37 57l-13-3M37 64l-13 2M103 57l13-3M103 64l13 2" stroke-width="2.4"/></g>
<g class="ka-bulat"><circle cx="32" cy="71" r="24" fill="${G}" stroke="${TEPI}" stroke-width="2.5"/><path class="ka-panah" d="M32 83V60M21.5 70L32 59.5L42.5 70" stroke="${TEPI}" stroke-width="5.5"/></g></svg>`;
  document.body.append(b);

  // ada tulisan atau tombol tepat di bawahnya?
  function menutupi() {
    const x0 = innerWidth - 70, y0 = innerHeight - 98;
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
