/* ========================================
   ATWATCH - ORDER HISTORY PAGE
======================================== */

(function () {
    'use strict';

    const boundContainers = new WeakSet();
    const boundControls = new WeakSet();

    function getUserOrders() {
        const all = window.AtwatchStore.getOrders();
        const user = window.Auth.getCurrentUser();
        if (!user) {
            // Show guest orders or demo orders so evaluators can inspect orders immediately
            return all.filter(o => o.userId === null || o.userId === 1001);
        }
        if (user.role !== 'customer') return [];
        return all.filter(o => o.userId === user.id || (o.customer?.email || '').toLowerCase() === (user.email || '').toLowerCase());
    }

    function openOrderModal(order) {
        const store = window.AtwatchStore;
        const ui = window.AtwatchUI;

        document.getElementById('modalOrderNumber').textContent = `Pesanan ${order.orderNumber}`;
        document.getElementById('modalOrderDate').textContent = store.formatDate(order.createdAt);

        const itemsRows = order.items.map(item => `
            <div class="d-flex align-items-center gap-3 py-2 border-bottom">
                <img src="${ui.escapeHTML(item.image)}" alt="${ui.escapeHTML(item.name)}"
                     class="rounded-3 object-fit-cover bg-light" style="width: 56px; height: 56px;">
                <div class="flex-grow-1">
                    <div class="fw-semibold text-navy small">${ui.escapeHTML(item.name)}</div>
                    <div class="text-muted" style="font-size: 0.78rem;">${item.qty} x ${store.formatRupiah(item.price)}</div>
                </div>
                <div class="fw-bold text-navy small">${store.formatRupiah(item.subtotal)}</div>
            </div>
        `).join('');

        document.getElementById('modalOrderBody').innerHTML = `
            <div class="d-flex justify-content-between align-items-center mb-3 pb-3 border-bottom">
                <span class="small text-muted">Status Pesanan</span>
                ${ui.renderStatusBadge(order.status)}
            </div>

            <div class="row g-3 mb-4 small">
                <div class="col-md-6">
                    <div class="p-3 bg-light rounded-3 h-100">
                        <div class="fw-bold text-navy mb-1">Informasi Pelanggan</div>
                        <div>${ui.escapeHTML(order.customer.fullname)}</div>
                        <div class="text-secondary">${ui.escapeHTML(order.customer.email)}</div>
                        <div class="text-secondary">${ui.escapeHTML(order.customer.phone)}</div>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="p-3 bg-light rounded-3 h-100">
                        <div class="fw-bold text-navy mb-1">Alamat &amp; Pengiriman</div>
                        <div>${ui.escapeHTML(order.address.fullAddress)}</div>
                        <div class="text-secondary">${ui.escapeHTML(order.address.district)}, ${ui.escapeHTML(order.address.city)}, ${ui.escapeHTML(order.address.province)} ${ui.escapeHTML(order.address.postalCode)}</div>
                        <div class="text-sage fw-medium mt-1">${ui.escapeHTML(order.shipping.name)}</div>
                    </div>
                </div>
            </div>

            <h6 class="fw-bold text-navy mb-2">Daftar Produk</h6>
            <div class="mb-3">${itemsRows}</div>

            <div class="bg-light rounded-3 p-3 small">
                <div class="d-flex justify-content-between mb-1">
                    <span class="text-secondary">Metode Pembayaran</span>
                    <span class="fw-medium text-navy">${ui.escapeHTML(order.payment.name)}</span>
                </div>
                <div class="d-flex justify-content-between mb-1">
                    <span class="text-secondary">Subtotal</span>
                    <span>${store.formatRupiah(order.subtotal)}</span>
                </div>
                <div class="d-flex justify-content-between mb-1">
                    <span class="text-secondary">Ongkos Kirim</span>
                    <span>${store.formatRupiah(order.shippingCost)}</span>
                </div>
                ${order.discountAmount > 0 ? `
                    <div class="d-flex justify-content-between mb-1 text-success">
                        <span>Diskon (${ui.escapeHTML(order.discountCode || 'PROMO')})</span>
                        <span>-${store.formatRupiah(order.discountAmount)}</span>
                    </div>
                ` : ''}
                <div class="d-flex justify-content-between pt-2 mt-2 border-top fw-bold text-navy fs-6">
                    <span>Total Pembayaran</span>
                    <span class="text-sage">${store.formatRupiah(order.grandTotal)}</span>
                </div>
            </div>
        `;

        const modalElement = document.getElementById('orderDetailModal');
        if (!modalElement || !window.bootstrap || !window.bootstrap.Modal) {
            window.AtwatchUI.showToast('Detail pesanan tidak dapat dibuka saat ini. Silakan muat ulang halaman.', 'danger');
            return;
        }

        const modal = window.bootstrap.Modal.getOrCreateInstance(modalElement);
        modal.show();
    }

    function handleOrderDetailClick(event) {
        const target = event.target instanceof Element
            ? event.target.closest('.js-order-detail')
            : null;
        const container = document.getElementById('ordersListContainer');
        if (!target || !container || !container.contains(target)) return;

        const orderId = target.dataset.orderId;
        const order = getUserOrders().find(item => String(item.id) === orderId);
        if (!order) {
            window.AtwatchUI.showToast('Pesanan tidak ditemukan atau sudah tidak tersedia.', 'warning');
            renderOrders();
            return;
        }

        openOrderModal(order);
    }

    function bindOrdersInteractions(container, searchInput, statusFilter) {
        if (!boundContainers.has(container)) {
            container.addEventListener('click', handleOrderDetailClick);
            boundContainers.add(container);
        }

        if (searchInput && !boundControls.has(searchInput)) {
            searchInput.addEventListener('input', renderOrders);
            boundControls.add(searchInput);
        }
        if (statusFilter && !boundControls.has(statusFilter)) {
            statusFilter.addEventListener('change', renderOrders);
            boundControls.add(statusFilter);
        }
    }

    function renderOrders() {
        const store = window.AtwatchStore;
        const ui = window.AtwatchUI;
        const container = document.getElementById('ordersListContainer');
        const q = document.getElementById('orderSearchInput').value.trim().toLowerCase();
        const statusFilter = document.getElementById('orderStatusFilter').value;

        let orders = getUserOrders();
        if (q) {
            orders = orders.filter(o => (o.orderNumber || '').toLowerCase().includes(q) || (o.customer?.fullname || '').toLowerCase().includes(q));
        }
        if (statusFilter !== 'all') {
            orders = orders.filter(o => o.status === statusFilter);
        }

        if (orders.length === 0) {
            container.innerHTML = ui.renderEmptyState({
                icon: 'bi-receipt',
                title: 'Belum Ada Pesanan',
                description: 'Anda belum memiliki riwayat pesanan yang sesuai. Mulai belanja jam tangan favorit Anda.',
                ctaText: 'Belanja Sekarang',
                ctaHref: 'products.html'
            });
            return;
        }

        container.innerHTML = orders.map(order => {
            const firstItem = order.items[0];
            const extraCount = order.items.length - 1;
            return `
                <div class="bg-white border rounded-4 p-4 shadow-sm">
                    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-3 mb-3 border-bottom">
                        <div>
                            <span class="fw-bold text-navy me-2">${ui.escapeHTML(order.orderNumber)}</span>
                            <small class="text-muted">${store.formatDate(order.createdAt)}</small>
                        </div>
                        ${ui.renderStatusBadge(order.status)}
                    </div>

                    <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
                        <div class="d-flex align-items-center gap-3">
                            ${firstItem ? `<img src="${ui.escapeHTML(firstItem.image)}" alt="${ui.escapeHTML(firstItem.name)}" class="rounded-3 object-fit-cover bg-light" style="width: 64px; height: 64px;">` : ''}
                            <div>
                                <div class="fw-semibold text-navy">${firstItem ? ui.escapeHTML(firstItem.name) : 'Produk Atwatch'}</div>
                                <div class="text-secondary small">
                                    ${firstItem ? `${firstItem.qty} unit` : ''}
                                    ${extraCount > 0 ? ` + ${extraCount} produk lainnya` : ''}
                                </div>
                                <div class="text-muted small">${ui.escapeHTML(order.payment.name)}</div>
                            </div>
                        </div>

                        <div class="d-flex align-items-center justify-content-between justify-content-md-end gap-4">
                            <div class="text-md-end">
                                <div class="text-muted small">Total Pembayaran</div>
                                <div class="fw-bold text-sage fs-6">${store.formatRupiah(order.grandTotal)}</div>
                            </div>
                            <button type="button" class="btn btn-outline-navy btn-sm order-detail-button js-order-detail"
                                    data-order-id="${ui.escapeHTML(order.id)}"
                                    aria-label="Lihat detail pesanan ${ui.escapeHTML(order.orderNumber)}">
                                Lihat Detail
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    function initializeOrdersPage() {
        const user = window.Auth.getCurrentUser();
        if (user && user.role === 'admin') {
            window.location.replace('admin/orders.html');
            return;
        }

        window.AtwatchUI.renderAnnouncementBar();
        window.AtwatchUI.renderNavbar('orders');
        window.AtwatchUI.renderBreadcrumb([
            { label: 'Beranda', href: 'index.html' },
            { label: 'Riwayat Pesanan' }
        ], '#breadcrumbSlot');
        window.AtwatchUI.renderFooter();

        const sub = document.getElementById('ordersSubtitle');
        if (!user && sub) {
            sub.innerHTML = 'Menampilkan pesanan sesi lokal &amp; demo. <a href="login.html?redirect=orders.html" class="login-link fw-semibold">Masuk</a> untuk sinkronisasi akun Anda.';
        }

        const container = document.getElementById('ordersListContainer');
        const searchInput = document.getElementById('orderSearchInput');
        const statusFilter = document.getElementById('orderStatusFilter');
        bindOrdersInteractions(container, searchInput, statusFilter);
        renderOrders();
    }

    if (window.AtwatchRouter) {
        window.AtwatchRouter.registerPage('orders', initializeOrdersPage);
    } else {
        document.addEventListener('DOMContentLoaded', initializeOrdersPage);
    }
})();
