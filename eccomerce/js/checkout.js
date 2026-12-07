/* ========================================
   ATWATCH - CHECKOUT PAGE
======================================== */

(function () {
    'use strict';

    let appliedVoucherCode = null;
    let appliedDiscount = 0;

    function renderShippingAndPayment() {
        const store = window.AtwatchStore;
        const ui = window.AtwatchUI;

        const shippingList = document.getElementById('shippingMethodsList');
        const paymentList = document.getElementById('paymentMethodsList');
        const shipMethods = store.getShippingMethods();
        const payMethods = store.getPaymentMethods();

        shippingList.innerHTML = shipMethods.map((m, idx) => `
            <label class="checkout-option-card d-flex align-items-center justify-content-between gap-3">
                <div class="d-flex align-items-center gap-3">
                    <input class="form-check-input mt-0" type="radio" name="shippingMethod" value="${ui.escapeHTML(m.id)}" ${idx === 0 ? 'checked' : ''}>
                    <div>
                        <div class="fw-semibold text-navy small">${ui.escapeHTML(m.name)}</div>
                        <div class="text-muted" style="font-size: 0.78rem;">${ui.escapeHTML(m.eta)}</div>
                    </div>
                </div>
                <span class="fw-bold text-sage small">${store.formatRupiah(m.cost)}</span>
            </label>
        `).join('');

        paymentList.innerHTML = payMethods.map((m, idx) => `
            <label class="checkout-option-card d-flex align-items-start gap-3">
                <input class="form-check-input mt-1" type="radio" name="paymentMethod" value="${ui.escapeHTML(m.id)}" ${idx === 0 ? 'checked' : ''}>
                <div>
                    <div class="fw-semibold text-navy small">${ui.escapeHTML(m.name)}</div>
                    <div class="text-muted" style="font-size: 0.78rem;">${ui.escapeHTML(m.instructions)}</div>
                </div>
            </label>
        `).join('');

        shippingList.querySelectorAll('input[name="shippingMethod"]').forEach(radio => {
            radio.addEventListener('change', updateOrderSummary);
        });
    }

    function getSelectedShipping() {
        const selected = document.querySelector('input[name="shippingMethod"]:checked');
        const methods = window.AtwatchStore.getShippingMethods();
        return methods.find(m => m.id === (selected ? selected.value : '')) || methods[0];
    }

    function getSelectedPayment() {
        const selected = document.querySelector('input[name="paymentMethod"]:checked');
        const methods = window.AtwatchStore.getPaymentMethods();
        return methods.find(m => m.id === (selected ? selected.value : '')) || methods[0];
    }

    function updateOrderSummary() {
        const store = window.AtwatchStore;
        const ui = window.AtwatchUI;
        const items = store.getCartDetailed();

        const itemsList = document.getElementById('summaryItemsList');
        itemsList.innerHTML = items.map(item => `
            <div class="d-flex align-items-center gap-3">
                <img src="${ui.escapeHTML(item.image)}" alt="${ui.escapeHTML(item.name)}"
                     class="rounded-3 object-fit-cover bg-light flex-shrink-0" style="width: 56px; height: 56px;">
                <div class="flex-grow-1 min-width-0">
                    <div class="fw-semibold text-navy small text-truncate">${ui.escapeHTML(item.name)}</div>
                    <div class="text-muted" style="font-size: 0.78rem;">${item.qty} x ${store.formatRupiah(item.price)}</div>
                </div>
                <div class="fw-bold text-navy small">${store.formatRupiah(item.subtotal)}</div>
            </div>
        `).join('');

        const subtotal = items.reduce((sum, i) => sum + i.subtotal, 0);
        const shipping = getSelectedShipping();
        const shippingCost = shipping ? shipping.cost : 0;

        if (appliedVoucherCode) {
            const recheck = store.validateVoucher(appliedVoucherCode, subtotal);
            if (recheck.valid) {
                appliedDiscount = recheck.discount;
            } else {
                appliedVoucherCode = null;
                appliedDiscount = 0;
            }
        }

        const discountRow = document.getElementById('summaryDiscountRow');
        if (appliedDiscount > 0) {
            discountRow.classList.remove('d-none');
            document.getElementById('summaryDiscountCode').textContent = appliedVoucherCode;
            document.getElementById('summaryDiscount').textContent = `-${store.formatRupiah(appliedDiscount)}`;
        } else {
            discountRow.classList.add('d-none');
        }

        const grandTotal = Math.max(0, subtotal - appliedDiscount + shippingCost);
        document.getElementById('summarySubtotal').textContent = store.formatRupiah(subtotal);
        document.getElementById('summaryShipping').textContent = store.formatRupiah(shippingCost);
        document.getElementById('summaryGrandTotal').textContent = store.formatRupiah(grandTotal);
    }

    function prefillUser() {
        const user = window.Auth.getCurrentUser();
        if (!user) return;
        const nameEl = document.getElementById('custName');
        const emailEl = document.getElementById('custEmail');
        const phoneEl = document.getElementById('custPhone');
        if (nameEl && !nameEl.value) nameEl.value = user.fullname || '';
        if (emailEl && !emailEl.value) emailEl.value = user.email || '';
        if (phoneEl && !phoneEl.value) phoneEl.value = user.phone || '';
    }

    function showConfirmation(order) {
        const store = window.AtwatchStore;
        const ui = window.AtwatchUI;

        document.getElementById('checkoutForm').classList.add('d-none');
        const confEl = document.getElementById('checkoutConfirmationState');
        confEl.classList.remove('d-none');

        confEl.innerHTML = `
            <div class="bg-white border rounded-4 p-4 p-md-5 shadow-sm mx-auto" style="max-width: 720px;">
                <div class="text-center mb-4">
                    <div class="about-icon mx-auto mb-3 bg-success-subtle text-success" style="width:68px;height:68px;font-size:2rem;">
                        <i class="bi bi-check-lg"></i>
                    </div>
                    <span class="badge-soft d-inline-block mb-2">Pesanan Berhasil Dibuat</span>
                    <h2 class="h3 fw-bold text-navy mb-1">Terima Kasih, ${ui.escapeHTML(order.customer.fullname)}!</h2>
                    <p class="text-secondary small mb-0">Nomor Pesanan Anda: <strong class="text-navy">${ui.escapeHTML(order.orderNumber)}</strong></p>
                </div>

                <div class="bg-light rounded-4 p-3 p-md-4 mb-4 small">
                    <div class="row g-3">
                        <div class="col-sm-6">
                            <div class="text-muted">Metode Pengiriman</div>
                            <div class="fw-semibold text-navy">${ui.escapeHTML(order.shipping.name)}</div>
                        </div>
                        <div class="col-sm-6">
                            <div class="text-muted">Metode Pembayaran</div>
                            <div class="fw-semibold text-navy">${ui.escapeHTML(order.payment.name)}</div>
                        </div>
                        <div class="col-12">
                            <div class="text-muted">Alamat Pengiriman</div>
                            <div class="fw-medium text-navy">
                                ${ui.escapeHTML(order.address.fullAddress)}, ${ui.escapeHTML(order.address.district)}, ${ui.escapeHTML(order.address.city)}, ${ui.escapeHTML(order.address.province)} ${ui.escapeHTML(order.address.postalCode)}
                            </div>
                        </div>
                        <div class="col-12 border-top pt-3 d-flex justify-content-between align-items-center">
                            <span class="fw-bold text-navy">Total Pembayaran</span>
                            <span class="h5 fw-bold text-sage mb-0">${store.formatRupiah(order.grandTotal)}</span>
                        </div>
                    </div>
                </div>

                <div class="d-flex flex-column flex-sm-row gap-2 justify-content-center">
                    <a href="orders.html" class="btn btn-navy px-4">
                        <i class="bi bi-receipt me-2"></i>Lihat Riwayat Pesanan
                    </a>
                    <a href="products.html" class="btn btn-outline-navy px-4">
                        Lanjut Belanja
                    </a>
                </div>
            </div>
        `;
    }

    function initializeCheckoutPage() {
        appliedVoucherCode = null;
        appliedDiscount = 0;
        if (!window.Auth.requireCustomer()) return;

        const store = window.AtwatchStore;
        const ui = window.AtwatchUI;

        ui.renderAnnouncementBar();
        ui.renderNavbar('');
        ui.renderBreadcrumb([
            { label: 'Beranda', href: 'index.html' },
            { label: 'Keranjang', href: 'cart.html' },
            { label: 'Checkout' }
        ], '#breadcrumbSlot');
        ui.renderFooter();

        const items = store.getCartDetailed();
        if (items.length === 0) {
            document.getElementById('checkoutForm').classList.add('d-none');
            const emptyEl = document.getElementById('checkoutEmptyState');
            emptyEl.classList.remove('d-none');
            emptyEl.innerHTML = ui.renderEmptyState({
                icon: 'bi-bag-x',
                title: 'Tidak Ada Produk untuk Checkout',
                description: 'Keranjang belanja Anda masih kosong. Tambahkan jam tangan terlebih dahulu sebelum checkout.',
                ctaText: 'Jelajahi Katalog',
                ctaHref: 'products.html'
            });
            return;
        }

        renderShippingAndPayment();
        prefillUser();

        // Auto-apply voucher selected on Product Detail if available
        const preselectedVoucher = store.getSelectedVoucherCode();
        if (preselectedVoucher) {
            const voucherInput = document.getElementById('voucherInput');
            const feedback = document.getElementById('voucherFeedback');
            const subtotal = items.reduce((s, i) => s + i.subtotal, 0);
            voucherInput.value = preselectedVoucher;
            const vRes = store.validateVoucher(preselectedVoucher, subtotal);
            if (vRes.valid) {
                appliedVoucherCode = vRes.code;
                appliedDiscount = vRes.discount;
                feedback.className = 'small mt-1 text-success';
                feedback.textContent = vRes.message;
            } else {
                feedback.className = 'small mt-1 text-warning-emphasis';
                feedback.textContent = vRes.message;
            }
        }

        updateOrderSummary();

        // Voucher apply
        document.getElementById('applyVoucherBtn').addEventListener('click', () => {
            const code = document.getElementById('voucherInput').value;
            const subtotal = store.getCartDetailed().reduce((s, i) => s + i.subtotal, 0);
            const res = store.validateVoucher(code, subtotal);
            const feedback = document.getElementById('voucherFeedback');

            if (res.valid) {
                appliedVoucherCode = res.code;
                appliedDiscount = res.discount;
                feedback.className = 'small mt-1 text-success';
                feedback.textContent = res.message;
            } else {
                appliedVoucherCode = null;
                appliedDiscount = 0;
                feedback.className = 'small mt-1 text-danger';
                feedback.textContent = res.message;
            }
            updateOrderSummary();
        });

        // Form submit (with double-submit guard)
        const form = document.getElementById('checkoutForm');
        const placeOrderBtn = document.getElementById('placeOrderBtn');
        let isSubmitting = false;

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            if (isSubmitting) return;
            form.classList.add('was-validated');

            if (!form.checkValidity()) {
                ui.showToast('Lengkapi semua kolom wajib dengan benar.', 'danger');
                return;
            }

            isSubmitting = true;
            if (placeOrderBtn) {
                placeOrderBtn.disabled = true;
                placeOrderBtn.textContent = 'Memproses Pesanan...';
            }

            const shipping = getSelectedShipping();
            const payment = getSelectedPayment();

            const result = store.createOrder({
                customer: {
                    fullname: document.getElementById('custName').value.trim(),
                    email: document.getElementById('custEmail').value.trim().toLowerCase(),
                    phone: document.getElementById('custPhone').value.trim()
                },
                address: {
                    fullAddress: document.getElementById('addrFull').value.trim(),
                    province: document.getElementById('addrProvince').value.trim(),
                    city: document.getElementById('addrCity').value.trim(),
                    district: document.getElementById('addrDistrict').value.trim(),
                    postalCode: document.getElementById('addrPostal').value.trim(),
                    notes: document.getElementById('addrNotes').value.trim()
                },
                shippingMethodId: shipping.id,
                paymentMethodId: payment.id,
                voucherCode: appliedVoucherCode
            });

            if (!result.success) {
                isSubmitting = false;
                if (placeOrderBtn) {
                    placeOrderBtn.disabled = false;
                    placeOrderBtn.innerHTML = '<i class="bi bi-shield-check me-2"></i>Place Order Sekarang';
                }
                ui.showToast(result.message, 'danger');
                return;
            }

            store.setSelectedVoucherCode('');
            ui.showToast(`Pesanan ${result.order.orderNumber} berhasil dibuat!`, 'success');
            showConfirmation(result.order);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    function restoreCheckoutPage(state) {
        const voucher = state && state.controls
            ? state.controls.find(control => control.id === 'voucherInput')
            : null;
        const applyButton = document.getElementById('applyVoucherBtn');
        if (voucher && voucher.value && applyButton) applyButton.click();
    }

    if (window.AtwatchRouter) {
        window.AtwatchRouter.registerPage('checkout', initializeCheckoutPage, restoreCheckoutPage);
    } else {
        document.addEventListener('DOMContentLoaded', initializeCheckoutPage);
    }
})();
