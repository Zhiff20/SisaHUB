// Interaksi ringan halaman Transaksi SisaHUB
(() => {
  const orders = [...document.querySelectorAll('.seno-order')];
  const tabs = [...document.querySelectorAll('.seno-tab[data-filter]')];
  const searchInput = document.querySelector('.seno-search input');
  const overlay = document.getElementById('senoDetailOverlay');
  const detailContent = document.getElementById('senoDetailContent');
  const closeButton = document.querySelector('.seno-detail-close');
  const emptyMessage = document.querySelector('.seno-empty');
  let activeFilter = 'Semua';

  // Filter status dan pencarian bekerja bersama.
  function updateOrders() {
    const keyword = (searchInput?.value || '').trim().toLowerCase();
    let visibleCount = 0;
    orders.forEach(order => {
      const statusMatch = activeFilter === 'Semua' || order.dataset.status === activeFilter;
      const textMatch = order.textContent.toLowerCase().includes(keyword);
      order.hidden = !(statusMatch && textMatch);
      if (!order.hidden) visibleCount++;
    });
    if (emptyMessage) emptyMessage.hidden = visibleCount !== 0;
  }

  tabs.forEach(tab => tab.addEventListener('click', event => {
    event.preventDefault();
    activeFilter = tab.dataset.filter;
    tabs.forEach(item => item.classList.toggle('seno-tab--on', item === tab));
    updateOrders();
  }));
  searchInput?.addEventListener('input', updateOrders);

  // Klik foto/nama/rincian barang untuk membuka detail seperti marketplace.
  orders.forEach(order => {
    const productArea = order.querySelector('.seno-order-body');
    productArea?.setAttribute('role', 'button');
    productArea?.setAttribute('tabindex', '0');
    productArea?.setAttribute('aria-label', 'Lihat detail barang');
    const open = () => showDetail(order);
    productArea?.addEventListener('click', event => {
      if (event.target.closest('a, button')) return;
      open();
    });
    productArea?.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); }
    });
  });

  function showDetail(order) {
    const image = order.querySelector('.seno-order-body img');
    const product = order.querySelector('.seno-order-body h3')?.textContent.trim() || 'Barang';
    const location = order.querySelector('.seno-order-body div p')?.textContent.trim() || '-';
    const quantity = order.querySelector('.seno-order-qty')?.textContent.trim() || '-';
    const total = order.querySelector('.seno-order-total strong')?.textContent.trim() || '-';
    const seller = order.querySelector('.seno-order-head b')?.textContent.trim() || '-';
    const invoice = order.querySelector('.seno-order-head span:nth-of-type(1)')?.textContent.trim() || '-';
    const date = order.querySelector('.seno-order-head span:nth-of-type(2)')?.textContent.trim() || '-';
    const status = order.dataset.status || '-';
    detailContent.innerHTML = `
      <div class="seno-detail-top">
        <img src="${image?.getAttribute('src') || ''}" alt="${product.replaceAll('"','&quot;')}">
        <div class="seno-detail-info">
          <p>DETAIL PRODUK</p><h2 id="senoDetailTitle">${product}</h2>
          <p>Lokasi: ${location}</p><p>Jumlah: ${quantity}</p>
          <p class="seno-detail-price">${total}</p>
        </div>
      </div>
      <div class="seno-detail-section"><h3>Informasi pesanan</h3>
        <div class="seno-detail-grid">
          <div class="seno-detail-field"><small>Penjual</small><strong>${seller}</strong></div>
          <div class="seno-detail-field"><small>Status</small><strong>${status}</strong></div>
          <div class="seno-detail-field"><small>Nomor invoice</small><strong>${invoice}</strong></div>
          <div class="seno-detail-field"><small>Tanggal transaksi</small><strong>${date}</strong></div>
        </div>
      </div>`;
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    closeButton?.focus();
    document.body.style.overflow = 'hidden';
  }

  function closeDetail() {
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  closeButton?.addEventListener('click', closeDetail);
  overlay?.addEventListener('click', event => { if (event.target === overlay) closeDetail(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && overlay.classList.contains('is-open')) closeDetail(); });
})();
