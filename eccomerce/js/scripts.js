/* ========================================
   ATWATCH - MAIN STOREFRONT SCRIPT
======================================== */

function getCart() {
    return window.AtwatchStore ? window.AtwatchStore.getCart() : [];
}

function updateCartBadge() {
    if (window.AtwatchStore) {
        window.AtwatchStore.updateCartBadge();
    }
}

function addToCart(name) {
    if (!window.AtwatchStore) return;
    const product = window.AtwatchStore.getProductByName(name);
    if (product) {
        const res = window.AtwatchStore.addToCart(product.id, 1);
        window.AtwatchUI.showToast(res.message, res.success ? 'success' : (res.requiresAuth ? 'warning' : 'danger'));
        if (res.requiresAuth && window.AtwatchUI.redirectToLogin) {
            window.AtwatchUI.redirectToLogin();
        }
    } else {
        window.AtwatchUI.showToast(`${name} tidak ditemukan di katalog.`, 'danger');
    }
}

async function copyVoucher() {
    const voucherCode = 'ATWATCH20';
    try {
        await navigator.clipboard.writeText(voucherCode);
        if (window.AtwatchUI) {
            window.AtwatchUI.showToast(`Kode voucher ${voucherCode} berhasil disalin!`, 'success');
        }
    } catch (error) {
        if (window.AtwatchUI) {
            window.AtwatchUI.showToast(`Salin kode voucher: ${voucherCode}`, 'info');
        }
    }
}

function renderHomepageSections() {
    if (!window.AtwatchStore || !window.AtwatchUI) return;
    const store = window.AtwatchStore;
    const ui = window.AtwatchUI;
    const products = store.getProducts();
    const categories = store.getCategories();
    const brands = store.getBrands();

    // 1. Shop by Brand (tampilkan semua brand yang tersedia)
    const shopByBrandEl = document.getElementById('shopByBrandGrid');
    if (shopByBrandEl) {
        shopByBrandEl.innerHTML = brands.map(b => {
            const count = products.filter(p => Number(p.brandId) === b.id).length;
            return ui.renderBrandCard(b, count);
        }).join('');
    }

    // 2. Featured Collections (Categories)
    const collectionsEl = document.getElementById('featuredCollectionsGrid');
    if (collectionsEl) {
        collectionsEl.innerHTML = categories.slice(0, 4).map(cat => `
            <div class="col-6 col-lg-3">
                <a href="products.html?category=${encodeURIComponent(cat.slug)}" class="text-decoration-none">
                    <div class="card watch-card h-100 p-4 text-center bg-white">
                        <div class="about-icon mx-auto mb-3">
                            <i class="bi ${ui.escapeHTML(cat.icon || 'bi-watch')}"></i>
                        </div>
                        <h6 class="fw-bold text-navy mb-1">${ui.escapeHTML(cat.name)}</h6>
                        <p class="text-secondary small mb-0">${ui.escapeHTML(cat.description)}</p>
                    </div>
                </a>
            </div>
        `).join('');
    }

    // 3. Featured Products
    const featuredEl = document.getElementById('featuredProductsGrid');
    if (featuredEl) {
        const featured = products.filter(p => Array.isArray(p.collection) && p.collection.includes('Featured Products')).slice(0, 4);
        const list = featured.length > 0 ? featured : products.slice(0, 4);
        featuredEl.innerHTML = list.map(p => ui.renderProductCard(p)).join('');
        ui.bindAddToCartButtons(featuredEl);
    }

    // 4. New Arrivals
    const newArrivalsEl = document.getElementById('newArrivalsGrid');
    if (newArrivalsEl) {
        const newItems = products.filter(p => Array.isArray(p.collection) && p.collection.includes('New Arrivals')).slice(0, 4);
        newArrivalsEl.innerHTML = newItems.map(p => ui.renderProductCard(p)).join('');
        ui.bindAddToCartButtons(newArrivalsEl);
    }

    // 5. Best Sellers
    const bestSellersEl = document.getElementById('bestSellersGrid');
    if (bestSellersEl) {
        const bestItems = [...products]
            .sort((a, b) => (b.sold || 0) - (a.sold || 0))
            .slice(0, 4);
        bestSellersEl.innerHTML = bestItems.map(p => ui.renderProductCard(p)).join('');
        ui.bindAddToCartButtons(bestSellersEl);
    }

    // 6. All Brands Showcase
    const brandShowcaseEl = document.getElementById('brandShowcaseGrid');
    if (brandShowcaseEl) {
        brandShowcaseEl.innerHTML = brands.map(b => `
            <div class="col-6 col-md-4 col-lg-3">
                <a href="products.html?brand=${encodeURIComponent(b.slug)}"
                   class="d-block p-3 bg-white border rounded-4 text-center text-decoration-none watch-card h-100">
                    <div class="fw-bold text-navy text-uppercase small" style="letter-spacing: 0.5px;">${ui.escapeHTML(b.name)}</div>
                    <small class="text-muted">${ui.escapeHTML(b.country)}</small>
                </a>
            </div>
        `).join('');
    }

    // 7. Product Recommendations (Sale / Curated)
    const recommendationsEl = document.getElementById('recommendationsGrid');
    if (recommendationsEl) {
        const recItems = products.filter(p => Array.isArray(p.collection) && p.collection.includes('Sale')).slice(0, 4);
        const list = recItems.length >= 4 ? recItems : products.slice(4, 8);
        recommendationsEl.innerHTML = list.map(p => ui.renderProductCard(p)).join('');
        ui.bindAddToCartButtons(recommendationsEl);
    }

    // 8. Newsletter Subscription (fallback if newsletterForm is inline)
    const newsletterForm = document.getElementById('newsletterForm');
    if (newsletterForm && newsletterForm.dataset.bound !== '1') {
        newsletterForm.dataset.bound = '1';
        newsletterForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const input = document.getElementById('newsletterEmail');
            const res = store.subscribeNewsletter(input ? input.value : '');
            ui.showToast(res.message, res.success ? 'success' : 'warning');
            if (res.success && input) input.value = '';
        });
    }
}

async function initializeHomePage() {
    const ui = window.AtwatchUI;
    await Promise.all([
        ui.ready,
        ui.renderNavbar('home'),
        ui.renderNewsletter('#newsletterSlot'),
        ui.renderFooter()
    ]);
    ui.renderAnnouncementBar();
    updateCartBadge();
    renderHomepageSections();
}

if (window.AtwatchRouter) {
    window.AtwatchRouter.registerPage('home', initializeHomePage);
}
