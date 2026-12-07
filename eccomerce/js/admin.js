/* ========================================
   ATWATCH - ADMIN DASHBOARD SCRIPT
   Multi-brand relational LocalStorage admin
======================================== */

(function (global) {
    'use strict';

    function resolveAsset(src) {
        const s = String(src || '');
        if (!s || s.startsWith('http') || s.startsWith('data:') || s.startsWith('../') || s.startsWith('/')) {
            return s;
        }
        return '../' + s;
    }

    function renderAdminSidebar(activeId) {
        const ui = global.AtwatchUI;
        const user = global.Auth ? global.Auth.getCurrentUser() : null;

        const navItems = [
            { id: 'dashboard', label: 'Dashboard', icon: 'bi-speedometer2', href: 'index.html' },
            { id: 'brands', label: 'Brand', icon: 'bi-award', href: 'brands.html' },
            { id: 'products', label: 'Produk', icon: 'bi-watch', href: 'products.html' },
            { id: 'categories', label: 'Kategori', icon: 'bi-tags', href: 'categories.html' },
            { id: 'orders', label: 'Pesanan', icon: 'bi-receipt', href: 'orders.html' },
            { id: 'users', label: 'Pelanggan', icon: 'bi-people', href: 'users.html' }
        ];

        const sidebarSlot = document.getElementById('adminSidebarSlot');
        if (!sidebarSlot) return;
        if (sidebarSlot.dataset.rendered === '1') {
            sidebarSlot.querySelectorAll('[data-admin-nav-id]').forEach(link => {
                link.classList.toggle('active', link.dataset.adminNavId === activeId);
            });
            return;
        }

        sidebarSlot.innerHTML = `
            <aside class="admin-sidebar p-3 p-lg-4 d-flex flex-column justify-content-between h-100">
                <div>
                    <a href="../index.html" class="d-flex align-items-center gap-2 text-white text-decoration-none fw-bold fs-4 mb-2">
                        <i class="bi bi-watch text-sage"></i>
                        <span>Atwatch <small class="fs-6 fw-normal opacity-75">Admin</small></span>
                    </a>
                    <div class="small text-white-50 mb-4">${user ? ui.escapeHTML(user.fullname) : 'Mode Simulasi Admin'}</div>

                    <ul class="nav flex-column gap-1">
                        ${navItems.map(item => `
                            <li class="nav-item">
                                <a class="nav-link d-flex align-items-center gap-2 ${activeId === item.id ? 'active' : ''}" href="${item.href}" data-admin-nav-id="${item.id}">
                                    <i class="bi ${item.icon}"></i>
                                    <span>${item.label}</span>
                                </a>
                            </li>
                        `).join('')}
                    </ul>
                </div>

                <div class="pt-4 mt-4 border-top border-light border-opacity-10">
                    <a href="../index.html" class="btn btn-outline-light btn-sm w-100 rounded-pill mb-2">
                        <i class="bi bi-shop me-1"></i>Lihat Storefront
                    </a>
                    <button type="button" id="adminResetDemoBtn" class="btn btn-outline-warning btn-sm w-100 rounded-pill mb-2">
                        <i class="bi bi-arrow-counterclockwise me-1"></i>Reset Data Demo
                    </button>
                    ${user ? '<button type="button" id="adminLogoutBtn" class="btn btn-light btn-sm w-100 rounded-pill text-danger">Keluar</button>' : ''}
                </div>
            </aside>
        `;
        sidebarSlot.dataset.rendered = '1';

        const logoutBtn = document.getElementById('adminLogoutBtn');
        if (logoutBtn && global.Auth) {
            logoutBtn.addEventListener('click', () => global.Auth.logout('../login.html'));
        }

        const resetBtn = document.getElementById('adminResetDemoBtn');
        if (resetBtn && global.AtwatchStore) {
            resetBtn.addEventListener('click', () => {
                ui.showConfirmModal({
                    title: 'Reset Data Demo?',
                    message: 'Semua perubahan produk, brand, kategori, keranjang, pesanan, dan akun baru akan dikembalikan ke data simulasi awal.',
                    confirmText: 'Ya, Reset Data',
                    confirmClass: 'btn-warning',
                    onConfirm: () => {
                        const res = global.AtwatchStore.resetDemoData();
                        ui.showToast(res.message, 'success');
                        setTimeout(() => window.location.reload(), 600);
                    }
                });
            });
        }
    }

    /* ----------------------------------------
       1. DASHBOARD
    ---------------------------------------- */

    function initDashboard() {
        renderAdminSidebar('dashboard');
        const store = global.AtwatchStore;
        const ui = global.AtwatchUI;

        const products = store.getProducts();
        const orders = store.getOrders();
        const customers = store.getUsers().filter(u => u.role !== 'admin');
        const revenue = orders.filter(o => o.status !== 'Cancelled').reduce((sum, o) => sum + (Number(o.grandTotal) || 0), 0);

        document.getElementById('kpiTotalProducts').textContent = products.length;
        document.getElementById('kpiTotalOrders').textContent = orders.length;
        document.getElementById('kpiTotalCustomers').textContent = customers.length;
        document.getElementById('kpiTotalRevenue').textContent = store.formatRupiah(revenue);

        const recentBody = document.getElementById('recentOrdersBody');
        const recentOrders = orders.slice(0, 5);
        recentBody.innerHTML = recentOrders.length === 0
            ? '<tr><td colspan="5" class="text-center text-muted py-4">Belum ada pesanan.</td></tr>'
            : recentOrders.map(o => `
                <tr>
                    <td class="fw-semibold text-navy">${ui.escapeHTML(o.orderNumber)}</td>
                    <td>${ui.escapeHTML(o.customer.fullname)}</td>
                    <td class="fw-semibold text-sage">${store.formatRupiah(o.grandTotal)}</td>
                    <td>${ui.renderStatusBadge(o.status)}</td>
                    <td>${store.formatDate(o.createdAt)}</td>
                </tr>
            `).join('');

        const bestList = document.getElementById('bestSellingList');
        const topProducts = [...products].sort((a, b) => (b.sold || 0) - (a.sold || 0)).slice(0, 5);
        bestList.innerHTML = topProducts.map(p => `
            <div class="d-flex align-items-center justify-content-between gap-3 py-2 border-bottom">
                <div class="d-flex align-items-center gap-3 min-width-0">
                    <img src="${ui.escapeHTML(resolveAsset(p.image))}" alt="${ui.escapeHTML(p.name)}" class="rounded-3 object-fit-cover bg-light flex-shrink-0" style="width: 44px; height: 44px;">
                    <div class="min-width-0">
                        <div class="fw-semibold text-navy small text-truncate">${ui.escapeHTML(p.name)}</div>
                        <div class="text-muted" style="font-size: 0.75rem;">${ui.escapeHTML(p.brandName)} • Stok: ${p.stock}</div>
                    </div>
                </div>
                <span class="badge bg-light text-navy border rounded-pill">${p.sold || 0} terjual</span>
            </div>
        `).join('');
    }

    /* ----------------------------------------
       2. BRAND MANAGEMENT (admin/brands.html)
    ---------------------------------------- */

    function initBrands() {
        renderAdminSidebar('brands');
        const store = global.AtwatchStore;
        const ui = global.AtwatchUI;

        const tbody = document.getElementById('adminBrandsBody');
        const searchInput = document.getElementById('adminBrandSearch');
        const form = document.getElementById('adminBrandForm');
        const modal = bootstrap.Modal.getOrCreateInstance(document.getElementById('brandModal'));

        function renderTable() {
            const q = searchInput.value.trim().toLowerCase();
            const products = store.getRawProducts();
            let brands = store.getBrands();

            if (q) {
                brands = brands.filter(b =>
                    b.name.toLowerCase().includes(q) ||
                    b.country.toLowerCase().includes(q) ||
                    b.description.toLowerCase().includes(q)
                );
            }

            if (brands.length === 0) {
                tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">Tidak ada brand yang cocok.</td></tr>';
                return;
            }

            tbody.innerHTML = brands.map(b => {
                const count = products.filter(p => Number(p.brandId) === b.id).length;
                const logoPreview = b.logo
                    ? `<img src="${ui.escapeHTML(resolveAsset(b.logo))}" alt="${ui.escapeHTML(b.name)}" style="max-width: 56px; max-height: 36px; object-fit: contain;" onerror="this.style.display='none';">`
                    : `<span class="fw-bold text-navy" style="font-size: 0.65rem;">${ui.escapeHTML(b.name.slice(0, 6).toUpperCase())}</span>`;
                return `
                    <tr>
                        <td>
                            <div class="d-flex align-items-center gap-3">
                                <div class="border rounded-3 bg-light d-flex align-items-center justify-content-center flex-shrink-0" style="width: 64px; height: 44px; padding: 4px;">
                                    ${logoPreview}
                                </div>
                                <div>
                                    <div class="fw-bold text-navy">${ui.escapeHTML(b.name)}</div>
                                    <small class="text-muted">/${ui.escapeHTML(b.slug)}</small>
                                </div>
                            </div>
                        </td>
                        <td>${ui.escapeHTML(b.country)}</td>
                        <td class="text-secondary small" style="max-width: 280px;">
                            <div class="line-clamp-2">${ui.escapeHTML(b.description)}</div>
                        </td>
                        <td><span class="badge bg-light text-navy border rounded-pill px-3">${count} produk</span></td>
                        <td>
                            <div class="form-check form-switch mb-0">
                                <input class="form-check-input js-toggle-featured" type="checkbox" data-id="${b.id}" ${b.featured ? 'checked' : ''} aria-label="Toggle featured">
                            </div>
                        </td>
                        <td class="text-end">
                            <button type="button" class="btn btn-sm btn-outline-navy me-1 js-edit-brand" data-id="${b.id}" title="Edit"><i class="bi bi-pencil"></i></button>
                            <button type="button" class="btn btn-sm btn-outline-danger js-del-brand" data-id="${b.id}" data-name="${ui.escapeHTML(b.name)}" title="Hapus"><i class="bi bi-trash"></i></button>
                        </td>
                    </tr>
                `;
            }).join('');

            tbody.querySelectorAll('.js-toggle-featured').forEach(sw => {
                sw.addEventListener('change', function () {
                    const id = Number(this.dataset.id);
                    const all = store.getBrands().map(b => b.id === id ? { ...b, featured: this.checked } : b);
                    store.saveBrands(all);
                    ui.showToast('Status featured brand diperbarui.', 'success');
                });
            });

            tbody.querySelectorAll('.js-edit-brand').forEach(btn => {
                btn.addEventListener('click', () => {
                    const b = store.getBrandById(Number(btn.dataset.id));
                    if (!b) return;
                    form.classList.remove('was-validated');
                    document.getElementById('brandModalTitle').textContent = `Edit Brand: ${b.name}`;
                    document.getElementById('brandId').value = b.id;
                    document.getElementById('brandName').value = b.name;
                    document.getElementById('brandCountry').value = b.country;
                    document.getElementById('brandLogo').value = b.logo;
                    document.getElementById('brandDesc').value = b.description;
                    document.getElementById('brandFeatured').checked = Boolean(b.featured);
                    modal.show();
                });
            });

            tbody.querySelectorAll('.js-del-brand').forEach(btn => {
                btn.addEventListener('click', () => {
                    const id = Number(btn.dataset.id);
                    const name = btn.dataset.name;
                    const check = store.deleteBrandSafely(id);
                    if (!check.success) {
                        ui.showToast(check.message, 'warning');
                        return;
                    }
                    ui.showToast(`Brand ${name} berhasil dihapus.`, 'info');
                    renderTable();
                });
            });
        }

        document.getElementById('addBrandBtn').addEventListener('click', () => {
            form.reset();
            form.classList.remove('was-validated');
            document.getElementById('brandId').value = '';
            document.getElementById('brandFeatured').checked = true;
            document.getElementById('brandModalTitle').textContent = 'Tambah Brand Baru';
            modal.show();
        });

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            form.classList.add('was-validated');
            if (!form.checkValidity()) return;

            const idVal = document.getElementById('brandId').value;
            const name = document.getElementById('brandName').value.trim();
            const slug = store.slugify(name);
            const country = document.getElementById('brandCountry').value.trim();
            const logo = document.getElementById('brandLogo').value.trim();
            const description = document.getElementById('brandDesc').value.trim();
            const featured = document.getElementById('brandFeatured').checked;

            const brands = store.getBrands();
            if (idVal) {
                const idx = brands.findIndex(b => b.id === Number(idVal));
                if (idx !== -1) {
                    brands[idx] = { ...brands[idx], name, slug, country, logo, description, featured };
                    store.saveBrands(brands);
                    ui.showToast('Brand berhasil diperbarui.', 'success');
                }
            } else {
                brands.push({
                    id: Date.now(),
                    name,
                    slug,
                    country,
                    logo,
                    description,
                    featured
                });
                store.saveBrands(brands);
                ui.showToast('Brand baru berhasil ditambahkan.', 'success');
            }

            modal.hide();
            renderTable();
        });

        searchInput.addEventListener('input', renderTable);
        renderTable();
    }

    /* ----------------------------------------
       3. PRODUCT MANAGEMENT (RELATIONAL)
    ---------------------------------------- */

    function initProducts() {
        renderAdminSidebar('products');
        const store = global.AtwatchStore;
        const ui = global.AtwatchUI;

        const tbody = document.getElementById('adminProductsBody');
        const form = document.getElementById('adminProductForm');
        const modal = bootstrap.Modal.getOrCreateInstance(document.getElementById('productModal'));

        function populateSelects() {
            document.getElementById('prodCategory').innerHTML = store.getCategories()
                .map(c => `<option value="${c.id}">${ui.escapeHTML(c.name)}</option>`).join('');
            document.getElementById('prodBrand').innerHTML = store.getBrands()
                .map(b => `<option value="${b.id}">${ui.escapeHTML(b.name)}</option>`).join('');
        }

        function renderTable() {
            const products = store.getProducts();
            if (products.length === 0) {
                tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">Belum ada produk.</td></tr>';
                return;
            }

            tbody.innerHTML = products.map(p => `
                <tr>
                    <td>
                        <div class="d-flex align-items-center gap-3">
                            <img src="${ui.escapeHTML(resolveAsset(p.image))}" alt="${ui.escapeHTML(p.name)}" class="rounded-3 object-fit-cover bg-light" style="width: 48px; height: 48px;">
                            <div>
                                <div class="fw-semibold text-navy">${ui.escapeHTML(p.name)}</div>
                                <small class="text-sage fw-semibold">${ui.escapeHTML(p.brandName)}</small>
                            </div>
                        </div>
                    </td>
                    <td><span class="badge bg-light text-dark border">${ui.escapeHTML(p.categoryName)}</span></td>
                    <td class="fw-semibold text-sage">${store.formatRupiah(p.price)}</td>
                    <td>
                        <span class="badge ${p.stock <= 5 ? 'bg-warning-subtle text-warning-emphasis' : 'bg-success-subtle text-success-emphasis'} rounded-pill px-3">
                            ${p.stock} unit
                        </span>
                    </td>
                    <td>${p.sold || 0}</td>
                    <td class="text-end">
                        <button type="button" class="btn btn-sm btn-outline-navy me-1 js-edit-prod" data-id="${p.id}" title="Edit"><i class="bi bi-pencil"></i></button>
                        <button type="button" class="btn btn-sm btn-outline-danger js-del-prod" data-id="${p.id}" data-name="${ui.escapeHTML(p.name)}" title="Hapus"><i class="bi bi-trash"></i></button>
                    </td>
                </tr>
            `).join('');

            tbody.querySelectorAll('.js-edit-prod').forEach(btn => {
                btn.addEventListener('click', () => {
                    populateSelects();
                    const prod = store.getProductById(Number(btn.dataset.id));
                    if (!prod) return;
                    form.classList.remove('was-validated');
                    document.getElementById('productModalTitle').textContent = `Edit Produk: ${prod.name}`;
                    document.getElementById('prodId').value = prod.id;
                    document.getElementById('prodName').value = prod.name;
                    document.getElementById('prodCategory').value = prod.categoryId;
                    document.getElementById('prodBrand').value = prod.brandId;
                    document.getElementById('prodPrice').value = prod.price;
                    document.getElementById('prodOriginalPrice').value = prod.originalPrice || '';
                    document.getElementById('prodStock').value = prod.stock;
                    document.getElementById('prodMovement').value = (prod.specs && prod.specs.movementType) || 'Quartz Analog';
                    document.getElementById('prodCollection').value = (Array.isArray(prod.collection) && prod.collection[0]) || '';
                    document.getElementById('prodImage').value = prod.image;
                    document.getElementById('prodDesc').value = prod.description;
                    modal.show();
                });
            });

            tbody.querySelectorAll('.js-del-prod').forEach(btn => {
                btn.addEventListener('click', () => {
                    const id = Number(btn.dataset.id);
                    const name = btn.dataset.name;
                    ui.showConfirmModal({
                        title: 'Hapus Produk',
                        message: `Hapus "${name}" dari katalog Atwatch?`,
                        confirmText: 'Hapus',
                        confirmClass: 'btn-danger',
                        onConfirm: () => {
                            store.saveProducts(store.getRawProducts().filter(p => p.id !== id));
                            ui.showToast(`Produk ${name} berhasil dihapus.`, 'info');
                            renderTable();
                        }
                    });
                });
            });
        }

        document.getElementById('addProductBtn').addEventListener('click', () => {
            populateSelects();
            form.reset();
            form.classList.remove('was-validated');
            document.getElementById('prodId').value = '';
            document.getElementById('prodMovement').value = 'Quartz Analog';
            document.getElementById('productModalTitle').textContent = 'Tambah Produk Baru';
            modal.show();
        });

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            form.classList.add('was-validated');
            if (!form.checkValidity()) return;

            const idVal = document.getElementById('prodId').value;
            const name = document.getElementById('prodName').value.trim();
            const categoryId = Number(document.getElementById('prodCategory').value);
            const brandId = Number(document.getElementById('prodBrand').value);
            const price = Number(document.getElementById('prodPrice').value);
            const origRaw = document.getElementById('prodOriginalPrice').value;
            const originalPrice = origRaw ? Number(origRaw) : null;
            const stock = Number(document.getElementById('prodStock').value);
            const movementType = document.getElementById('prodMovement').value.trim();
            const colVal = document.getElementById('prodCollection').value;
            const collection = colVal ? [colVal] : [];
            if (originalPrice && originalPrice > price && !collection.includes('Sale')) {
                collection.push('Sale');
            }
            const image = document.getElementById('prodImage').value.trim();
            const description = document.getElementById('prodDesc').value.trim();

            const products = store.getRawProducts();
            if (idVal) {
                const idx = products.findIndex(p => p.id === Number(idVal));
                if (idx !== -1) {
                    const prevSpecs = products[idx].specifications || {};
                    products[idx] = {
                        ...products[idx],
                        brandId,
                        categoryId,
                        name,
                        slug: store.slugify(name),
                        price,
                        originalPrice,
                        stock,
                        collection,
                        image,
                        gallery: [image],
                        description,
                        specifications: { ...prevSpecs, movementType }
                    };
                    store.saveProducts(products);
                    ui.showToast('Produk berhasil diperbarui.', 'success');
                }
            } else {
                products.unshift({
                    id: Date.now(),
                    brandId,
                    categoryId,
                    name,
                    slug: store.slugify(name),
                    price,
                    originalPrice,
                    stock,
                    sold: 0,
                    rating: 4.8,
                    collection: collection.length > 0 ? collection : ['New Arrivals'],
                    image,
                    gallery: [image],
                    description,
                    specifications: {
                        movementType,
                        caseDiameter: '40 mm',
                        caseMaterial: 'Stainless Steel 316L',
                        glass: 'Mineral / Sapphire Crystal',
                        strap: 'Interchangeable Strap',
                        waterResistance: '5 ATM',
                        thickness: '9.0 mm'
                    }
                });
                store.saveProducts(products);
                ui.showToast('Produk baru berhasil ditambahkan.', 'success');
            }

            modal.hide();
            renderTable();
        });

        renderTable();
    }

    /* ----------------------------------------
       4. CATEGORY MANAGEMENT (RELATIONAL)
    ---------------------------------------- */

    function initCategories() {
        renderAdminSidebar('categories');
        const store = global.AtwatchStore;
        const ui = global.AtwatchUI;

        const tbody = document.getElementById('adminCategoriesBody');
        const form = document.getElementById('adminCategoryForm');
        const modal = bootstrap.Modal.getOrCreateInstance(document.getElementById('categoryModal'));

        function renderTable() {
            const categories = store.getCategories();
            const products = store.getRawProducts();

            tbody.innerHTML = categories.length === 0
                ? '<tr><td colspan="4" class="text-center text-muted py-4">Belum ada kategori.</td></tr>'
                : categories.map(cat => {
                    const count = products.filter(p => Number(p.categoryId) === cat.id).length;
                    return `
                        <tr>
                            <td class="fw-semibold text-navy">
                                <i class="bi ${ui.escapeHTML(cat.icon || 'bi-watch')} me-2 text-sage"></i>${ui.escapeHTML(cat.name)}
                            </td>
                            <td class="text-secondary small">${ui.escapeHTML(cat.description)}</td>
                            <td><span class="badge bg-light text-navy border rounded-pill px-3">${count} produk</span></td>
                            <td class="text-end">
                                <button type="button" class="btn btn-sm btn-outline-navy me-1 js-edit-cat" data-id="${cat.id}" title="Edit"><i class="bi bi-pencil"></i></button>
                                <button type="button" class="btn btn-sm btn-outline-danger js-del-cat" data-id="${cat.id}" data-name="${ui.escapeHTML(cat.name)}" title="Hapus"><i class="bi bi-trash"></i></button>
                            </td>
                        </tr>
                    `;
                }).join('');

            tbody.querySelectorAll('.js-edit-cat').forEach(btn => {
                btn.addEventListener('click', () => {
                    const cat = store.getCategoryById(Number(btn.dataset.id));
                    if (!cat) return;
                    form.classList.remove('was-validated');
                    document.getElementById('catId').value = cat.id;
                    document.getElementById('catName').value = cat.name;
                    document.getElementById('catDesc').value = cat.description;
                    document.getElementById('catIcon').value = cat.icon || 'bi-watch';
                    document.getElementById('categoryModalTitle').textContent = `Edit Kategori: ${cat.name}`;
                    modal.show();
                });
            });

            tbody.querySelectorAll('.js-del-cat').forEach(btn => {
                btn.addEventListener('click', () => {
                    const id = Number(btn.dataset.id);
                    const name = btn.dataset.name;
                    const linked = store.getRawProducts().filter(p => Number(p.categoryId) === id).length;
                    if (linked > 0) {
                        ui.showToast(`Kategori "${name}" masih digunakan oleh ${linked} produk.`, 'warning');
                        return;
                    }
                    ui.showConfirmModal({
                        title: 'Hapus Kategori',
                        message: `Yakin ingin menghapus kategori "${name}"?`,
                        confirmText: 'Hapus',
                        confirmClass: 'btn-danger',
                        onConfirm: () => {
                            store.saveCategories(store.getCategories().filter(c => c.id !== id));
                            ui.showToast(`Kategori ${name} dihapus.`, 'info');
                            renderTable();
                        }
                    });
                });
            });
        }

        document.getElementById('addCategoryBtn').addEventListener('click', () => {
            form.reset();
            form.classList.remove('was-validated');
            document.getElementById('catId').value = '';
            document.getElementById('catIcon').value = 'bi-watch';
            document.getElementById('categoryModalTitle').textContent = 'Tambah Kategori Baru';
            modal.show();
        });

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            form.classList.add('was-validated');
            if (!form.checkValidity()) return;

            const idVal = document.getElementById('catId').value;
            const name = document.getElementById('catName').value.trim();
            const description = document.getElementById('catDesc').value.trim();
            const icon = document.getElementById('catIcon').value.trim() || 'bi-watch';
            const categories = store.getCategories();

            if (idVal) {
                const idx = categories.findIndex(c => c.id === Number(idVal));
                if (idx !== -1) {
                    categories[idx] = { ...categories[idx], name, slug: store.slugify(name), description, icon };
                    store.saveCategories(categories);
                    ui.showToast('Kategori berhasil diperbarui.', 'success');
                }
            } else {
                categories.push({
                    id: Date.now(),
                    name,
                    slug: store.slugify(name),
                    description,
                    icon
                });
                store.saveCategories(categories);
                ui.showToast('Kategori baru berhasil ditambahkan.', 'success');
            }

            modal.hide();
            renderTable();
        });

        renderTable();
    }

    /* ----------------------------------------
       5. ORDER MANAGEMENT
    ---------------------------------------- */

    function initOrders() {
        renderAdminSidebar('orders');
        const store = global.AtwatchStore;
        const ui = global.AtwatchUI;

        const tbody = document.getElementById('adminOrdersBody');
        const detailModal = bootstrap.Modal.getOrCreateInstance(document.getElementById('adminOrderModal'));
        const statuses = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

        function renderTable() {
            const orders = store.getOrders();
            tbody.innerHTML = orders.length === 0
                ? '<tr><td colspan="6" class="text-center text-muted py-4">Belum ada pesanan.</td></tr>'
                : orders.map(o => `
                    <tr>
                        <td class="fw-semibold text-navy">${ui.escapeHTML(o.orderNumber)}</td>
                        <td>
                            <div class="fw-medium">${ui.escapeHTML(o.customer.fullname)}</div>
                            <small class="text-muted">${ui.escapeHTML(o.customer.email)}</small>
                        </td>
                        <td class="fw-semibold text-sage">${store.formatRupiah(o.grandTotal)}</td>
                        <td>
                            <select class="form-select form-select-sm js-status-select" data-id="${o.id}" style="width: 140px;">
                                ${statuses.map(s => `<option value="${s}" ${o.status === s ? 'selected' : ''}>${s}</option>`).join('')}
                            </select>
                        </td>
                        <td class="small">${store.formatDate(o.createdAt)}</td>
                        <td class="text-end">
                            <button type="button" class="btn btn-sm btn-outline-navy me-1 js-view-order" data-id="${o.id}" title="Detail"><i class="bi bi-eye"></i></button>
                            ${o.status !== 'Cancelled' ? `<button type="button" class="btn btn-sm btn-outline-danger js-cancel-order" data-id="${o.id}" data-num="${ui.escapeHTML(o.orderNumber)}" title="Batalkan"><i class="bi bi-x-circle"></i></button>` : ''}
                        </td>
                    </tr>
                `).join('');

            tbody.querySelectorAll('.js-status-select').forEach(sel => {
                sel.addEventListener('change', function () {
                    store.updateOrderStatus(Number(this.dataset.id), this.value);
                    ui.showToast(`Status pesanan diperbarui menjadi ${this.value}.`, 'success');
                    renderTable();
                });
            });

            tbody.querySelectorAll('.js-cancel-order').forEach(btn => {
                btn.addEventListener('click', () => {
                    const id = Number(btn.dataset.id);
                    const num = btn.dataset.num;
                    ui.showConfirmModal({
                        title: 'Batalkan Pesanan',
                        message: `Batalkan pesanan ${num}?`,
                        confirmText: 'Ya, Batalkan',
                        confirmClass: 'btn-danger',
                        onConfirm: () => {
                            store.updateOrderStatus(id, 'Cancelled');
                            ui.showToast(`Pesanan ${num} dibatalkan.`, 'warning');
                            renderTable();
                        }
                    });
                });
            });

            tbody.querySelectorAll('.js-view-order').forEach(btn => {
                btn.addEventListener('click', () => {
                    const o = store.getOrders().find(ord => ord.id === Number(btn.dataset.id));
                    if (!o) return;
                    document.getElementById('adminOrderModalTitle').textContent = `Detail Pesanan ${o.orderNumber}`;
                    document.getElementById('adminOrderModalBody').innerHTML = `
                        <div class="mb-3 d-flex justify-content-between align-items-center">
                            <span class="small text-muted">${store.formatDate(o.createdAt)}</span>
                            ${ui.renderStatusBadge(o.status)}
                        </div>
                        <div class="p-3 bg-light rounded-3 small mb-3">
                            <div class="fw-bold text-navy mb-1">${ui.escapeHTML(o.customer.fullname)} (${ui.escapeHTML(o.customer.phone)})</div>
                            <div class="text-secondary">${ui.escapeHTML(o.customer.email)}</div>
                            <div class="mt-2">${ui.escapeHTML(o.address.fullAddress)}, ${ui.escapeHTML(o.address.district)}, ${ui.escapeHTML(o.address.city)}, ${ui.escapeHTML(o.address.province)} ${ui.escapeHTML(o.address.postalCode)}</div>
                        </div>
                        <div class="mb-3">
                            ${o.items.map(i => `
                                <div class="d-flex justify-content-between py-2 border-bottom small">
                                    <span>${ui.escapeHTML(i.name)} ${i.brandName ? `<small class="text-muted">(${ui.escapeHTML(i.brandName)})</small>` : ''} (${i.qty}x)</span>
                                    <span class="fw-semibold">${store.formatRupiah(i.subtotal)}</span>
                                </div>
                            `).join('')}
                        </div>
                        <div class="d-flex justify-content-between fw-bold text-navy">
                            <span>Total Pembayaran (${ui.escapeHTML(o.payment.name)})</span>
                            <span class="text-sage">${store.formatRupiah(o.grandTotal)}</span>
                        </div>
                    `;
                    detailModal.show();
                });
            });
        }

        renderTable();
    }

    /* ----------------------------------------
       6. CUSTOMER MANAGEMENT
    ---------------------------------------- */

    function initUsers() {
        renderAdminSidebar('users');
        const store = global.AtwatchStore;
        const ui = global.AtwatchUI;

        const tbody = document.getElementById('adminUsersBody');
        const userModal = bootstrap.Modal.getOrCreateInstance(document.getElementById('adminUserModal'));

        const users = store.getUsers();
        const orders = store.getOrders();

        tbody.innerHTML = users.length === 0
            ? '<tr><td colspan="7" class="text-center text-muted py-4">Belum ada pengguna terdaftar.</td></tr>'
            : users.map(u => {
                const userOrders = orders.filter(o => o.userId === u.id || (o.customer?.email || '').toLowerCase() === (u.email || '').toLowerCase());
                const totalSpend = userOrders.filter(o => o.status !== 'Cancelled').reduce((s, o) => s + o.grandTotal, 0);

                return `
                    <tr>
                        <td class="fw-semibold text-navy">${ui.escapeHTML(u.fullname)}</td>
                        <td class="small">${ui.escapeHTML(u.email)}</td>
                        <td class="small">${ui.escapeHTML(u.phone || '-')}</td>
                        <td><span class="badge ${u.role === 'admin' ? 'bg-navy text-white' : 'bg-light text-navy border'} rounded-pill">${ui.escapeHTML(u.role || 'customer')}</span></td>
                        <td><span class="badge bg-light text-navy border rounded-pill px-3">${userOrders.length}</span></td>
                        <td class="fw-semibold text-sage">${store.formatRupiah(totalSpend)}</td>
                        <td class="text-end">
                            <button type="button" class="btn btn-sm btn-outline-navy js-view-user" data-id="${u.id}">Detail</button>
                        </td>
                    </tr>
                `;
            }).join('');

        tbody.querySelectorAll('.js-view-user').forEach(btn => {
            btn.addEventListener('click', () => {
                const u = users.find(usr => usr.id === Number(btn.dataset.id));
                if (!u) return;
                const userOrders = orders.filter(o => o.userId === u.id || (o.customer?.email || '').toLowerCase() === (u.email || '').toLowerCase());

                document.getElementById('adminUserModalTitle').textContent = u.fullname;
                document.getElementById('adminUserModalBody').innerHTML = `
                    <div class="p-3 bg-light rounded-3 small mb-3">
                        <div><strong>Email:</strong> ${ui.escapeHTML(u.email)}</div>
                        <div><strong>Telepon:</strong> ${ui.escapeHTML(u.phone || '-')}</div>
                        <div><strong>Terdaftar:</strong> ${store.formatDate(u.createdAt)}</div>
                    </div>
                    <h6 class="fw-bold text-navy mb-2">Riwayat Transaksi (${userOrders.length})</h6>
                    ${userOrders.length === 0
                        ? '<p class="text-muted small mb-0">Belum ada transaksi.</p>'
                        : userOrders.map(o => `
                            <div class="d-flex justify-content-between align-items-center py-2 border-bottom small">
                                <div>
                                    <div class="fw-semibold text-navy">${ui.escapeHTML(o.orderNumber)}</div>
                                    <div class="text-muted">${store.formatDate(o.createdAt)}</div>
                                </div>
                                <div class="text-end">
                                    <div class="fw-semibold text-sage">${store.formatRupiah(o.grandTotal)}</div>
                                    ${ui.renderStatusBadge(o.status)}
                                </div>
                            </div>
                        `).join('')
                    }
                `;
                userModal.show();
            });
        });
    }

    function initializeAdminPage() {
        if (!global.Auth) {
            global.location.replace('../login.html');
            return;
        }
        if (!global.Auth.requireAdmin()) return;

        const page = document.body.dataset.adminPage;
        if (page === 'dashboard') initDashboard();
        else if (page === 'brands') initBrands();
        else if (page === 'products') initProducts();
        else if (page === 'categories') initCategories();
        else if (page === 'orders') initOrders();
        else if (page === 'users') initUsers();
    }

    if (global.AtwatchRouter) {
        global.AtwatchRouter.registerPage('admin', initializeAdminPage);
    } else {
        document.addEventListener('DOMContentLoaded', initializeAdminPage);
    }
})(window);
