/* Penghitung kunjungan dan klik (Google Analytics 4). Tidak memuat apa pun selama LAMAN.ga4 kosong. */
(function () {
  'use strict';
  const id = (window.LAMAN && LAMAN.ga4) || '';
  const hidup = /^G-[A-Z0-9]+$/i.test(id) && location.protocol === 'https:';
  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  if (hidup) {
    const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + id; document.head.appendChild(s);
    const aman = { page_location: location.origin + location.pathname + (/[?&]t=/.test(location.search) ? '' : location.search) }; // nama toko di tautan kotak hadiah tidak ikut dikirim
    gtag('js', new Date()); gtag('config', id, aman);
  }
  window.hitung = (nama, data) => { if (hidup) gtag('event', nama, data || {}); };
  document.addEventListener('click', (e) => { const a = e.target.closest('[data-klik]'); if (a) hitung('klik', { tombol: a.dataset.klik }); });
  const p = document.getElementById('privasi'); if (p && hidup) p.hidden = false;
})();
