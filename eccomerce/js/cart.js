/* ========================================
   ATWATCH - SHOPPING CART PAGE
======================================== */

(function () {
    'use strict';

    function renderCart() {
        const store = window.AtwatchStore;
        const ui = window.AtwatchUI;
        const container = document.getElementById('cartContent');
        const clearBtn = document.getElementById('clearCartBtn');
        const items = store.getCartDetailed();

        if (items.length === 0) {
            clearBtn.classList.add('d-none');
            container.innerHTML = ui.renderEmptyState({
                icon: 'bi-bag',
                title: 'Keranjang Belanja Kosong',
                description: 'Anda belum menambahkan jam tangan ke dalam keranjang. Jelajahi koleksi kami sekarang.',
                ctaText: 'Belanja Sekarang',
                ctaHref: 'products.html'
            });
            return;
        }

        clearBtn.classList.remove('d-none');
        const totalQty = items.reduce((sum, i) => sum + i.qty, 0);
        const subtotal = items.reduce((sum, i) => sum + i.subtotal, 0);

        const itemsHTML = items.map(item => `
            <div class="p-3 p-md-4 border-bottom d-flex flex-column flex-sm-row align-items-sm-center gap-3">
                <a href="products-detail.html?id=${item.productId}" class="flex-shrink-0">
                    <img src="${ui.escapeHTML(item.image)}" alt="${ui.escapeHTML(item.name)}"
                         class="rounded-3 object-fit-cover bg-light" style="width: 88px; height: 88px;">
                </a>

                <div class="flex-grow-1">
                    <div class="text-sage fw-semibold small text-uppercase">${ui.escapeHTML(item.brandName || '')}</div>
                    <h6 class="fw-bold mb-1">
                        <a href="products-detail.html?id=${item.productId}" class="text-decoration-none text-navy">
                            ${ui.escapeHTML(item.name)}
                        </a>
                    </h6>
                    <div class="text-sage fw-semibold small">${store.formatRupiah(item.price)} / unit</div>
                    <div class="text-muted" style="font-size: 0.75rem;">Stok tersedia: ${item.stock}</div>
                </div>

                <div class="d-flex align-items-center justify-content-between justify-content-sm-end gap-3">
                    <div class="qty-control">
                        <button type="button" class="js-qty-dec" data-id="${item.productId}" aria-label="Kurangi">-</button>
                        <input type="number" value="${item.qty}" min="1" max="${item.stock}" readonly aria-label="Jumlah">
                        <button type="button" class="js-qty-inc" data-id="${item.productId}" aria-label="Tambah">+</button>
                    </div>

                    <div class="text-end" style="min-width: 110px;">
                        <div class="fw-bold text-navy">${store.formatRupiah(item.subtotal)}</div>
                    </div>

                    <button type="button" class="btn btn-light btn-sm text-danger rounded-circle js-remove-item"
                            data-id="${item.productId}" data-name="${ui.escapeHTML(item.name)}" title="Hapus produk" aria-label="Hapus">
                        <i class="bi bi-x-lg"></i>
                    </button>
                </div>
            </div>
        `).join('');

        container.innerHTML = `
            <div class="row g-4">
                <div class="col-lg-8">
                    <div class="bg-white border rounded-4 shadow-sm overflow-hidden">
                        ${itemsHTML}
                    </div>
                    <div class="mt-3">
                        <a href="products.html" class="btn btn-outline-navy btn-sm">
                            <i class="bi bi-arrow-left me-1"></i>Lanjut Belanja
                        </a>
                    </div>
                </div>

                <div class="col-lg-4">
                    <div class="bg-white border rounded-4 p-4 shadow-sm sticky-lg-top" style="top: 90px;">
                        <h5 class="fw-bold text-navy mb-3">Ringkasan Keranjang</h5>

                        <div class="d-flex justify-content-between small text-secondary mb-2">
                            <span>Total Item (${totalQty} unit)</span>
                            <span>${store.formatRupiah(subtotal)}</span>
                        </div>

                        <div class="d-flex justify-content-between small text-secondary mb-3 pb-3 border-bottom">
                            <span>Ongkos Kirim</span>
                            <span>Dihitung saat checkout</span>
                        </div>

                        <div class="d-flex justify-content-between align-items-center mb-3">
                            <span class="fw-bold text-navy">Total Sementara</span>
                            <span class="h5 fw-bold text-sage mb-0">${store.formatRupiah(subtotal)}</span>
                        </div>

                        <div class="alert alert-light border small text-secondary mb-3 py-2">
                            <i class="bi bi-ticket-perforated me-1 text-sage"></i>
                            Punya kode promo <strong>ATWATCH20</strong>? Masukkan di halaman checkout.
                        </div>

                        <a href="checkout.html" class="btn btn-navy w-100 py-2">
                            Lanjut ke Checkout <i class="bi bi-arrow-right ms-1"></i>
                        </a>
                    </div>
                </div>
            </div>
        `;

        // Bind events
        container.querySelectorAll('.js-qty-dec').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = Number(btn.dataset.id);
                const item = items.find(i => i.productId === id);
                if (!item) return;
                if (item.qty <= 1) {
                    ui.showConfirmModal({
                        title: 'Hapus Produk?',
                        message: `Hapus ${item.name} dari keranjang?`,
                        confirmText: 'Hapus',
                        confirmClass: 'btn-danger',
                        onConfirm: () => {
                            store.removeFromCart(id);
                            renderCart();
                        }
                    });
                } else {
                    store.updateCartQuantity(id, item.qty - 1);
                    renderCart();
                }
            });
        });

        container.querySelectorAll('.js-qty-inc').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = Number(btn.dataset.id);
                const item = items.find(i => i.productId === id);
                if (!item) return;
                const res = store.updateCartQuantity(id, item.qty + 1);
                if (!res.success) {
                    ui.showToast(res.message, 'warning');
                } else {
                    renderCart();
                }
            });
        });

        container.querySelectorAll('.js-remove-item').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = Number(btn.dataset.id);
                const name = btn.dataset.name;
                ui.showConfirmModal({
                    title: 'Hapus Item',
                    message: `Yakin ingin menghapus ${name} dari keranjang?`,
                    confirmText: 'Hapus',
                    confirmClass: 'btn-danger',
                    onConfirm: () => {
                        store.removeFromCart(id);
                        ui.showToast(`${name} dihapus dari keranjang.`, 'info');
                        renderCart();
                    }
                });
            });
        });
    }

    function initializeCartPage() {
        const user = window.Auth.getCurrentUser();
        if (user && user.role === 'admin') {
            window.location.replace('admin/index.html');
            return;
        }

        window.AtwatchUI.renderAnnouncementBar();
        window.AtwatchUI.renderNavbar('');
        window.AtwatchUI.renderBreadcrumb([
            { label: 'Beranda', href: 'index.html' },
            { label: 'Keranjang Belanja' }
        ], '#breadcrumbSlot');
        window.AtwatchUI.renderFooter();

        document.getElementById('clearCartBtn').addEventListener('click', () => {
            window.AtwatchUI.showConfirmModal({
                title: 'Kosongkan Keranjang',
                message: 'Semua produk di dalam keranjang akan dihapus. Lanjutkan?',
                confirmText: 'Kosongkan',
                confirmClass: 'btn-danger',
                onConfirm: () => {
                    window.AtwatchStore.clearCart();
                    window.AtwatchUI.showToast('Keranjang berhasil dikosongkan.', 'info');
                    renderCart();
                }
            });
        });

        renderCart();
    }

    if (window.AtwatchRouter) {
        window.AtwatchRouter.registerPage('cart', initializeCartPage);
    } else {
        document.addEventListener('DOMContentLoaded', initializeCartPage);
    }
})();
