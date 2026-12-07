/* ========================================
   ATWATCH - MULTI-BRAND PRODUCT CATALOG
======================================== */

(function () {
    'use strict';

    const PAGE_SIZE = 9;
    const SEARCH_DEBOUNCE_DELAY = 400;
    let visibleCount = PAGE_SIZE;
    let searchTimer = null;

    const els = {};

    function getSelectedBrandSlugs() {
        return Array.from(document.querySelectorAll('.js-brand-checkbox:checked')).map(cb => cb.value);
    }

    function populateFilterOptions() {
        const store = window.AtwatchStore;
        const ui = window.AtwatchUI;
        const categories = store.getCategories();
        const brands = store.getBrands();
        const allProducts = store.getProducts();

        categories.forEach(cat => {
            const opt = document.createElement('option');
            opt.value = cat.slug;
            opt.textContent = cat.name;
            els.category.appendChild(opt);
        });

        els.brandList.innerHTML = brands.map(b => {
            const count = allProducts.filter(p => Number(p.brandId) === b.id).length;
            return `
                <label class="form-check d-flex align-items-center justify-content-between small py-1 mb-0" style="cursor:pointer;">
                    <span>
                        <input class="form-check-input me-2 js-brand-checkbox" type="checkbox" value="${ui.escapeHTML(b.slug)}">
                        <span class="text-navy fw-medium">${ui.escapeHTML(b.name)}</span>
                    </span>
                    <span class="text-muted">(${count})</span>
                </label>
            `;
        }).join('');
    }

    function applyQueryParams() {
        const params = new URLSearchParams(window.location.search);
        const q = params.get('q');
        const brandParam = params.get('brand');
        const category = params.get('category');
        const collection = params.get('collection');
        const movement = params.get('movement');
        const price = params.get('price');
        const sort = params.get('sort');

        if (q) els.search.value = q;

        if (brandParam) {
            const slugs = brandParam.split(',').map(s => window.AtwatchStore.slugify(s)).filter(Boolean);
            document.querySelectorAll('.js-brand-checkbox').forEach(cb => {
                if (slugs.includes(cb.value)) cb.checked = true;
            });
        }

        if (category) {
            const slug = window.AtwatchStore.slugify(category);
            const match = Array.from(els.category.options).find(o => o.value === slug || o.textContent.toLowerCase() === category.toLowerCase());
            if (match) els.category.value = match.value;
        }

        if (collection) {
            const match = Array.from(els.collection.options).find(o => o.value.toLowerCase() === collection.toLowerCase());
            if (match) els.collection.value = match.value;
        }

        if (movement && Array.from(els.movement.options).some(o => o.value === movement)) {
            els.movement.value = movement;
        }

        if (price && Array.from(els.price.options).some(o => o.value === price)) {
            els.price.value = price;
        }

        if (sort && Array.from(els.sort.options).some(o => o.value === sort)) {
            els.sort.value = sort;
        }
    }

    function syncURLParams() {
        const params = new URLSearchParams();
        const q = els.search.value.trim();
        const selectedBrands = getSelectedBrandSlugs();

        if (q) params.set('q', q);
        if (selectedBrands.length > 0) params.set('brand', selectedBrands.join(','));
        if (els.category.value !== 'all') params.set('category', els.category.value);
        if (els.collection.value !== 'all') params.set('collection', els.collection.value);
        if (els.movement.value !== 'all') params.set('movement', els.movement.value);
        if (els.price.value !== 'all') params.set('price', els.price.value);
        if (els.sort.value !== 'featured') params.set('sort', els.sort.value);

        const qs = params.toString();
        const nextUrl = qs ? `products.html?${qs}` : 'products.html';
        window.history.replaceState(window.history.state || {}, '', nextUrl);
    }

    function renderBrandDetailBanner(selectedSlugs, allProducts) {
        const store = window.AtwatchStore;
        const ui = window.AtwatchUI;

        if (selectedSlugs.length === 1) {
            const brand = store.getBrandBySlug(selectedSlugs[0]);
            if (brand) {
                const brandCount = allProducts.filter(p => Number(p.brandId) === brand.id).length;
                els.brandBanner.classList.remove('d-none');
                const logoHTML = brand.logo
                    ? `<img src="${ui.escapeHTML(brand.logo)}" alt="Logo ${ui.escapeHTML(brand.name)}" class="brand-logo-img">`
                    : `<span class="brand-logo-fallback">${ui.escapeHTML(brand.name)}</span>`;

                els.brandBanner.innerHTML = `
                    <div class="d-flex flex-column flex-md-row align-items-md-center gap-4">
                        <div class="brand-logo-box mb-0 bg-white flex-shrink-0" style="width: 140px; height: 84px;">
                            ${logoHTML}
                        </div>
                        <div class="flex-grow-1">
                            <div class="d-flex flex-wrap align-items-center gap-2 mb-1">
                                <span class="badge-soft small">Brand Showcase</span>
                                <span class="badge bg-white text-navy border small"><i class="bi bi-geo-alt me-1"></i>${ui.escapeHTML(brand.country)}</span>
                                <span class="badge bg-white text-sage border small">${brandCount} produk tersedia</span>
                            </div>
                            <h2 class="h4 fw-bold text-navy mb-1">${ui.escapeHTML(brand.name)}</h2>
                            <p class="text-secondary small mb-0">${ui.escapeHTML(brand.description)}</p>
                        </div>
                    </div>
                `;
                els.heading.textContent = `Koleksi Jam Tangan ${brand.name}`;
                els.subheading.textContent = `Menampilkan seluruh produk ${brand.name} yang tersedia di Atwatch.`;
                els.breadcrumb.innerHTML = `
                    <li class="breadcrumb-item"><a href="index.html" class="text-decoration-none text-secondary">Beranda</a></li>
                    <li class="breadcrumb-item"><a href="products.html" class="text-decoration-none text-secondary">Katalog</a></li>
                    <li class="breadcrumb-item active text-navy fw-semibold" aria-current="page">${ui.escapeHTML(brand.name)}</li>
                `;
                document.title = `${brand.name} — Katalog Atwatch`;
                return;
            }
        }

        els.brandBanner.classList.add('d-none');
        els.brandBanner.innerHTML = '';
        els.heading.textContent = selectedSlugs.length > 1
            ? 'Katalog Multi-Brand Terpilih'
            : 'Katalog Jam Tangan Multi-Brand';
        els.subheading.textContent = 'Jelajahi koleksi dari berbagai merek jam tangan pilihan dalam satu platform.';
        els.breadcrumb.innerHTML = `
            <li class="breadcrumb-item"><a href="index.html" class="text-decoration-none text-secondary">Beranda</a></li>
            <li class="breadcrumb-item active text-navy fw-semibold" aria-current="page">Katalog Produk</li>
        `;
        document.title = 'Katalog Produk Multi-Brand — Atwatch';
    }

    function renderActiveFilterBar(selectedSlugs) {
        const store = window.AtwatchStore;
        const ui = window.AtwatchUI;
        const chips = [];

        selectedSlugs.forEach(slug => {
            const b = store.getBrandBySlug(slug);
            if (b) chips.push(`Brand: ${b.name}`);
        });
        if (els.category.value !== 'all') {
            const c = store.getCategoryBySlug(els.category.value);
            if (c) chips.push(`Kategori: ${c.name}`);
        }
        if (els.collection.value !== 'all') chips.push(`Koleksi: ${els.collection.value}`);
        if (els.movement.value !== 'all') chips.push(`Movement: ${els.movement.value}`);
        if (els.price.value !== 'all') chips.push(`Harga: ${els.price.options[els.price.selectedIndex].text}`);
        if (els.search.value.trim()) chips.push(`Cari: "${els.search.value.trim()}"`);

        if (chips.length === 0) {
            els.activeBar.classList.add('d-none');
            els.activeBar.classList.remove('d-flex');
            els.activeBar.innerHTML = '';
            return;
        }

        els.activeBar.classList.remove('d-none');
        els.activeBar.classList.add('d-flex');
        els.activeBar.innerHTML = `
            <span class="small text-muted fw-semibold me-1">Filter Aktif:</span>
            ${chips.map(ch => `<span class="badge bg-light text-navy border rounded-pill px-3 py-2">${ui.escapeHTML(ch)}</span>`).join('')}
            <button type="button" id="inlineClearFilterBtn" class="btn btn-link btn-sm text-danger text-decoration-none p-0 ms-auto">
                Hapus Semua Filter
            </button>
        `;

        document.getElementById('inlineClearFilterBtn').addEventListener('click', resetFilters);
    }

    function getFilteredProducts() {
        const all = window.AtwatchStore.getProducts();
        const q = els.search.value.trim().toLowerCase();
        const selectedBrands = getSelectedBrandSlugs();
        const cat = els.category.value;
        const col = els.collection.value;
        const mov = els.movement.value;
        const priceRange = els.price.value;
        const sort = els.sort.value;

        let filtered = all.filter(p => {
            if (q) {
                const hay = `${p.name} ${p.brandName} ${p.categoryName} ${p.description}`.toLowerCase();
                if (!hay.includes(q)) return false;
            }
            if (selectedBrands.length > 0 && !selectedBrands.includes(p.brandSlug)) return false;
            if (cat !== 'all' && p.categorySlug !== cat) return false;
            if (col !== 'all' && (!Array.isArray(p.collection) || !p.collection.includes(col))) return false;

            if (mov !== 'all') {
                const movStr = String(p.specs.movementType || '').toLowerCase();
                if (!movStr.includes(mov)) return false;
            }

            if (priceRange === 'under1m' && p.price >= 1000000) return false;
            if (priceRange === '1m-3m' && (p.price < 1000000 || p.price > 3000000)) return false;
            if (priceRange === 'above3m' && p.price <= 3000000) return false;

            return true;
        });

        if (sort === 'price-asc') {
            filtered.sort((a, b) => a.price - b.price);
        } else if (sort === 'price-desc') {
            filtered.sort((a, b) => b.price - a.price);
        } else if (sort === 'popular') {
            filtered.sort((a, b) => (b.sold || 0) - (a.sold || 0));
        } else if (sort === 'newest') {
            filtered.sort((a, b) => {
                const aNew = Array.isArray(a.collection) && a.collection.includes('New Arrivals') ? 1 : 0;
                const bNew = Array.isArray(b.collection) && b.collection.includes('New Arrivals') ? 1 : 0;
                return bNew - aNew || b.id - a.id;
            });
        } else {
            filtered.sort((a, b) => {
                const aFeat = Array.isArray(a.collection) && a.collection.includes('Featured Products') ? 1 : 0;
                const bFeat = Array.isArray(b.collection) && b.collection.includes('Featured Products') ? 1 : 0;
                return bFeat - aFeat || a.id - b.id;
            });
        }

        return { filtered, all };
    }

    function renderCatalog() {
        const selectedSlugs = getSelectedBrandSlugs();
        const { filtered, all } = getFilteredProducts();
        const total = filtered.length;
        const showing = filtered.slice(0, visibleCount);

        renderBrandDetailBanner(selectedSlugs, all);
        renderActiveFilterBar(selectedSlugs);
        syncURLParams();

        els.count.textContent = `Menampilkan ${showing.length} dari ${total} produk`;

        if (total === 0) {
            els.grid.innerHTML = '';
            els.empty.classList.remove('d-none');
            els.empty.innerHTML = window.AtwatchUI.renderEmptyState({
                icon: 'bi-search',
                title: 'Produk tidak ditemukan',
                description: 'Coba ubah kata kunci pencarian atau reset filter brand, kategori, koleksi, dan rentang harga.',
                ctaText: 'Reset Semua Filter',
                ctaHref: 'products.html'
            });
            els.loadMoreBtn.classList.add('d-none');
            return;
        }

        els.empty.classList.add('d-none');
        els.grid.innerHTML = showing.map(p => window.AtwatchUI.renderProductCard(p, 'col-sm-6 col-xl-4')).join('');
        window.AtwatchUI.bindAddToCartButtons(els.grid);

        if (showing.length < total) {
            els.loadMoreBtn.classList.remove('d-none');
        } else {
            els.loadMoreBtn.classList.add('d-none');
        }
    }

    function resetFilters() {
        window.clearTimeout(searchTimer);
        const navbarSearch = document.getElementById('navbarSearchInput');
        if (navbarSearch) {
            navbarSearch.dispatchEvent(new Event('atwatch:cancel-search'));
            navbarSearch.value = '';
        }
        els.search.value = '';
        document.querySelectorAll('.js-brand-checkbox').forEach(cb => { cb.checked = false; });
        els.category.value = 'all';
        els.collection.value = 'all';
        els.movement.value = 'all';
        els.price.value = 'all';
        els.sort.value = 'featured';
        visibleCount = PAGE_SIZE;
        renderCatalog();
    }

    async function initializeProductsPage() {
        visibleCount = PAGE_SIZE;
        const ui = window.AtwatchUI;
        ui.renderAnnouncementBar();
        ui.renderNavbar('products');
        ui.renderFooter();

        await Promise.all([
            ui.ready,
            ui.renderBreadcrumb([
                { label: 'Beranda', href: 'index.html' },
                { label: 'Katalog Produk' }
            ], '#catalogBreadcrumbSlot', 'catalogBreadcrumb'),
            ui.renderSearchBar('#catalogSearchSlot', {
                inputId: 'catalogSearch',
                placeholder: 'Nama jam atau brand...'
            }),
            ui.renderPagination('#catalogPaginationWrap')
        ]);

        els.search = document.getElementById('catalogSearch');
        els.brandList = document.getElementById('brandFilterList');
        els.category = document.getElementById('filterCategory');
        els.collection = document.getElementById('filterCollection');
        els.movement = document.getElementById('filterMovement');
        els.price = document.getElementById('filterPrice');
        els.sort = document.getElementById('sortProducts');
        els.resetBtn = document.getElementById('resetFilterBtn');
        els.grid = document.getElementById('catalogGrid');
        els.empty = document.getElementById('catalogEmptyState');
        els.count = document.getElementById('catalogResultCount');
        els.loadMoreBtn = document.getElementById('loadMoreBtn');
        els.brandBanner = document.getElementById('brandDetailBanner');
        els.heading = document.getElementById('catalogHeading');
        els.subheading = document.getElementById('catalogSubheading');
        els.breadcrumb = document.getElementById('catalogBreadcrumb');
        els.activeBar = document.getElementById('activeFilterBar');

        populateFilterOptions();
        applyQueryParams();
        const navbarSearch = document.getElementById('navbarSearchInput');
        if (navbarSearch) navbarSearch.value = els.search.value;
        renderCatalog();

        els.search.addEventListener('input', () => {
            const navbarInput = document.getElementById('navbarSearchInput');
            if (navbarInput) {
                navbarInput.dispatchEvent(new Event('atwatch:cancel-search'));
                navbarInput.value = els.search.value;
            }
            window.clearTimeout(searchTimer);
            searchTimer = window.setTimeout(() => {
                visibleCount = PAGE_SIZE;
                renderCatalog();
            }, SEARCH_DEBOUNCE_DELAY);
        });

        els.search.addEventListener('atwatch:search', event => {
            window.clearTimeout(searchTimer);
            els.search.value = event.detail;
            const navbarInput = document.getElementById('navbarSearchInput');
            if (navbarInput) navbarInput.value = event.detail;
            visibleCount = PAGE_SIZE;
            renderCatalog();
        });

        [els.category, els.collection, els.movement, els.price, els.sort].forEach(input => {
            input.addEventListener('change', () => { visibleCount = PAGE_SIZE; renderCatalog(); });
        });

        els.brandList.addEventListener('change', (e) => {
            if (e.target.classList.contains('js-brand-checkbox')) {
                visibleCount = PAGE_SIZE;
                renderCatalog();
            }
        });

        els.resetBtn.addEventListener('click', resetFilters);
        els.loadMoreBtn.addEventListener('click', () => {
            visibleCount += PAGE_SIZE;
            renderCatalog();
        });

    }

    function restoreProductsPage(state) {
        if (!state || !state.visibleProductCount) return;
        visibleCount = Math.max(PAGE_SIZE, state.visibleProductCount);
        renderCatalog();
    }

    if (window.AtwatchRouter) {
        window.AtwatchRouter.registerPage('catalog', initializeProductsPage, restoreProductsPage);
    } else {
        document.addEventListener('DOMContentLoaded', initializeProductsPage);
    }
})();
