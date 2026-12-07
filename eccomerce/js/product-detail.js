/* ========================================
   ATWATCH - PRODUCT DETAIL PAGE
======================================== */

(function () {
    'use strict';

    function renderStars(rating) {
        const rounded = Math.round(Number(rating) || 5);
        let html = '';
        for (let i = 1; i <= 5; i++) {
            html += `<i class="bi ${i <= rounded ? 'bi-star-fill text-warning' : 'bi-star text-muted'}"></i>`;
        }
        return html;
    }

    function renderNotFound(container) {
        container.innerHTML = window.AtwatchUI.renderEmptyState({
            icon: 'bi-watch',
            title: 'Produk Tidak Ditemukan',
            description: 'Produk yang Anda cari tidak tersedia atau telah dihapus dari katalog.',
            ctaText: 'Kembali ke Katalog',
            ctaHref: 'products.html'
        });
        const rel = document.getElementById('relatedSection');
        if (rel) rel.classList.add('d-none');
    }

    function renderProductDetail(product) {
        const store = window.AtwatchStore;
        const ui = window.AtwatchUI;
        const container = document.getElementById('productDetailContainer');
        const breadcrumb = document.getElementById('detailBreadcrumb');
        const stickyBar = document.getElementById('stickyPurchaseBar');

        document.title = `${product.name} — Atwatch`;
        document.body.classList.add('has-sticky-bar');

        breadcrumb.innerHTML = `
            <li class="breadcrumb-item"><a href="index.html" class="text-decoration-none text-secondary">Beranda</a></li>
            <li class="breadcrumb-item"><a href="products.html" class="text-decoration-none text-secondary">Katalog</a></li>
            <li class="breadcrumb-item"><a href="products.html?brand=${encodeURIComponent(product.brandSlug)}" class="text-decoration-none text-secondary">${ui.escapeHTML(product.brandName)}</a></li>
            <li class="breadcrumb-item active text-navy fw-semibold" aria-current="page">${ui.escapeHTML(product.name)}</li>
        `;

        const productViews = Array.isArray(product.galleryViews) && product.galleryViews.length > 0
            ? product.galleryViews
            : [{ label: 'Depan', url: product.image }];
        const views = productViews.filter((view, index, list) =>
            list.findIndex(candidate => candidate.url === view.url) === index
        );

        const hasDiscount = Boolean(product.originalPrice && product.originalPrice > product.price);
        const discountPct = product.discountPercent || (hasDiscount ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0);
        const outOfStock = Number(product.stock) <= 0;

        const specs = product.specs || product.specifications || {};
        const specRows = [
            ['Merek', product.brandName || 'Tidak tersedia'],
            ['Kategori', product.categoryName || 'Tidak tersedia'],
            ['Movement', specs.movementType || specs.movement || 'Tidak tersedia'],
            ['Diameter Case', specs.caseDiameter || 'Tidak tersedia'],
            ['Ketebalan', specs.thickness || 'Tidak tersedia'],
            ['Material Case', specs.caseMaterial || 'Tidak tersedia'],
            ['Kaca', specs.glass || 'Tidak tersedia'],
            ['Strap', specs.strap || 'Tidak tersedia'],
            ['Ketahanan Air', specs.waterResistance || 'Tidak tersedia']
        ];

        const vouchers = store.getVouchers();
        const selectedVoucher = store.getSelectedVoucherCode();
        const reviews = Array.isArray(product.reviews) ? product.reviews : [];
        const shipMethods = store.getShippingMethods();
        const minShipCost = shipMethods.length > 0 ? Math.min(...shipMethods.map(s => s.cost)) : 20000;

        container.innerHTML = `
            <!-- 2. MAIN PRODUCT SECTION (2 COLUMNS) -->
            <div class="bg-white border rounded-4 p-4 p-lg-5 shadow-sm mb-4">
                <div class="row g-4 g-lg-5">
                    <!-- KOLOM KIRI: PRODUCT GALLERY -->
                    <div class="col-lg-6">
                        <div class="detail-main-img-wrap mb-3 position-relative border ${views.length > 1 ? 'is-carousel' : ''}" role="region" aria-label="${views.length > 1 ? 'Galeri foto produk. Geser ke kiri atau kanan untuk melihat foto berikutnya.' : 'Foto produk'}">
                            <img id="mainProductImage" src="${ui.escapeHTML(views[0].url)}" alt="${ui.escapeHTML(product.name)}" draggable="false">
                            ${hasDiscount ? `<span class="badge bg-danger position-absolute top-0 start-0 m-3 rounded-pill px-3 py-2">Hemat ${discountPct}%</span>` : ''}
                            ${views.length > 1 ? `
                                <button type="button" class="gallery-nav-btn gallery-nav-prev" id="galleryPrevious" aria-label="Foto sebelumnya">
                                    <i class="bi bi-chevron-left" aria-hidden="true"></i>
                                </button>
                                <button type="button" class="gallery-nav-btn gallery-nav-next" id="galleryNext" aria-label="Foto berikutnya">
                                    <i class="bi bi-chevron-right" aria-hidden="true"></i>
                                </button>
                            ` : ''}
                            <div class="gallery-image-position" id="galleryImagePosition" role="status" aria-live="polite">1 / ${views.length}</div>
                        </div>
                        ${views.length > 1 ? `
                            <div class="d-flex flex-wrap gap-2" id="galleryThumbs">
                                ${views.map((v, idx) => `
                                    <div class="gallery-thumb-card ${idx === 0 ? 'active' : ''}" data-img="${ui.escapeHTML(v.url)}" role="button" tabindex="0">
                                        <img src="${ui.escapeHTML(v.url)}" alt="${ui.escapeHTML(product.name)} - ${ui.escapeHTML(v.label)}">
                                        <div class="thumb-label">${ui.escapeHTML(v.label)}</div>
                                    </div>
                                `).join('')}
                            </div>
                        ` : ''}
                    </div>

                    <!-- KOLOM KANAN: PRODUCT INFORMATION -->
                    <div class="col-lg-6 d-flex flex-column">
                        <div class="d-flex flex-wrap align-items-center gap-2 mb-2">
                            <a href="products.html?brand=${encodeURIComponent(product.brandSlug)}" class="text-sage small fw-bold text-decoration-none text-uppercase" style="letter-spacing: 0.5px;">
                                ${ui.escapeHTML(product.brandName)}
                            </a>
                            <span class="text-muted">•</span>
                            <a href="products.html?category=${encodeURIComponent(product.categorySlug)}" class="badge bg-light text-dark border text-decoration-none">
                                ${ui.escapeHTML(product.categoryName)}
                            </a>
                            <span class="ms-auto small text-muted">SKU: <strong>${ui.escapeHTML(product.sku)}</strong></span>
                        </div>

                        <h1 class="h2 fw-bold text-navy mb-2">${ui.escapeHTML(product.name)}</h1>

                        <div class="d-flex align-items-center gap-2 mb-3 small">
                            <span>${renderStars(product.rating)}</span>
                            <span class="fw-semibold text-navy">${product.rating || '4.9'}</span>
                            <span class="text-muted">(${product.reviewCount} ulasan • ${product.sold || 0} terjual)</span>
                        </div>

                        <!-- Price -->
                        <div class="p-3 bg-light rounded-4 border mb-3">
                            <div class="d-flex align-items-baseline gap-3 flex-wrap">
                                <span class="h2 fw-bold text-sage mb-0">${store.formatRupiah(product.price)}</span>
                                ${hasDiscount ? `<span class="text-muted text-decoration-line-through fs-6">${store.formatRupiah(product.originalPrice)}</span>` : ''}
                                ${hasDiscount ? `<span class="badge bg-danger rounded-pill">-${discountPct}%</span>` : ''}
                            </div>
                            <div class="small text-secondary mt-2">
                                <i class="bi bi-truck me-1 text-sage"></i>Estimasi ongkos kirim mulai <strong>${store.formatRupiah(minShipCost)}</strong> saat checkout
                            </div>
                        </div>

                        <!-- Stock & Size Guide -->
                        <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                            <div>
                                ${outOfStock
                                    ? '<span class="badge bg-danger-subtle text-danger-emphasis border border-danger-subtle px-3 py-2 rounded-pill"><i class="bi bi-x-circle me-1"></i>Stok Habis</span>'
                                    : `<span class="badge bg-success-subtle text-success-emphasis border border-success-subtle px-3 py-2 rounded-pill"><i class="bi bi-check-circle me-1"></i>Tersedia: ${product.stock} unit</span>`
                                }
                            </div>
                            <button type="button" class="btn btn-link btn-sm text-sage text-decoration-none p-0 fw-semibold" data-bs-toggle="modal" data-bs-target="#sizeGuideModal">
                                <i class="bi bi-rulers me-1"></i>Panduan Ukuran
                            </button>
                        </div>

                        <!-- Quantity & Live Subtotal -->
                        <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 p-3 border rounded-4 mb-3">
                            <div>
                                <label for="detailQtyInput" class="form-label small fw-semibold text-navy d-block mb-1">Jumlah</label>
                                <div class="qty-control">
                                    <button type="button" id="qtyMinusBtn" aria-label="Kurangi jumlah" ${outOfStock ? 'disabled' : ''}>-</button>
                                    <input type="number" id="detailQtyInput" value="${outOfStock ? 0 : 1}" min="1" max="${product.stock}" readonly aria-label="Jumlah produk">
                                    <button type="button" id="qtyPlusBtn" aria-label="Tambah jumlah" ${outOfStock ? 'disabled' : ''}>+</button>
                                </div>
                            </div>
                            <div class="text-end">
                                <div class="small text-muted">Subtotal</div>
                                <div class="h5 fw-bold text-navy mb-0" id="detailSubtotal">${store.formatRupiah(outOfStock ? 0 : product.price)}</div>
                            </div>
                        </div>

                        <!-- Actions -->
                        <div class="d-flex flex-column flex-sm-row gap-2 mb-4">
                            <button type="button" id="detailAddToCartBtn" class="btn btn-outline-navy flex-fill py-2" ${outOfStock ? 'disabled' : ''}>
                                <i class="bi bi-bag-plus me-1"></i>Tambah ke Keranjang
                            </button>
                            <button type="button" id="detailBuyNowBtn" class="btn btn-navy flex-fill py-2" ${outOfStock ? 'disabled' : ''}>
                                Beli Sekarang
                            </button>
                        </div>

                        <!-- 3. VOUCHER SECTION -->
                        <div class="border-top pt-3">
                            <div class="d-flex justify-content-between align-items-center mb-2">
                                <h6 class="fw-bold text-navy small mb-0"><i class="bi bi-ticket-perforated me-1 text-sage"></i>Voucher Tersedia</h6>
                                <small class="text-muted" id="selectedVoucherStatus"></small>
                            </div>
                            <div class="d-flex flex-column gap-2" id="detailVoucherList"></div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 4. TRUST INFORMATION -->
            <div class="bg-white border rounded-4 p-4 shadow-sm mb-4">
                <div class="row g-3 align-items-center small">
                    <div class="col-sm-6 col-lg-3 d-flex align-items-start gap-2">
                        <i class="bi bi-shield-check fs-5 text-sage"></i>
                        <div>
                            <div class="fw-bold text-navy">Garansi Toko Simulasi</div>
                            <div class="text-muted">Perlindungan 2 tahun (simulasi demo)</div>
                        </div>
                    </div>
                    <div class="col-sm-6 col-lg-3 d-flex align-items-start gap-2">
                        <i class="bi bi-truck fs-5 text-sage"></i>
                        <div>
                            <div class="fw-bold text-navy">Estimasi Pengiriman</div>
                            <div class="text-muted">Regular, Express, Same Day (1–4 hari)</div>
                        </div>
                    </div>
                    <div class="col-sm-6 col-lg-3 d-flex align-items-start gap-2">
                        <i class="bi bi-credit-card fs-5 text-sage"></i>
                        <div>
                            <div class="fw-bold text-navy">Pembayaran Fleksibel</div>
                            <div class="text-muted">Transfer Bank, E-Wallet, COD (simulasi)</div>
                        </div>
                    </div>
                    <div class="col-sm-6 col-lg-3 d-flex align-items-center justify-content-between gap-2">
                        <div>
                            <div class="fw-bold text-navy">Brand: ${ui.escapeHTML(product.brandName)}</div>
                            <div class="text-muted">${product.brandObj ? ui.escapeHTML(product.brandObj.country) : '-'} • SKU ${ui.escapeHTML(product.sku)}</div>
                        </div>
                        <button type="button" id="shareProductBtn" class="btn btn-light btn-sm rounded-pill border" title="Bagikan Produk">
                            <i class="bi bi-share me-1"></i>Bagikan
                        </button>
                    </div>
                </div>
            </div>

            <!-- 5. PRODUCT DESCRIPTION (2 COLUMNS) -->
            <div class="bg-white border rounded-4 p-4 p-lg-5 shadow-sm mb-4">
                <div class="row g-4">
                    <div class="col-lg-4">
                        <span class="badge-soft d-inline-block mb-2">Tentang Produk</span>
                        <h3 class="h4 fw-bold text-navy mb-1">Deskripsi Produk</h3>
                        <p class="text-muted small mb-0">Informasi desain dan karakter ${ui.escapeHTML(product.name)}.</p>
                    </div>
                    <div class="col-lg-8">
                        <p class="text-secondary mb-2">${ui.escapeHTML(product.description)}</p>
                        ${product.brandObj ? `<p class="text-muted small mb-0"><strong>Tentang Brand (${ui.escapeHTML(product.brandName)}):</strong> ${ui.escapeHTML(product.brandObj.description)}</p>` : ''}
                    </div>
                </div>
            </div>

            <!-- 6. PRODUCT SPECIFICATIONS -->
            <div class="bg-white border rounded-4 p-4 p-lg-5 shadow-sm mb-4">
                <h3 class="h4 fw-bold text-navy mb-3">Spesifikasi Jam Tangan</h3>
                <div class="table-responsive">
                    <table class="table table-striped table-borderless align-middle small mb-0">
                        <tbody>
                            ${specRows.map(([label, val]) => `
                                <tr>
                                    <td class="text-muted fw-medium py-2 ps-3" style="width: 35%;">${ui.escapeHTML(label)}</td>
                                    <td class="fw-semibold text-navy py-2">${ui.escapeHTML(val)}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- 8. REVIEWS -->
            <div class="bg-white border rounded-4 p-4 p-lg-5 shadow-sm mb-4">
                <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4 pb-3 border-bottom">
                    <div>
                        <h3 class="h4 fw-bold text-navy mb-1">Ulasan Pembeli (Simulasi)</h3>
                        <p class="text-secondary small mb-0">Penilaian pengguna untuk ${ui.escapeHTML(product.name)}.</p>
                    </div>
                    <div class="text-md-end">
                        <div class="h3 fw-bold text-navy mb-0">${product.rating || '4.9'} <small class="fs-6 text-muted">/ 5.0</small></div>
                        <div class="small">${renderStars(product.rating)} <span class="text-muted ms-1">(${reviews.length} ulasan)</span></div>
                    </div>
                </div>

                ${reviews.length === 0
                    ? ui.renderEmptyState({
                        icon: 'bi-chat-square-text',
                        title: 'Belum Ada Ulasan',
                        description: `Belum ada ulasan pembeli simulasi untuk ${product.name} saat ini.`
                    })
                    : `<div class="row g-3">
                        ${reviews.map(r => `
                            <div class="col-md-6">
                                <div class="p-3 bg-light border rounded-4 h-100">
                                    <div class="d-flex justify-content-between align-items-center mb-2">
                                        <span class="fw-bold text-navy small">${ui.escapeHTML(r.author)}</span>
                                        <small class="text-muted">${ui.escapeHTML(r.date)}</small>
                                    </div>
                                    <div class="small mb-2">${renderStars(r.rating)}</div>
                                    <p class="text-secondary small mb-0">${ui.escapeHTML(r.comment)}</p>
                                </div>
                            </div>
                        `).join('')}
                    </div>`
                }
            </div>

            <!-- 9. CUSTOMER SUPPORT -->
            <div class="bg-white border rounded-4 p-4 shadow-sm">
                <div class="row g-3 align-items-center">
                    <div class="col-lg-5">
                        <h5 class="fw-bold text-navy mb-1"><i class="bi bi-headset me-2 text-sage"></i>Layanan Pelanggan Atwatch</h5>
                        <p class="text-secondary small mb-0">Butuh bantuan memilih ukuran atau informasi pesanan simulasi?</p>
                    </div>
                    <div class="col-lg-7">
                        <div class="row g-2 small">
                            <div class="col-sm-4">
                                <div class="p-3 bg-light rounded-3 h-100">
                                    <div class="text-muted">Jam Layanan</div>
                                    <div class="fw-semibold text-navy">Senin–Sabtu, 09.00–18.00</div>
                                </div>
                            </div>
                            <div class="col-sm-4">
                                <div class="p-3 bg-light rounded-3 h-100">
                                    <div class="text-muted">WhatsApp Simulasi</div>
                                    <div class="fw-semibold text-navy">0895246352182</div>
                                </div>
                            </div>
                            <div class="col-sm-4">
                                <div class="p-3 bg-light rounded-3 h-100">
                                    <div class="text-muted">Email Support</div>
                                    <div class="fw-semibold text-navy">atwatch@gmail.com</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // 10. STICKY PURCHASE BAR
        stickyBar.classList.remove('d-none');
        stickyBar.innerHTML = `
            <div class="container d-flex align-items-center justify-content-between gap-3">
                <div class="min-width-0">
                    <div class="fw-bold text-navy text-truncate">${ui.escapeHTML(product.name)}</div>
                    <div class="small text-sage fw-bold" id="stickySubtotalText">${store.formatRupiah(product.price)}</div>
                </div>
                <div class="d-flex align-items-center gap-2 flex-shrink-0">
                    <button type="button" id="stickyAddCartBtn" class="btn btn-outline-navy btn-sm d-none d-sm-inline-block" ${outOfStock ? 'disabled' : ''}>
                        + Keranjang
                    </button>
                    <button type="button" id="stickyBuyNowBtn" class="btn btn-navy btn-sm px-4" ${outOfStock ? 'disabled' : ''}>
                        ${outOfStock ? 'Stok Habis' : 'Beli Sekarang'}
                    </button>
                </div>
            </div>
        `;

        // Gallery navigation and swipe handlers
        const mainImg = document.getElementById('mainProductImage');
        const gallery = document.querySelector('.detail-main-img-wrap');
        const galleryThumbs = Array.from(document.querySelectorAll('#galleryThumbs .gallery-thumb-card'));
        const galleryImagePosition = document.getElementById('galleryImagePosition');
        let activeGalleryIndex = Math.max(0, galleryThumbs.findIndex(thumb => thumb.classList.contains('active')));
        const showGalleryImage = index => {
            if (galleryThumbs.length === 0) return;
            const nextIndex = (index + galleryThumbs.length) % galleryThumbs.length;
            if (nextIndex !== activeGalleryIndex) {
                mainImg.classList.remove('gallery-image-changing');
                void mainImg.offsetWidth;
                mainImg.src = galleryThumbs[nextIndex].dataset.img;
                mainImg.classList.add('gallery-image-changing');
            }
            activeGalleryIndex = nextIndex;
            galleryImagePosition.textContent = `${activeGalleryIndex + 1} / ${galleryThumbs.length}`;
            galleryThumbs.forEach((thumb, thumbIndex) => {
                thumb.classList.toggle('active', thumbIndex === activeGalleryIndex);
            });
        };

        const galleryPrevious = document.getElementById('galleryPrevious');
        const galleryNext = document.getElementById('galleryNext');
        if (galleryPrevious && galleryNext) {
            galleryPrevious.addEventListener('click', function () {
                showGalleryImage(activeGalleryIndex - 1);
            });
            galleryNext.addEventListener('click', function () {
                showGalleryImage(activeGalleryIndex + 1);
            });
        }

        galleryThumbs.forEach((thumb, index) => {
            thumb.addEventListener('click', function () {
                showGalleryImage(index);
            });
            thumb.addEventListener('keydown', function (event) {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    showGalleryImage(index);
                }
            });
        });

        if (galleryThumbs.length > 1) {
            let swipeStartX = null;
            gallery.addEventListener('pointerdown', function (event) {
                if (event.target.closest('.gallery-nav-btn')) return;
                if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return;
                swipeStartX = event.clientX;
                gallery.setPointerCapture(event.pointerId);
            });
            gallery.addEventListener('pointerup', function (event) {
                if (swipeStartX === null) return;
                const swipeDistance = event.clientX - swipeStartX;
                swipeStartX = null;
                if (Math.abs(swipeDistance) >= 40) {
                    showGalleryImage(activeGalleryIndex + (swipeDistance < 0 ? 1 : -1));
                }
            });
            gallery.addEventListener('pointercancel', function () {
                swipeStartX = null;
            });
        }

        // Quantity & Subtotal & Voucher Reactivity
        const qtyInput = document.getElementById('detailQtyInput');
        const subtotalEl = document.getElementById('detailSubtotal');
        const stickySubEl = document.getElementById('stickySubtotalText');

        function getCurrentSubtotal() {
            const qty = outOfStock ? 0 : (Number(qtyInput.value) || 1);
            return product.price * qty;
        }

        function renderVouchers() {
            const listEl = document.getElementById('detailVoucherList');
            const statusEl = document.getElementById('selectedVoucherStatus');
            const activeCode = store.getSelectedVoucherCode();
            const currentSub = getCurrentSubtotal();

            statusEl.textContent = activeCode ? `Dipilih: ${activeCode}` : 'Belum dipilih';

            listEl.innerHTML = vouchers.map(v => {
                const isSelected = activeCode === v.code;
                const eligible = currentSub >= v.minSubtotal;
                const diff = Math.max(0, v.minSubtotal - currentSub);

                return `
                    <div class="voucher-select-card d-flex justify-content-between align-items-center gap-2 ${isSelected ? 'active' : ''}" data-code="${ui.escapeHTML(v.code)}">
                        <div>
                            <div class="d-flex align-items-center gap-2">
                                <span class="badge bg-navy text-white">${ui.escapeHTML(v.code)}</span>
                                <span class="fw-semibold text-navy small">${ui.escapeHTML(v.label)}</span>
                            </div>
                            <div class="text-muted mt-1" style="font-size: 0.76rem;">
                                Min. belanja ${store.formatRupiah(v.minSubtotal)} •
                                <span class="${eligible ? 'text-success fw-semibold' : 'text-warning-emphasis'}">
                                    ${eligible ? 'Memenuhi syarat' : `Tambah ${store.formatRupiah(diff)} lagi`}
                                </span>
                            </div>
                        </div>
                        <button type="button" class="btn btn-sm ${isSelected ? 'btn-navy' : 'btn-outline-navy'} rounded-pill px-3 js-select-voucher" data-code="${ui.escapeHTML(v.code)}">
                            ${isSelected ? 'Dipilih' : 'Pilih'}
                        </button>
                    </div>
                `;
            }).join('');

            listEl.querySelectorAll('.js-select-voucher').forEach(btn => {
                btn.addEventListener('click', function () {
                    const code = this.dataset.code;
                    const cur = store.getSelectedVoucherCode();
                    if (cur === code) {
                        store.setSelectedVoucherCode('');
                        ui.showToast('Pilihan voucher dibatalkan.', 'info');
                    } else {
                        store.setSelectedVoucherCode(code);
                        ui.showToast(`Voucher ${code} dipilih untuk checkout.`, 'success');
                    }
                    renderVouchers();
                });
            });
        }

        function syncSubtotal() {
            const sub = getCurrentSubtotal();
            subtotalEl.textContent = store.formatRupiah(sub);
            stickySubEl.textContent = outOfStock
                ? 'Stok Habis'
                : `${store.formatRupiah(sub)} (${qtyInput.value} unit)`;
            renderVouchers();
        }

        if (!outOfStock) {
            document.getElementById('qtyMinusBtn').addEventListener('click', () => {
                const cur = Number(qtyInput.value) || 1;
                if (cur > 1) {
                    qtyInput.value = cur - 1;
                    syncSubtotal();
                }
            });
            document.getElementById('qtyPlusBtn').addEventListener('click', () => {
                const cur = Number(qtyInput.value) || 1;
                if (cur < product.stock) {
                    qtyInput.value = cur + 1;
                    syncSubtotal();
                } else {
                    ui.showToast(`Maksimal stok tersedia adalah ${product.stock} unit.`, 'warning');
                }
            });

            function handleAddToCart() {
                const qty = Number(qtyInput.value) || 1;
                const res = store.addToCart(product.id, qty);
                ui.showToast(res.message, res.success ? 'success' : (res.requiresAuth ? 'warning' : 'danger'));
                if (res.requiresAuth) {
                    ui.redirectToLogin();
                }
            }

            function handleBuyNow() {
                const qty = Number(qtyInput.value) || 1;
                const res = store.addToCart(product.id, qty);
                if (res.success) {
                    if (window.AtwatchRouter) window.AtwatchRouter.navigate('checkout.html');
                    else window.location.href = 'checkout.html';
                } else {
                    ui.showToast(res.message, res.requiresAuth ? 'warning' : 'danger');
                    if (res.requiresAuth) {
                        ui.redirectToLogin();
                    }
                }
            }

            document.getElementById('detailAddToCartBtn').addEventListener('click', handleAddToCart);
            document.getElementById('stickyAddCartBtn').addEventListener('click', handleAddToCart);
            document.getElementById('detailBuyNowBtn').addEventListener('click', handleBuyNow);
            document.getElementById('stickyBuyNowBtn').addEventListener('click', handleBuyNow);
        }

        // Share button
        document.getElementById('shareProductBtn').addEventListener('click', async () => {
            const shareUrl = window.location.href;
            try {
                if (navigator.share) {
                    await navigator.share({ title: product.name, url: shareUrl });
                } else if (navigator.clipboard) {
                    await navigator.clipboard.writeText(shareUrl);
                    ui.showToast('Tautan produk berhasil disalin!', 'success');
                }
            } catch (err) {
                ui.showToast('Tautan siap dibagikan.', 'info');
            }
        });

        syncSubtotal();

        // 7. RELATED PRODUCTS (min 4)
        const relatedGrid = document.getElementById('relatedProductsGrid');
        const allProducts = store.getProducts().filter(p => p.id !== product.id);
        const sameCatOrBrand = allProducts.filter(p => Number(p.categoryId) === Number(product.categoryId) || Number(p.brandId) === Number(product.brandId));
        const remaining = allProducts.filter(p => !sameCatOrBrand.some(s => s.id === p.id));
        const related = [...sameCatOrBrand, ...remaining].slice(0, 4);

        relatedGrid.innerHTML = related.map(p => ui.renderProductCard(p)).join('');
        ui.bindAddToCartButtons(relatedGrid);
    }

    async function initializeProductDetailPage() {
        const ui = window.AtwatchUI;
        ui.renderAnnouncementBar();
        ui.renderNavbar('products');
        ui.renderFooter();
        await Promise.all([
            ui.ready,
            ui.renderBreadcrumb([
                { label: 'Beranda', href: 'index.html' },
                { label: 'Katalog', href: 'products.html' },
                { label: 'Detail Produk' }
            ], '#detailBreadcrumbSlot', 'detailBreadcrumb')
        ]);

        const params = new URLSearchParams(window.location.search);
        const key = params.get('id') || params.get('slug');
        const product = key ? window.AtwatchStore.getProductByIdOrSlug(key) : window.AtwatchStore.getProducts()[0];

        if (!product) {
            renderNotFound(document.getElementById('productDetailContainer'));
        } else {
            renderProductDetail(product);
        }
    }

    if (window.AtwatchRouter) {
        window.AtwatchRouter.registerPage('product-detail', initializeProductDetailPage);
    } else {
        document.addEventListener('DOMContentLoaded', initializeProductDetailPage);
    }
})();
