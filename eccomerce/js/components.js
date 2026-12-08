/* ========================================
   ATWATCH - SHARED UI COMPONENTS
   Modular HTML component loader (Fetch API) + Vanilla JS
======================================== */

(function (global) {
    'use strict';

    const componentCache = new Map();

    const FALLBACK_TEMPLATES = {
        'toast': `<div class="toast align-items-center bg-white border shadow-sm" role="alert" aria-live="assertive" aria-atomic="true"><div class="d-flex"><div class="toast-body d-flex align-items-center gap-2"><i class="bi {{ICON_CLASS}}"></i><span>{{MESSAGE}}</span></div><button type="button" class="btn-close me-2 m-auto" data-bs-dismiss="toast" aria-label="Tutup"></button></div></div>`,
        'modal-confirmation': `<div class="modal fade" id="atwatchConfirmModal" tabindex="-1" aria-hidden="true"><div class="modal-dialog modal-dialog-centered"><div class="modal-content border-0 shadow rounded-4"><div class="modal-header border-bottom-0 pb-0"><h5 class="modal-title fw-bold text-navy" id="atwatchConfirmTitle"></h5><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Tutup"></button></div><div class="modal-body text-secondary" id="atwatchConfirmBody"></div><div class="modal-footer border-top-0 pt-0"><button type="button" class="btn btn-light rounded-pill px-4" data-bs-dismiss="modal">Batal</button><button type="button" class="btn rounded-pill px-4" id="atwatchConfirmBtn"></button></div></div></div></div>`,
        'product-card': `<div class="{{COL_CLASS}}"><div class="card watch-card h-100 bg-white"><div class="position-relative"><a href="products-detail.html?id={{PRODUCT_ID}}" class="watch-img-wrapper d-block"><img src="{{IMAGE}}" alt="{{NAME}}" loading="lazy"></a>{{DISCOUNT_BADGE}}{{STOCK_BADGE}}</div><div class="card-body d-flex flex-column p-4"><div class="d-flex justify-content-between align-items-center mb-2 gap-2"><a href="products.html?brand={{BRAND_SLUG}}" class="text-decoration-none fw-bold text-sage small text-uppercase" style="letter-spacing: 0.4px;">{{BRAND_NAME}}</a><span class="badge bg-light text-dark border">{{CATEGORY_NAME}}</span></div><h5 class="card-title fw-bold mb-1 fs-6"><a href="products-detail.html?id={{PRODUCT_ID}}" class="text-decoration-none text-dark stretched-link-title">{{NAME}}</a></h5><p class="card-text text-secondary small flex-grow-1 mb-3 line-clamp-2">{{DESCRIPTION}}</p><div class="mb-3"><div class="fw-bold text-sage fs-6">{{PRICE_FORMATTED}}</div>{{ORIGINAL_PRICE_HTML}}</div><div class="mt-auto"><button type="button" class="btn btn-navy product-card-add-btn js-add-to-cart" data-product-id="{{PRODUCT_ID}}" {{DISABLED_ATTR}}><i class="bi bi-cart-plus" aria-hidden="true"></i><span>{{BUTTON_TEXT}}</span></button></div></div></div></div>`,
        'breadcrumb': `<nav aria-label="breadcrumb" class="mb-3"><ol class="breadcrumb small mb-0" data-breadcrumb-list></ol></nav>`,
        'search-bar': `<div class="input-group input-group-sm"><span class="input-group-text bg-light"><i class="bi bi-search"></i></span><input type="search" id="{{INPUT_ID}}" class="form-control" placeholder="{{PLACEHOLDER}}" aria-label="{{PLACEHOLDER}}"></div>`,
        'pagination': `<div class="text-center mt-5"><button type="button" id="loadMoreBtn" class="btn btn-outline-navy px-4 d-none">Muat Lebih Banyak</button></div>`,
        'navbar': `<nav class="navbar navbar-expand-xxl bg-white sticky-top border-bottom py-3 atwatch-navbar"><div class="container"><a class="navbar-brand fs-4 fw-bold flex-shrink-0" href="index.html"><i class="bi bi-watch me-1 text-sage"></i>Atwatch</a><button class="navbar-toggler shadow-none" type="button" data-bs-toggle="collapse" data-bs-target="#atwatchNavbar" aria-controls="atwatchNavbar" aria-expanded="false" aria-label="Toggle navigation"><span class="navbar-toggler-icon"></span></button><div class="collapse navbar-collapse" id="atwatchNavbar"><ul class="navbar-nav mx-xxl-auto gap-xxl-3 mt-3 mt-xxl-0" id="navbarLinksSlot"><li class="nav-item"><a class="nav-link fw-semibold" data-nav-id="home" href="index.html">Beranda</a></li><li class="nav-item"><a class="nav-link fw-semibold" data-nav-id="products" href="products.html">Katalog</a></li><li class="nav-item"><a class="nav-link fw-semibold" data-nav-id="orders" href="orders.html">Pesanan</a></li><li class="nav-item"><a class="nav-link fw-semibold" data-nav-id="about" href="tentang.html">Tentang Kami</a></li></ul><form class="navbar-search-form my-3 my-xxl-0" id="navbarSearchForm" role="search"><div class="input-group"><input type="search" class="form-control rounded-start-pill border-end-0 ps-3" id="navbarSearchInput" placeholder="Cari jam tangan..." aria-label="Cari produk"><button class="btn btn-outline-secondary rounded-end-pill border-start-0 bg-white text-secondary" type="submit" aria-label="Cari"><i class="bi bi-search"></i></button></div></form><div class="navbar-actions d-flex align-items-center gap-2"><a href="admin/index.html" class="btn btn-light rounded-pill navbar-icon-btn js-admin-only-link" title="Admin Dashboard" aria-label="Admin Dashboard"><i class="bi bi-grid"></i></a><a href="cart.html" class="btn btn-light rounded-pill navbar-icon-btn position-relative js-customer-only-link" title="Keranjang Belanja" aria-label="Keranjang Belanja"><i class="bi bi-bag"></i><span id="cartBadge" class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-success js-cart-badge d-none">0</span></a><div id="navbarAccountSlot" class="flex-shrink-0"><a href="login.html" class="btn btn-outline-navy btn-sm px-3 py-2 rounded-pill">Masuk</a></div></div></div></div></nav>`,
        'footer': `<footer class="border-top bg-white pt-5 pb-4 mt-5"><div class="container"><div class="row g-4 pb-4 border-bottom"><div class="col-md-6 col-lg-4"><a href="index.html" class="navbar-brand fs-4 d-inline-block mb-2 text-decoration-none"><i class="bi bi-watch me-1 text-sage"></i>Atwatch</a><p class="text-secondary small mb-3">Marketplace jam tangan kurasi dengan desain minimalis, kaca safir tahan gores, dan mesin presisi tinggi untuk setiap momen.</p></div><div class="col-6 col-lg-2"><h6 class="fw-bold text-navy mb-3">Belanja</h6><ul class="list-unstyled small d-flex flex-column gap-2 mb-0"><li><a href="products.html" class="footer-link">Semua Produk</a></li><li><a href="products.html?category=analog" class="footer-link">Analog</a></li><li><a href="products.html?category=automatic" class="footer-link">Automatic</a></li></ul></div><div class="col-6 col-lg-3"><h6 class="fw-bold text-navy mb-3">Layanan</h6><ul class="list-unstyled small d-flex flex-column gap-2 mb-0"><li><a href="cart.html" class="footer-link">Keranjang Belanja</a></li><li><a href="orders.html" class="footer-link">Lacak Pesanan</a></li><li><a href="tentang.html" class="footer-link">Garansi &amp; Kualitas</a></li></ul></div><div class="col-md-6 col-lg-3"><h6 class="fw-bold text-navy mb-3">Kontak</h6><ul class="list-unstyled small d-flex flex-column gap-2 mb-0"><li><a href="mailto:atwatch@gmail.com" class="footer-link">atwatch@gmail.com</a></li><li class="text-muted">Jakarta Selatan, Indonesia</li></ul></div></div><div class="d-flex flex-column flex-lg-row justify-content-between gap-2 pt-3 small text-muted"><span>&copy; 2026 Atwatch Indonesia. Simulasi Marketplace Tugas Pemrograman Web 1.</span><span>Pembayaran &amp; transaksi bersifat simulasi LocalStorage.</span></div></div></footer>`
    };

    function getBasePath() {
        const path = (global.location && global.location.pathname)
            ? global.location.pathname.replace(/\\/g, '/')
            : '';
        if (path.includes('/admin/') || Boolean(document.body && document.body.dataset && document.body.dataset.adminPage)) {
            return '../';
        }
        return '';
    }

    async function loadComponentTemplate(name) {
        if (componentCache.has(name)) {
            return componentCache.get(name);
        }

        const url = `${getBasePath()}components/${name}.html`;
        const promise = (async () => {
            try {
                if (typeof global.fetch !== 'function') {
                    throw new Error('Fetch API tidak tersedia.');
                }
                const response = await global.fetch(url);
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status} saat memuat ${url}`);
                }
                const html = await response.text();
                return html;
            } catch (err) {
                console.warn(`[AtwatchUI] Gagal memuat komponen "${name}" (${url}):`, err);
                return FALLBACK_TEMPLATES[name] || '';
            }
        })();

        componentCache.set(name, promise);
        return promise;
    }

    function applyTokens(template, tokens) {
        let output = String(template || '');
        Object.keys(tokens).forEach(key => {
            output = output.split(`{{${key}}}`).join(String(tokens[key] ?? ''));
        });
        return output;
    }

    function escapeHTML(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function ensureToastContainer() {
        let container = document.getElementById('atwatchToastContainer');
        if (!container) {
            container = document.createElement('div');
            container.id = 'atwatchToastContainer';
            container.className = 'toast-container position-fixed bottom-0 end-0 p-3';
            container.style.zIndex = '1090';
            document.body.appendChild(container);
        }
        return container;
    }

    async function showToast(message, type = 'success') {
        const container = ensureToastContainer();
        const iconMap = {
            success: 'bi-check-circle-fill text-success',
            danger: 'bi-exclamation-circle-fill text-danger',
            warning: 'bi-exclamation-triangle-fill text-warning',
            info: 'bi-info-circle-fill text-primary'
        };
        const iconClass = iconMap[type] || iconMap.info;

        const tpl = await loadComponentTemplate('toast');
        const wrapper = document.createElement('div');
        wrapper.innerHTML = applyTokens(tpl || FALLBACK_TEMPLATES.toast, {
            ICON_CLASS: iconClass,
            MESSAGE: escapeHTML(message)
        }).trim();

        const toastEl = wrapper.firstElementChild;
        if (!toastEl) return;
        container.appendChild(toastEl);

        if (global.bootstrap && global.bootstrap.Toast) {
            const toast = new global.bootstrap.Toast(toastEl, { delay: 3000 });
            toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
            toast.show();
        } else {
            toastEl.classList.add('show');
            setTimeout(() => toastEl.remove(), 3000);
        }
    }

    async function showConfirmModal({
        title = 'Konfirmasi',
        message = 'Apakah Anda yakin ingin melanjutkan?',
        confirmText = 'Ya, Lanjutkan',
        confirmClass = 'btn-navy',
        onConfirm
    }) {
        let modalEl = document.getElementById('atwatchConfirmModal');
        if (!modalEl) {
            const tpl = await loadComponentTemplate('modal-confirmation');
            const wrapper = document.createElement('div');
            wrapper.innerHTML = (tpl || FALLBACK_TEMPLATES['modal-confirmation']).trim();
            modalEl = wrapper.firstElementChild;
            if (!modalEl) return;
            document.body.appendChild(modalEl);
        }

        modalEl.querySelector('#atwatchConfirmTitle').textContent = title;
        modalEl.querySelector('#atwatchConfirmBody').textContent = message;
        const confirmBtn = modalEl.querySelector('#atwatchConfirmBtn');
        confirmBtn.className = `btn rounded-pill px-4 ${confirmClass}`;
        confirmBtn.textContent = confirmText;

        const bsModal = global.bootstrap && global.bootstrap.Modal
            ? global.bootstrap.Modal.getOrCreateInstance(modalEl)
            : null;

        const newBtn = confirmBtn.cloneNode(true);
        confirmBtn.parentNode.replaceChild(newBtn, confirmBtn);
        newBtn.addEventListener('click', () => {
            if (bsModal) bsModal.hide();
            if (typeof onConfirm === 'function') onConfirm();
        });

        if (bsModal) bsModal.show();
    }

    function renderAnnouncementBar(targetSelector = '#announcementSlot') {
        const slot = document.querySelector(targetSelector);
        if (!slot || slot.dataset.rendered === '1') return;
        slot.innerHTML = `
            <div class="announcement-bar text-white py-2 px-3 small text-center">
                <div class="container d-flex flex-wrap justify-content-center align-items-center gap-2">
                    <span><i class="bi bi-stars me-1"></i>Promo Spesial: Gunakan kode <strong>ATWATCH20</strong> untuk diskon 20%</span>
                    <span class="d-none d-sm-inline opacity-50">|</span>
                    <span class="d-none d-sm-inline">Garansi Resmi 2 Tahun &amp; Pengiriman Seluruh Indonesia</span>
                </div>
            </div>
        `;
        slot.dataset.rendered = '1';
    }

    async function renderNavbar(activePage = '', targetSelector = '#navbarSlot') {
        const slot = document.querySelector(targetSelector);
        if (!slot) return;

        const html = await loadComponentTemplate('navbar');
        if (!html) return;
        if (slot.dataset.rendered !== '1') {
            slot.innerHTML = html;
            slot.dataset.rendered = '1';
        }

        // Highlight active page
        slot.querySelectorAll('[data-nav-id]').forEach(link => {
            link.classList.toggle('active', link.dataset.navId === activePage);
        });

        // Update cart badge
        const cartCount = global.AtwatchStore ? global.AtwatchStore.getCartCount() : 0;
        const badge = slot.querySelector('#cartBadge');
        if (badge) {
            badge.textContent = cartCount;
            badge.classList.toggle('d-none', cartCount === 0);
        }

        // Hydrate account dropdown / login button
        const user = global.Auth ? global.Auth.getCurrentUser() : null;
        const isAdmin = Boolean(user && user.role === 'admin');
        slot.querySelectorAll('.js-admin-only-link').forEach(link => {
            link.hidden = !isAdmin;
        });
        slot.querySelectorAll('.js-customer-only-link').forEach(link => {
            link.hidden = isAdmin;
        });

        const accountSlot = slot.querySelector('#navbarAccountSlot');
        const accountKey = user
            ? `${user.id}:${user.role}:${user.fullname}:${user.email}`
            : 'guest';
        if (accountSlot && accountSlot.dataset.accountKey !== accountKey) {
            accountSlot.innerHTML = user
                ? `
                    <div class="dropdown">
                        <button id="navbarAccountDropdown" class="btn btn-outline-navy btn-sm dropdown-toggle d-flex align-items-center gap-1 px-3 py-2"
                                type="button" data-bs-toggle="dropdown" aria-expanded="false">
                            <i class="bi bi-person-circle"></i>
                            <span class="text-truncate navbar-account-trigger-name">${escapeHTML(user.fullname.split(' ')[0])}</span>
                        </button>
                        <ul class="dropdown-menu dropdown-menu-end navbar-account-menu shadow-sm rounded-3 mt-2" aria-labelledby="navbarAccountDropdown">
                            <li class="px-3 py-2 border-bottom">
                                <div class="fw-semibold small text-navy navbar-account-user-name">${escapeHTML(user.fullname)}</div>
                                <div class="text-muted navbar-account-user-email">${escapeHTML(user.email)}</div>
                            </li>
                            ${user.role === 'customer' ? '<li><a class="dropdown-item py-2 small" href="orders.html"><i class="bi bi-receipt me-2"></i>Pesanan Saya</a></li><li><a class="dropdown-item py-2 small" href="cart.html"><i class="bi bi-bag me-2"></i>Keranjang</a></li>' : ''}
                            ${user.role === 'admin' ? '<li><a class="dropdown-item py-2 small text-primary fw-semibold" href="admin/index.html"><i class="bi bi-speedometer2 me-2"></i>Admin Dashboard</a></li>' : ''}
                            <li><hr class="dropdown-divider"></li>
                            <li><button type="button" class="dropdown-item py-2 small text-danger" id="navLogoutBtn"><i class="bi bi-box-arrow-right me-2"></i>Keluar</button></li>
                        </ul>
                    </div>
                `
                : `<a href="login.html" class="btn btn-outline-navy btn-sm px-3 py-2">Masuk</a>`;
            accountSlot.dataset.accountKey = accountKey;
        }

        const searchForm = slot.querySelector('#navbarSearchForm');
        if (searchForm && searchForm.dataset.bound !== '1') {
            searchForm.dataset.bound = '1';
            const searchInput = slot.querySelector('#navbarSearchInput');
            let searchTimer = null;

            searchInput.addEventListener('input', function () {
                global.clearTimeout(searchTimer);
                searchTimer = global.setTimeout(function () {
                    const q = searchInput.value.trim();
                    const catalogSearch = document.getElementById('catalogSearch');

                    if (catalogSearch) {
                        catalogSearch.dispatchEvent(new CustomEvent('atwatch:search', {
                            detail: q
                        }));
                        return;
                    }

                    const url = q ? `products.html?q=${encodeURIComponent(q)}` : 'products.html';
                    if (global.AtwatchRouter) global.AtwatchRouter.navigate(url);
                    else window.location.href = url;
                }, 400);
            });

            searchInput.addEventListener('atwatch:cancel-search', function () {
                global.clearTimeout(searchTimer);
            });

            searchForm.addEventListener('submit', function (e) {
                e.preventDefault();
                global.clearTimeout(searchTimer);
                const q = searchInput.value.trim();
                const url = q ? `products.html?q=${encodeURIComponent(q)}` : 'products.html';
                if (global.AtwatchRouter) global.AtwatchRouter.navigate(url);
                else window.location.href = url;
            });
        }

        const logoutBtn = slot.querySelector('#navLogoutBtn');
        if (logoutBtn && logoutBtn.dataset.bound !== '1' && global.Auth) {
            logoutBtn.dataset.bound = '1';
            logoutBtn.addEventListener('click', () => global.Auth.logout('login.html'));
        }
    }

    async function renderFooter(targetSelector = '#footerSlot') {
        const slot = document.querySelector(targetSelector);
        if (!slot || slot.dataset.rendered === '1') return;

        const html = await loadComponentTemplate('footer');
        if (html) {
            slot.innerHTML = html;
            const isAdmin = Boolean(global.Auth && global.Auth.isAdmin());
            slot.querySelectorAll('.js-admin-only-link').forEach(link => {
                link.hidden = !isAdmin;
            });
            const isLoggedIn = Boolean(global.Auth && global.Auth.isLoggedIn());
            slot.querySelectorAll('.js-guest-only-link').forEach(link => {
                link.hidden = isLoggedIn;
            });
            slot.dataset.rendered = '1';
        }
    }

    async function renderBreadcrumb(items = [], targetSelector = '#breadcrumbSlot', listId = '') {
        const slot = document.querySelector(targetSelector);
        if (!slot) return;

        const html = await loadComponentTemplate('breadcrumb');
        slot.innerHTML = html || FALLBACK_TEMPLATES.breadcrumb;
        const list = slot.querySelector('[data-breadcrumb-list]');
        if (!list) return;
        if (listId) list.id = listId;

        list.innerHTML = items.map((item, idx) => {
            const isLast = idx === items.length - 1;
            if (isLast || !item.href) {
                return `<li class="breadcrumb-item active text-navy fw-semibold" aria-current="page">${escapeHTML(item.label)}</li>`;
            }
            return `<li class="breadcrumb-item"><a href="${escapeHTML(item.href)}" class="text-decoration-none text-secondary">${escapeHTML(item.label)}</a></li>`;
        }).join('');
    }

    async function renderSearchBar(targetSelector, { inputId = 'catalogSearch', placeholder = 'Nama jam atau brand...' } = {}) {
        const slot = document.querySelector(targetSelector);
        if (!slot) return;
        const tpl = await loadComponentTemplate('search-bar');
        slot.innerHTML = applyTokens(tpl || FALLBACK_TEMPLATES['search-bar'], {
            INPUT_ID: escapeHTML(inputId),
            PLACEHOLDER: escapeHTML(placeholder)
        });
    }

    async function renderPagination(targetSelector = '#catalogPaginationWrap') {
        const slot = document.querySelector(targetSelector);
        if (!slot) return;
        const tpl = await loadComponentTemplate('pagination');
        slot.innerHTML = tpl || FALLBACK_TEMPLATES.pagination;
    }

    async function renderNewsletter(targetSelector = '#newsletterSlot') {
        const slot = document.querySelector(targetSelector);
        if (!slot) return;
        const tpl = await loadComponentTemplate('newsletter');
        if (!tpl) return;
        slot.innerHTML = tpl;

        const form = slot.querySelector('#newsletterForm');
        if (form && form.dataset.bound !== '1') {
            form.dataset.bound = '1';
            form.addEventListener('submit', function (e) {
                e.preventDefault();
                const input = slot.querySelector('#newsletterEmail');
                const store = global.AtwatchStore;
                if (!store) return;
                const res = store.subscribeNewsletter(input ? input.value : '');
                showToast(res.message, res.success ? 'success' : 'warning');
                if (res.success && input) input.value = '';
            });
        }
    }

    let productCardTemplate = FALLBACK_TEMPLATES['product-card'];
    const readyPromise = (async () => {
        const loaded = await loadComponentTemplate('product-card');
        if (loaded) productCardTemplate = loaded;
        // Preload toast & confirmation modal templates in parallel
        await Promise.all([
            loadComponentTemplate('toast'),
            loadComponentTemplate('modal-confirmation')
        ]);
    })();

    function renderProductCard(product, colClass = 'col-sm-6 col-lg-3') {
        const store = global.AtwatchStore;
        const hasDiscount = Boolean(product.originalPrice && product.originalPrice > product.price);
        const discountPct = product.discountPercent || (hasDiscount ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100) : 0);
        const outOfStock = Number(product.stock) <= 0;
        const brandName = product.brandName || 'Brand';
        const brandSlug = product.brandSlug || store.slugify(brandName);
        const categoryName = product.categoryName || 'Kategori';

        return applyTokens(productCardTemplate, {
            COL_CLASS: escapeHTML(colClass),
            PRODUCT_ID: escapeHTML(product.id),
            IMAGE: escapeHTML(product.image),
            NAME: escapeHTML(product.name),
            BRAND_SLUG: encodeURIComponent(brandSlug),
            BRAND_NAME: escapeHTML(brandName),
            CATEGORY_NAME: escapeHTML(categoryName),
            DESCRIPTION: escapeHTML(product.description),
            PRICE_FORMATTED: store.formatRupiah(product.price),
            ORIGINAL_PRICE_HTML: hasDiscount
                ? `<div class="text-muted text-decoration-line-through small">${store.formatRupiah(product.originalPrice)}</div>`
                : '<div class="small text-transparent" style="visibility:hidden;">-</div>',
            DISCOUNT_BADGE: hasDiscount ? `<span class="badge bg-danger position-absolute top-0 start-0 m-3 rounded-pill">-${discountPct}%</span>` : '',
            STOCK_BADGE: outOfStock ? `<span class="badge bg-dark position-absolute top-0 end-0 m-3 rounded-pill">Habis</span>` : '',
            DISABLED_ATTR: outOfStock ? 'disabled' : '',
            BUTTON_TEXT: outOfStock ? 'Habis' : 'Tambah Keranjang'
        });
    }

    function redirectToLogin(delay = 1200) {
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        const target = currentPage + window.location.search;
        setTimeout(() => {
            window.location.href = `login.html?redirect=${encodeURIComponent(target)}`;
        }, delay);
    }

    function bindAddToCartButtons(root = document) {
        if (!root || root.dataset.cartDelegated === '1') return;
        root.dataset.cartDelegated = '1';
        root.addEventListener('click', function (e) {
            const btn = e.target.closest('.js-add-to-cart');
            if (!btn || !root.contains(btn)) return;
            const productId = Number(btn.dataset.productId);
            const res = global.AtwatchStore.addToCart(productId, 1);
            showToast(res.message, res.success ? 'success' : (res.requiresAuth ? 'warning' : 'danger'));
            if (res.requiresAuth) {
                redirectToLogin();
            }
        });
    }

    function renderEmptyState({
        icon = 'bi-inbox',
        title = 'Data tidak ditemukan',
        description = 'Belum ada data yang tersedia saat ini.',
        ctaText = '',
        ctaHref = '#'
    }) {
        const cta = ctaText
            ? `<a href="${escapeHTML(ctaHref)}" class="btn btn-navy mt-3">${escapeHTML(ctaText)}</a>`
            : '';
        return `
            <div class="text-center py-5 px-3 bg-light rounded-4 border">
                <div class="about-icon mx-auto mb-3" style="width:60px;height:60px;font-size:1.6rem;">
                    <i class="bi ${escapeHTML(icon)}"></i>
                </div>
                <h5 class="fw-bold text-navy mb-2">${escapeHTML(title)}</h5>
                <p class="text-secondary small mb-0 mx-auto" style="max-width: 420px;">${escapeHTML(description)}</p>
                ${cta}
            </div>
        `;
    }

    function renderLoadingState(message = 'Memuat data...') {
        return `
            <div class="text-center py-5">
                <div class="spinner-border text-secondary mb-2" role="status">
                    <span class="visually-hidden">Loading...</span>
                </div>
                <p class="text-muted small mb-0">${escapeHTML(message)}</p>
            </div>
        `;
    }

    function renderStatusBadge(status) {
        const map = {
            Pending: 'bg-warning-subtle text-warning-emphasis border border-warning-subtle',
            Processing: 'bg-info-subtle text-info-emphasis border border-info-subtle',
            Shipped: 'bg-primary-subtle text-primary-emphasis border border-primary-subtle',
            Delivered: 'bg-success-subtle text-success-emphasis border border-success-subtle',
            Cancelled: 'bg-danger-subtle text-danger-emphasis border border-danger-subtle'
        };
        const cls = map[status] || 'bg-secondary-subtle text-secondary-emphasis';
        return `<span class="badge rounded-pill px-3 py-2 ${cls}">${escapeHTML(status)}</span>`;
    }

    function renderBrandLogoHTML(brand) {
        if (brand && brand.logo && String(brand.logo).trim() !== '') {
            return `
                <img src="${escapeHTML(brand.logo)}"
                     alt="Logo ${escapeHTML(brand.name)}"
                     class="brand-logo"
                     loading="lazy"
                     onerror="this.style.display='none';if(this.nextElementSibling)this.nextElementSibling.classList.remove('d-none');">
                <span class="brand-logo-fallback d-none">${escapeHTML(brand.name)}</span>
            `;
        }
        return `<span class="brand-logo-fallback">${escapeHTML(brand ? brand.name : '')}</span>`;
    }

    function renderBrandCard(brand, productCount = 0, colClass = 'col-6 col-md-4 col-lg-3') {
        return `
            <div class="${colClass}">
                <a href="products.html?brand=${encodeURIComponent(brand.slug)}" class="brand-card">
                    <div class="brand-logo-wrapper">
                        ${renderBrandLogoHTML(brand)}
                    </div>
                    <h3 class="brand-name">${escapeHTML(brand.name)}</h3>
                    <p class="brand-meta">${escapeHTML(brand.country)} &bull; ${Number(productCount) || 0} produk</p>
                </a>
            </div>
        `;
    }

    global.AtwatchUI = {
        ready: readyPromise,
        loadComponentTemplate,
        escapeHTML,
        showToast,
        showConfirmModal,
        renderAnnouncementBar,
        renderNavbar,
        renderFooter,
        renderBreadcrumb,
        renderSearchBar,
        renderPagination,
        renderNewsletter,
        renderBrandCard,
        renderProductCard,
        bindAddToCartButtons,
        redirectToLogin,
        renderEmptyState,
        renderLoadingState,
        renderStatusBadge
    };
})(window);
