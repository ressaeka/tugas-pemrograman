/* ========================================
   ATWATCH - CENTRALIZED MULTI-BRAND STORE
   LocalStorage-backed simulation database (v2.0.0)
======================================== */

(function (global) {
    'use strict';

    const STORAGE_KEYS = {
        VERSION: 'atwatch_data_version',
        CATEGORIES: 'atwatch_categories',
        BRANDS: 'atwatch_brands',
        PRODUCTS: 'atwatch_products',
        USERS: 'atwatch_users',
        SESSION: 'atwatch_session',
        CART: 'atwatch_cart',
        LEGACY_CART: 'Atwatch_cart',
        ORDERS: 'atwatch_orders',
        SHIPPING: 'atwatch_shipping_methods',
        PAYMENT: 'atwatch_payment_methods',
        VOUCHERS: 'atwatch_vouchers',
        SELECTED_VOUCHER: 'atwatch_selected_voucher',
        NEWSLETTER: 'atwatch_newsletter'
    };

    const DATA_VERSION = '2.5.0';

    /* ----------------------------------------
       UTILITIES
    ---------------------------------------- */

    function readJSON(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch (err) {
            console.error(`Gagal membaca ${key} dari localStorage:`, err);
            return fallback;
        }
    }

    function writeJSON(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (err) {
            console.error(`Gagal menyimpan ${key} ke localStorage:`, err);
            return false;
        }
    }

    function formatRupiah(amount) {
        const num = Number(amount) || 0;
        return 'Rp ' + num.toLocaleString('id-ID');
    }

    function formatDate(isoString) {
        if (!isoString) return '-';
        try {
            return new Date(isoString).toLocaleDateString('id-ID', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (err) {
            return isoString;
        }
    }

    function slugify(text) {
        return String(text || '')
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');
    }

    /**
     * Simulation-only password hashing (NOT for production security).
     */
    function hashPasswordSync(password) {
        const input = 'atwatch_sim_salt_2026::' + String(password);
        let h1 = 0xdeadbeef;
        let h2 = 0x41c6ce57;
        for (let i = 0; i < input.length; i++) {
            const ch = input.charCodeAt(i);
            h1 = Math.imul(h1 ^ ch, 2654435761);
            h2 = Math.imul(h2 ^ ch, 1597334677);
        }
        h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
        h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
        const hex = (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
        return 'sim_hash_v1:' + hex;
    }

    /* ----------------------------------------
       INITIAL SEED DATA (MULTI-BRAND)
    ---------------------------------------- */

    const DEFAULT_CATEGORIES = [
        { id: 1, name: 'Analog', slug: 'analog', description: 'Jam tangan jarum klasik yang timeless untuk gaya harian dan formal.', icon: 'bi-clock' },
        { id: 2, name: 'Digital', slug: 'digital', description: 'Tampilan digital presisi dengan fitur alarm, stopwatch, dan backlight.', icon: 'bi-display' },
        { id: 3, name: 'Automatic', slug: 'automatic', description: 'Mesin mekanikal otomatis yang bergerak dari energi kinetik pergelangan tangan.', icon: 'bi-gear' },
        { id: 4, name: 'Chronograph', slug: 'chronograph', description: 'Dilengkapi sub-dial stopwatch fungsional untuk pengukuran waktu presisi.', icon: 'bi-stopwatch' },
        { id: 5, name: 'Smartwatch', slug: 'smartwatch', description: 'Jam tangan pintar dengan notifikasi, sensor kebugaran, dan layar AMOLED.', icon: 'bi-smartwatch' },
        { id: 6, name: 'Dress Watch', slug: 'dress-watch', description: 'Profil tipis dan elegan untuk acara resmi dan busana kerja.', icon: 'bi-suit-spade' },
        { id: 7, name: 'Sports Watch', slug: 'sports-watch', description: 'Tangguh dengan ketahanan air dan benturan untuk aktivitas luar ruang.', icon: 'bi-compass' }
    ];

    const DEFAULT_BRANDS = [
        {
            id: 1,
            name: 'Casio',
            slug: 'casio',
            country: 'Jepang',
            description: 'Merek jam tangan legendaris asal Jepang yang dikenal dengan ketangguhan digital, seri klasik retro, serta lini G-Shock yang ikonik.',
            logo: 'assets/images/brands/casio.svg',
            featured: true
        },
        {
            id: 2,
            name: 'Seiko',
            slug: 'seiko',
            country: 'Jepang',
            description: 'Pelopor horologi Jepang dengan keahlian mesin otomatis, solar, dan quartz presisi tinggi sejak tahun 1881.',
            logo: 'assets/images/brands/seiko.svg',
            featured: true
        },
        {
            id: 3,
            name: 'Citizen',
            slug: 'citizen',
            country: 'Jepang',
            description: 'Terkenal melalui inovasi teknologi Eco-Drive bertenaga cahaya serta desain fungsional untuk penggunaan sehari-hari.',
            logo: 'assets/images/brands/citizen.svg',
            featured: true
        },
        {
            id: 4,
            name: 'Tissot',
            slug: 'tissot',
            country: 'Swiss',
            description: 'Pembuat jam tangan Swiss dengan warisan klasik, kaca safir, dan movement mekanikal maupun quartz berstandar tinggi.',
            logo: 'assets/images/brands/tissot.svg',
            featured: true
        },
        {
            id: 5,
            name: 'Orient',
            slug: 'orient',
            country: 'Jepang',
            description: 'Spesialis jam tangan mekanikal otomatis in-house dengan estetika dress watch klasik dan diver tangguh.',
            logo: 'assets/images/brands/Orient-Logo.png',
            featured: true
        },
        {
            id: 6,
            name: 'Fossil',
            slug: 'fossil',
            country: 'Amerika Serikat',
            description: 'Menggabungkan sentuhan vintage Amerika dengan desain modern pada koleksi chronograph, analog, dan smartwatch.',
            logo: 'assets/images/brands/fossil.svg',
            featured: true
        },
        {
            id: 7,
            name: 'Timex',
            slug: 'timex',
            country: 'Amerika Serikat',
            description: 'Jam tangan ikonik dengan desain field watch dan weekender yang praktis, ringan, dan mudah dipadukan.',
            logo: 'assets/images/brands/timex.svg',
            featured: false
        },
        {
            id: 8,
            name: 'Alba',
            slug: 'alba',
            country: 'Jepang',
            description: 'Sub-merek dari Seiko Watch Corporation yang menghadirkan jam tangan modern dengan harga terjangkau dan desain segar.',
            logo: '',
            featured: false
        },
        {
            id: 9,
            name: 'Daniel Wellington',
            slug: 'daniel-wellington',
            country: 'Swedia',
            description: 'Identik dengan profil ultra-tipis, dial bersih bergaya Skandinavia, dan strap yang mudah diganti.',
            logo: 'assets/images/brands/daniel-wellington.svg',
            featured: true
        },
        {
            id: 10,
            name: 'Alexandre Christie',
            slug: 'alexandre-christie',
            country: 'Indonesia',
            description: 'Dikenal dengan desain elegan dan modern untuk aktivitas harian maupun formal dengan variasi model analog dan chronograph.',
            logo: 'assets/images/brands/alexandre-christie.jpeg',
            featured: true
        }
    ];

    const DEFAULT_PRODUCTS = [
        {
            id: 1,
            brandId: 1,
            categoryId: 7,
            name: 'Casio G-Shock GA-2100',
            slug: 'casio-g-shock-ga-2100',
            price: 1650000,
            originalPrice: 1890000,
            stock: 18,
            sold: 145,
            rating: 4.9,
            collection: ['Best Sellers', 'Featured Products', 'Sale'],
            image: 'assets/images/products/casio-gshock-ga2100.webp',
            gallery: [
                'assets/images/products/casio-gshock-ga2100.webp',
                'assets/images/products/alba-active-diver.webp'
            ],
            description: 'Lini G-Shock dari Casio dengan bezel oktagonal ramping, struktur Carbon Core Guard, dan ketahanan air hingga 200 meter.',
            specifications: {
                movementType: 'Quartz Analog-Digital',
                caseDiameter: '45.4 mm',
                caseMaterial: 'Carbon / Resin',
                glass: 'Mineral Glass',
                strap: 'Resin Strap',
                waterResistance: '20 ATM (200 Meter)',
                thickness: '11.8 mm'
            }
        },
        {
            id: 2,
            brandId: 1,
            categoryId: 2,
            name: 'Casio Vintage A168WA',
            slug: 'casio-vintage-a168wa',
            price: 549000,
            originalPrice: null,
            stock: 25,
            sold: 190,
            rating: 4.9,
            collection: ['Best Sellers', 'Featured Products'],
            image: 'assets/images/products/casio-vintage-digital.webp',
            gallery: [
                'assets/images/products/casio-vintage-digital.webp'
            ],
            description: 'Jam tangan digital retro klasik dari Casio dengan electroluminescent backlight dan rantai stainless steel ringan.',
            specifications: {
                movementType: 'Digital Quartz',
                caseDiameter: '36.3 mm',
                caseMaterial: 'Resin Chrome-Plated',
                glass: 'Resin Glass',
                strap: 'Stainless Steel Bracelet',
                waterResistance: '3 ATM (Splash Resistant)',
                thickness: '9.6 mm'
            }
        },
        {
            id: 3,
            brandId: 2,
            categoryId: 3,
            name: 'Seiko 5 Sports SRPD55',
            slug: 'seiko-5-sports-srpd55',
            price: 3450000,
            originalPrice: 3890000,
            stock: 10,
            sold: 112,
            rating: 5.0,
            collection: ['Best Sellers', 'Featured Products', 'Sale'],
            image: 'assets/images/products/seiko-5-sports-automatic.webp',
            gallery: [
                'assets/images/products/seiko-5-sports-automatic.webp',
                'assets/images/products/alba-active-diver.webp'
            ],
            description: 'Jam tangan otomatis ikonik dari Seiko dengan caliber 4R36, exhibition caseback, dan bezel putar searah.',
            specifications: {
                movementType: 'Automatic',
                caseDiameter: '42.5 mm',
                caseMaterial: 'Stainless Steel 316L',
                glass: 'Hardlex Crystal',
                strap: 'Stainless Steel Bracelet',
                waterResistance: '10 ATM (100 Meter)',
                thickness: '13.4 mm'
            }
        },
        {
            id: 4,
            brandId: 4,
            categoryId: 6,
            name: 'Tissot PRX Powermatic 80',
            slug: 'tissot-prx-powermatic-80',
            price: 9850000,
            originalPrice: null,
            stock: 6,
            sold: 64,
            rating: 5.0,
            collection: ['New Arrivals', 'Featured Products'],
            image: 'assets/images/products/tissot-prx-luxury.webp',
            gallery: [
                'assets/images/products/tissot-prx-luxury.webp',
                'assets/images/products/orient-bambino-classic.webp'
            ],
            description: 'Desain integrated bracelet tahun 1978 dari Tissot Swiss dengan dial waffle dan cadangan daya hingga 80 jam.',
            specifications: {
                movementType: 'Automatic',
                caseDiameter: '40 mm',
                caseMaterial: 'Stainless Steel 316L',
                glass: 'Sapphire Crystal Anti-Reflective',
                strap: 'Integrated Steel Bracelet',
                waterResistance: '10 ATM (100 Meter)',
                thickness: '10.9 mm'
            }
        },
        {
            id: 5,
            brandId: 5,
            categoryId: 3,
            name: 'Orient Bambino Version 4',
            slug: 'orient-bambino-version-4',
            price: 2790000,
            originalPrice: 3150000,
            stock: 9,
            sold: 88,
            rating: 4.9,
            collection: ['Best Sellers', 'Sale'],
            image: 'assets/images/products/orient-bambino-classic.webp',
            gallery: [
                'assets/images/products/orient-bambino-classic.webp'
            ],
            description: 'Dress watch otomatis klasik dari Orient dengan kaca cembung domed crystal dan strap kulit elegan.',
            specifications: {
                movementType: 'Automatic',
                caseDiameter: '42 mm',
                caseMaterial: 'Stainless Steel',
                glass: 'Domed Mineral Crystal',
                strap: 'Genuine Leather Strap',
                waterResistance: '3 ATM (30 Meter)',
                thickness: '11.8 mm'
            }
        },
        {
            id: 6,
            brandId: 3,
            categoryId: 4,
            name: 'Citizen Eco-Drive Chrono',
            slug: 'citizen-eco-drive-chrono',
            price: 3250000,
            originalPrice: 3650000,
            stock: 11,
            sold: 73,
            rating: 4.8,
            collection: ['New Arrivals', 'Sale'],
            image: 'assets/images/products/citizen-ecodrive-chrono.webp',
            gallery: [
                'assets/images/products/citizen-ecodrive-chrono.webp'
            ],
            description: 'Chronograph bertenaga cahaya Eco-Drive dari Citizen yang tidak memerlukan penggantian baterai berkala.',
            specifications: {
                movementType: 'Solar Quartz (Eco-Drive)',
                caseDiameter: '43 mm',
                caseMaterial: 'Stainless Steel',
                glass: 'Spherical Mineral Glass',
                strap: 'Brown Calfskin Leather',
                waterResistance: '10 ATM (100 Meter)',
                thickness: '12.0 mm'
            }
        },
        {
            id: 7,
            brandId: 6,
            categoryId: 4,
            name: 'Fossil Neutra Chronograph',
            slug: 'fossil-neutra-chronograph',
            price: 1890000,
            originalPrice: 2250000,
            stock: 14,
            sold: 95,
            rating: 4.8,
            collection: ['Best Sellers', 'Sale'],
            image: 'assets/images/products/fossil-neutra-chronograph.webp',
            gallery: [
                'assets/images/products/fossil-neutra-chronograph.webp'
            ],
            description: 'Sentuhan arsitektur mid-century dari Fossil dengan sub-dial chronograph dan strap kulit yang nyaman.',
            specifications: {
                movementType: 'Quartz Chronograph',
                caseDiameter: '44 mm',
                caseMaterial: 'Stainless Steel',
                glass: 'Mineral Crystal',
                strap: 'Genuine Leather (22mm Interchangeable)',
                waterResistance: '5 ATM (50 Meter)',
                thickness: '12.0 mm'
            }
        },
        {
            id: 8,
            brandId: 6,
            categoryId: 5,
            name: 'Fossil Gen 6 Smartwatch',
            slug: 'fossil-gen-6-smartwatch',
            price: 3590000,
            originalPrice: 3990000,
            stock: 7,
            sold: 48,
            rating: 4.7,
            collection: ['New Arrivals', 'Sale'],
            image: 'assets/images/products/fossil-gen6-smartwatch.webp',
            gallery: [
                'assets/images/products/fossil-gen6-smartwatch.webp'
            ],
            description: 'Smartwatch hybrid-style layar AMOLED dari Fossil dengan pelacakan SpO2, detak jantung, dan pengisian daya cepat.',
            specifications: {
                movementType: 'Smartwatch (Wear OS)',
                caseDiameter: '44 mm',
                caseMaterial: 'Stainless Steel',
                glass: 'Gorilla Glass',
                strap: 'Silicone / Leather Compatible',
                waterResistance: '3 ATM',
                thickness: '11.5 mm'
            }
        },
        {
            id: 9,
            brandId: 7,
            categoryId: 1,
            name: 'Timex Weekender 38',
            slug: 'timex-weekender-38',
            price: 890000,
            originalPrice: null,
            stock: 20,
            sold: 81,
            rating: 4.8,
            collection: ['New Arrivals'],
            image: 'assets/images/products/timex-weekender-casual.webp',
            gallery: [
                'assets/images/products/timex-weekender-casual.webp'
            ],
            description: 'Jam tangan kasual serbaguna dari Timex dilengkapi fitur lampu malam Indiglo dan strap nylon yang dapat diganti.',
            specifications: {
                movementType: 'Quartz Analog',
                caseDiameter: '38 mm',
                caseMaterial: 'Brass Low-Lead',
                glass: 'Mineral Glass',
                strap: 'Nylon Slip-Thru Strap',
                waterResistance: '3 ATM (30 Meter)',
                thickness: '9.0 mm'
            }
        },
        {
            id: 10,
            brandId: 8,
            categoryId: 7,
            name: 'Alba Active Diver 100M',
            slug: 'alba-active-diver-100m',
            price: 1120000,
            originalPrice: 1290000,
            stock: 13,
            sold: 59,
            rating: 4.7,
            collection: ['New Arrivals', 'Sale'],
            image: 'assets/images/products/alba-active-diver.webp',
            gallery: [
                'assets/images/products/alba-active-diver.webp'
            ],
            description: 'Sports watch tangguh dari Alba dengan ketahanan air 100 meter, jarum luminous, dan jendela tanggal ganda.',
            specifications: {
                movementType: 'Quartz Analog',
                caseDiameter: '42 mm',
                caseMaterial: 'Stainless Steel',
                glass: 'Mineral Crystal',
                strap: 'Stainless Steel Bracelet',
                waterResistance: '10 ATM (100 Meter)',
                thickness: '11.0 mm'
            }
        },
        {
            id: 11,
            brandId: 9,
            categoryId: 6,
            name: 'Daniel Wellington Classic Petite 36',
            slug: 'daniel-wellington-classic-petite-36',
            price: 2150000,
            originalPrice: null,
            stock: 16,
            sold: 104,
            rating: 4.9,
            collection: ['Best Sellers', 'Featured Products'],
            image: 'assets/images/products/daniel-wellington-minimalist.webp',
            gallery: [
                'assets/images/products/daniel-wellington-minimalist.webp'
            ],
            description: 'Dial putih telur bersih dengan bodi ultra-tipis 6mm dari Daniel Wellington yang cocok untuk tampilan minimalis.',
            specifications: {
                movementType: 'Japanese Quartz',
                caseDiameter: '36 mm',
                caseMaterial: 'Double-Plated Stainless Steel 316L',
                glass: 'Mineral Crystal',
                strap: 'Milanese Mesh / Leather',
                waterResistance: '3 ATM (30 Meter)',
                thickness: '6.0 mm'
            }
        },
        {
            id: 12,
            brandId: 2,
            categoryId: 1,
            name: 'Seiko Essentials Gold Roman',
            slug: 'seiko-essentials-gold-roman',
            price: 2190000,
            originalPrice: 2490000,
            stock: 8,
            sold: 42,
            rating: 4.8,
            collection: ['New Arrivals', 'Sale'],
            image: 'assets/images/products/seiko-essentials-gold.webp',
            gallery: [
                'assets/images/products/seiko-essentials-gold.webp'
            ],
            description: 'Jam tangan analog klasik dari Seiko dengan angka Romawi, kaca safir, dan aksen emas yang hangat.',
            specifications: {
                movementType: 'Quartz Analog',
                caseDiameter: '38.4 mm',
                caseMaterial: 'Gold-Tone Stainless Steel',
                glass: 'Sapphire Crystal',
                strap: 'Calfskin Leather',
                waterResistance: '5 ATM (50 Meter)',
                thickness: '7.1 mm'
            }
        },
        {
            id: 13,
            brandId: 10,
            categoryId: 4,
            name: 'Alexandre Christie Passion Chrono',
            slug: 'alexandre-christie-passion-chrono',
            price: 1350000,
            originalPrice: 1550000,
            stock: 12,
            sold: 76,
            rating: 4.8,
            collection: ['New Arrivals', 'Sale'],
            image: 'assets/images/products/alexandre-christie-chrono.webp',
            gallery: [
                'assets/images/products/alexandre-christie-chrono.webp'
            ],
            description: 'Chronograph modern dari Alexandre Christie dengan case stainless steel dan tampilan dial tegas untuk penggunaan harian.',
            specifications: {
                movementType: 'Quartz Chronograph',
                caseDiameter: '41 mm',
                caseMaterial: 'Stainless Steel',
                glass: 'Mineral Crystal',
                strap: 'Stainless Steel Bracelet',
                waterResistance: '5 ATM (50 Meter)',
                thickness: '10.2 mm'
            }
        }
    ];

    const DEFAULT_SHIPPING = [
        { id: 'reg', name: 'Regular Shipping', eta: 'Estimasi 2–4 hari kerja', cost: 20000 },
        { id: 'exp', name: 'Express Courier', eta: 'Estimasi 1–2 hari kerja', cost: 45000 },
        { id: 'smd', name: 'Same Day Delivery', eta: 'Tiba hari yang sama (Jabodetabek)', cost: 75000 }
    ];

    const DEFAULT_PAYMENT = [
        { id: 'bank', name: 'Transfer Bank (Virtual Account)', instructions: 'BCA / Mandiri Virtual Account a.n. Atwatch Marketplace (Simulasi).' },
        { id: 'ewallet', name: 'E-Wallet (QRIS / GoPay / OVO)', instructions: 'Scan kode QRIS simulasi setelah konfirmasi pesanan.' },
        { id: 'cod', name: 'Cash on Delivery (COD)', instructions: 'Bayar tunai langsung kepada kurir saat paket tiba.' }
    ];

    const DEFAULT_VOUCHERS = [
        { code: 'ATWATCH20', type: 'percent', value: 20, maxDiscount: 300000, minSubtotal: 500000, label: 'Diskon 20% (maks. Rp 300.000)' },
        { code: 'HEMAT50', type: 'fixed', value: 50000, maxDiscount: 50000, minSubtotal: 1000000, label: 'Potongan Langsung Rp 50.000' }
    ];

    const DEFAULT_USERS = [
        {
            id: 1002,
            fullname: 'Admin Atwatch',
            email: 'admin@gmail.com',
            phone: '081122334455',
            passwordHash: hashPasswordSync('Admin123!'),
            role: 'admin',
            createdAt: '2026-10-15T08:00:00.000Z'
        },
        {
            id: 1003,
            fullname: 'Reysa Eka',
            email: 'reysaeka10@gmail.com',
            phone: '081234567899',
            passwordHash: hashPasswordSync('12345678'),
            role: 'customer',
            createdAt: '2026-12-01T08:00:00.000Z'
        }
    ];

    const REMOVED_USER_EMAILS = new Set([
        'demo@atwatch.id',
        'admin@atwatch.id'
    ]);

    const DEFAULT_ORDERS = [];

    /* ----------------------------------------
       INITIALIZATION & MIGRATION
    ---------------------------------------- */

    function init() {
        const currentVer = localStorage.getItem(STORAGE_KEYS.VERSION);
        const needsV2Upgrade = currentVer !== DATA_VERSION;

        if (needsV2Upgrade || !localStorage.getItem(STORAGE_KEYS.CATEGORIES)) {
            writeJSON(STORAGE_KEYS.CATEGORIES, DEFAULT_CATEGORIES);
        }
        if (needsV2Upgrade || !localStorage.getItem(STORAGE_KEYS.BRANDS)) {
            writeJSON(STORAGE_KEYS.BRANDS, DEFAULT_BRANDS);
        }
        if (needsV2Upgrade || !localStorage.getItem(STORAGE_KEYS.PRODUCTS)) {
            writeJSON(STORAGE_KEYS.PRODUCTS, DEFAULT_PRODUCTS);
        }
        if (!localStorage.getItem(STORAGE_KEYS.SHIPPING)) {
            writeJSON(STORAGE_KEYS.SHIPPING, DEFAULT_SHIPPING);
        }
        if (!localStorage.getItem(STORAGE_KEYS.PAYMENT)) {
            writeJSON(STORAGE_KEYS.PAYMENT, DEFAULT_PAYMENT);
        }
        if (needsV2Upgrade || !localStorage.getItem(STORAGE_KEYS.VOUCHERS)) {
            writeJSON(STORAGE_KEYS.VOUCHERS, DEFAULT_VOUCHERS);
        }

        const existingUsers = readJSON(STORAGE_KEYS.USERS, null);
        if (!existingUsers || !Array.isArray(existingUsers) || existingUsers.length === 0) {
            writeJSON(STORAGE_KEYS.USERS, DEFAULT_USERS);
        } else {
            const retainedUsers = existingUsers.filter(user => {
                const email = user && typeof user.email === 'string'
                    ? user.email.trim().toLowerCase()
                    : '';
                return !REMOVED_USER_EMAILS.has(email);
            });
            let usersUpdated = retainedUsers.length !== existingUsers.length;

            DEFAULT_USERS.forEach(defaultUser => {
                const exists = retainedUsers.some(user => user
                    && String(user.email || '').trim().toLowerCase() === defaultUser.email.toLowerCase());
                if (!exists) {
                    retainedUsers.push(defaultUser);
                    usersUpdated = true;
                }
            });
            if (usersUpdated) {
                writeJSON(STORAGE_KEYS.USERS, retainedUsers);
            }
        }

        const existingOrders = readJSON(STORAGE_KEYS.ORDERS, null);
        if (needsV2Upgrade || !Array.isArray(existingOrders)) {
            writeJSON(STORAGE_KEYS.ORDERS, DEFAULT_ORDERS);
        }

        if (!localStorage.getItem(STORAGE_KEYS.CART)) {
            writeJSON(STORAGE_KEYS.CART, []);
        }

        if (!localStorage.getItem(STORAGE_KEYS.NEWSLETTER)) {
            writeJSON(STORAGE_KEYS.NEWSLETTER, []);
        }

        localStorage.setItem(STORAGE_KEYS.VERSION, DATA_VERSION);
    }

    /* ----------------------------------------
       BRANDS, CATEGORIES & PRODUCTS (RELATIONAL)
    ---------------------------------------- */

    function getBrands() {
        return readJSON(STORAGE_KEYS.BRANDS, []);
    }

    function saveBrands(brands) {
        return writeJSON(STORAGE_KEYS.BRANDS, brands);
    }

    function getBrandById(brandId) {
        return getBrands().find(b => b.id === Number(brandId)) || null;
    }

    function getBrandBySlug(slug) {
        const clean = slugify(slug);
        return getBrands().find(b => slugify(b.slug || b.name) === clean) || null;
    }

    function getCategories() {
        return readJSON(STORAGE_KEYS.CATEGORIES, []);
    }

    function saveCategories(categories) {
        return writeJSON(STORAGE_KEYS.CATEGORIES, categories);
    }

    function getCategoryById(categoryId) {
        return getCategories().find(c => c.id === Number(categoryId)) || null;
    }

    function getCategoryBySlug(slug) {
        const clean = slugify(slug);
        return getCategories().find(c => slugify(c.slug || c.name) === clean) || null;
    }

    /**
     * Resolves brandId and categoryId dynamically without duplicating brand fields in storage.
     */
    function resolveProduct(product) {
        if (!product) return null;
        const brandObj = getBrandById(product.brandId);
        const catObj = getCategoryById(product.categoryId);
        const originalPrice = product.originalPrice ? Number(product.originalPrice) : null;
        const discountPercent = (originalPrice && originalPrice > product.price)
            ? Math.round(((originalPrice - product.price) / originalPrice) * 100)
            : 0;

        const sku = product.sku || `ATW-${String(brandObj ? brandObj.slug : 'GEN').slice(0, 3).toUpperCase()}-${String(product.id).padStart(3, '0')}`;
        const defaultGallery = product.gallery && product.gallery.length > 0 ? product.gallery : [product.image];
        const viewLabels = ['Depan', 'Samping', 'Belakang', 'Dipakai'];
        const galleryViews = viewLabels.map((label, idx) => ({
            label,
            url: defaultGallery[idx] || defaultGallery[idx % defaultGallery.length]
        }));

        const defaultReviews = product.reviews !== undefined
            ? product.reviews
            : (product.id % 4 === 0 ? [] : [
                {
                    id: product.id * 10 + 1,
                    author: 'Andi Wijaya',
                    rating: 5,
                    date: '2026-11-24',
                    comment: `${product.name} terlihat sangat rapi di pergelangan tangan, pengiriman simulasi cepat dan packing aman.`
                },
                {
                    id: product.id * 10 + 2,
                    author: 'Nadia Kusuma',
                    rating: 5,
                    date: '2026-11-18',
                    comment: `Material terasa kokoh dan sesuai deskripsi. Sangat puas belanja di Atwatch.`
                }
            ]);

        return {
            ...product,
            sku,
            brandName: brandObj ? brandObj.name : 'Unknown Brand',
            brandSlug: brandObj ? brandObj.slug : '',
            brandObj: brandObj,
            categoryName: catObj ? catObj.name : 'Uncategorized',
            categorySlug: catObj ? catObj.slug : '',
            categoryObj: catObj,
            discountPercent,
            galleryViews,
            reviews: defaultReviews,
            reviewCount: defaultReviews.length,
            specs: product.specifications || product.specs || {}
        };
    }

    function getProducts() {
        return readJSON(STORAGE_KEYS.PRODUCTS, []).map(resolveProduct);
    }

    function getRawProducts() {
        return readJSON(STORAGE_KEYS.PRODUCTS, []);
    }

    function saveProducts(products) {
        // Strip transient resolved fields before persisting
        const clean = products.map(p => {
            const { brandName, brandSlug, brandObj, categoryName, categorySlug, categoryObj, specs, galleryViews, reviewCount, ...rest } = p;
            return rest;
        });
        return writeJSON(STORAGE_KEYS.PRODUCTS, clean);
    }

    function getProductById(id) {
        const numId = Number(id);
        const raw = getRawProducts().find(p => p.id === numId);
        return raw ? resolveProduct(raw) : null;
    }

    function getProductBySlug(slug) {
        const clean = slugify(slug);
        const raw = getRawProducts().find(p => slugify(p.slug || p.name) === clean);
        return raw ? resolveProduct(raw) : null;
    }

    function getProductByIdOrSlug(param) {
        if (!param) return null;
        if (/^\d+$/.test(String(param).trim())) {
            return getProductById(param);
        }
        return getProductBySlug(param);
    }

    function getProductByName(name) {
        const target = String(name || '').trim().toLowerCase();
        const raw = getRawProducts().find(p => p.name.toLowerCase() === target);
        return raw ? resolveProduct(raw) : null;
    }

    function deleteBrandSafely(brandId) {
        const id = Number(brandId);
        const linkedProducts = getRawProducts().filter(p => Number(p.brandId) === id);
        if (linkedProducts.length > 0) {
            return {
                success: false,
                linkedCount: linkedProducts.length,
                message: `Brand ini masih memiliki ${linkedProducts.length} produk terkait. Pindahkan atau hapus produk tersebut terlebih dahulu.`
            };
        }
        const updated = getBrands().filter(b => b.id !== id);
        saveBrands(updated);
        return { success: true, message: 'Brand berhasil dihapus.' };
    }

    /* ----------------------------------------
       CART OPERATIONS (MULTI-BRAND)
    ---------------------------------------- */

    function getCart() {
        return readJSON(STORAGE_KEYS.CART, []);
    }

    function saveCart(cart) {
        writeJSON(STORAGE_KEYS.CART, cart);
        updateCartBadge();
    }

    function getCartDetailed() {
        const cart = getCart();
        const products = getProducts();
        return cart
            .map(item => {
                const product = products.find(p => p.id === Number(item.productId));
                if (!product) return null;
                const qty = Math.min(Math.max(1, Number(item.qty) || 1), Math.max(1, product.stock));
                return {
                    productId: product.id,
                    brandId: product.brandId,
                    brandName: product.brandName,
                    brandSlug: product.brandSlug,
                    name: product.name,
                    image: product.image,
                    price: product.price,
                    originalPrice: product.originalPrice,
                    stock: product.stock,
                    qty: qty,
                    subtotal: product.price * qty
                };
            })
            .filter(Boolean);
    }

    function getCartCount() {
        return getCart().reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
    }

    function updateCartBadge() {
        const badges = document.querySelectorAll('#cartBadge, .js-cart-badge');
        const count = getCartCount();
        badges.forEach(badge => {
            badge.textContent = count;
            badge.classList.toggle('d-none', count === 0);
        });
    }

    function addToCart(productId, qty = 1) {
        const user = (global.Auth && typeof global.Auth.getCurrentUser === 'function')
            ? global.Auth.getCurrentUser()
            : null;
        if (!user) {
            return {
                success: false,
                requiresAuth: true,
                message: 'Silakan login terlebih dahulu untuk menambahkan barang ke keranjang.'
            };
        }
        if (user.role !== 'customer') {
            return {
                success: false,
                message: 'Fitur keranjang hanya tersedia untuk akun customer.'
            };
        }

        const product = getProductById(productId);
        if (!product) return { success: false, message: 'Produk tidak ditemukan.' };
        if (product.stock <= 0) return { success: false, message: `Stok ${product.name} sedang habis.` };

        const addQty = Math.max(1, Number(qty) || 1);
        const cart = getCart();
        const existing = cart.find(item => Number(item.productId) === product.id);

        if (existing) {
            const nextQty = existing.qty + addQty;
            if (nextQty > product.stock) {
                existing.qty = product.stock;
                saveCart(cart);
                return {
                    success: true,
                    capped: true,
                    message: `Jumlah ${product.name} disesuaikan ke batas stok (${product.stock} unit).`
                };
            }
            existing.qty = nextQty;
        } else {
            cart.push({
                productId: product.id,
                qty: Math.min(addQty, product.stock)
            });
        }

        saveCart(cart);
        return {
            success: true,
            message: `${product.name} (${product.brandName}) ditambahkan ke keranjang.`
        };
    }

    function updateCartQuantity(productId, newQty) {
        const product = getProductById(productId);
        if (!product) return { success: false, message: 'Produk tidak ditemukan.' };

        const qty = Number(newQty);
        if (qty <= 0) return removeFromCart(productId);
        if (qty > product.stock) return { success: false, message: `Maksimal stok tersedia: ${product.stock} unit.` };

        const cart = getCart();
        const item = cart.find(i => Number(i.productId) === Number(productId));
        if (!item) return { success: false, message: 'Item tidak ada di keranjang.' };

        item.qty = qty;
        saveCart(cart);
        return { success: true };
    }

    function removeFromCart(productId) {
        saveCart(getCart().filter(i => Number(i.productId) !== Number(productId)));
        return { success: true };
    }

    function clearCart() {
        saveCart([]);
    }

    /* ----------------------------------------
       SHIPPING, PAYMENT, VOUCHERS & ORDERS
    ---------------------------------------- */

    function getShippingMethods() {
        return readJSON(STORAGE_KEYS.SHIPPING, DEFAULT_SHIPPING);
    }

    function getPaymentMethods() {
        return readJSON(STORAGE_KEYS.PAYMENT, DEFAULT_PAYMENT);
    }

    function getVouchers() {
        return readJSON(STORAGE_KEYS.VOUCHERS, DEFAULT_VOUCHERS);
    }

    function getSelectedVoucherCode() {
        return localStorage.getItem(STORAGE_KEYS.SELECTED_VOUCHER) || '';
    }

    function setSelectedVoucherCode(code) {
        if (code) {
            localStorage.setItem(STORAGE_KEYS.SELECTED_VOUCHER, String(code).trim().toUpperCase());
        } else {
            localStorage.removeItem(STORAGE_KEYS.SELECTED_VOUCHER);
        }
    }

    function validateVoucher(code, subtotal) {
        const clean = String(code || '').trim().toUpperCase();
        if (!clean) return { valid: false, discount: 0, message: 'Masukkan kode voucher.' };

        const vouchers = readJSON(STORAGE_KEYS.VOUCHERS, DEFAULT_VOUCHERS);
        const voucher = vouchers.find(v => v.code === clean);
        if (!voucher) return { valid: false, discount: 0, message: 'Kode voucher tidak ditemukan.' };
        if (subtotal < voucher.minSubtotal) {
            return { valid: false, discount: 0, message: `Minimal belanja ${formatRupiah(voucher.minSubtotal)} untuk voucher ini.` };
        }

        let discount = voucher.type === 'percent' ? Math.round((subtotal * voucher.value) / 100) : voucher.value;
        if (voucher.maxDiscount) discount = Math.min(discount, voucher.maxDiscount);

        return {
            valid: true,
            code: voucher.code,
            discount,
            label: voucher.label,
            message: `Voucher ${voucher.code} berhasil diterapkan (-${formatRupiah(discount)}).`
        };
    }

    function normalizeOrder(order) {
        if (!order || typeof order !== 'object') return null;
        const customer = order.customer && typeof order.customer === 'object' ? order.customer : {};
        const address = order.address && typeof order.address === 'object' ? order.address : {};
        const shipping = order.shipping && typeof order.shipping === 'object' ? order.shipping : {};
        const payment = order.payment && typeof order.payment === 'object' ? order.payment : {};
        const items = Array.isArray(order.items) ? order.items : [];
        return {
            ...order,
            id: Number(order.id) || Date.now(),
            orderNumber: String(order.orderNumber || `ATW-${order.id || 'ORDER'}`),
            userId: order.userId !== undefined ? order.userId : null,
            customer: {
                fullname: String(customer.fullname || 'Pelanggan'),
                email: String(customer.email || ''),
                phone: String(customer.phone || '-')
            },
            address: {
                fullAddress: String(address.fullAddress || '-'),
                province: String(address.province || ''),
                city: String(address.city || ''),
                district: String(address.district || ''),
                postalCode: String(address.postalCode || ''),
                notes: String(address.notes || '')
            },
            shipping: {
                id: shipping.id || 'reg',
                name: String(shipping.name || 'Pengiriman Standar'),
                eta: String(shipping.eta || ''),
                cost: Number(shipping.cost) || 0
            },
            payment: {
                id: payment.id || 'bank',
                name: String(payment.name || (typeof order.payment === 'string' ? order.payment : 'Transfer Bank'))
            },
            items,
            subtotal: Number(order.subtotal) || 0,
            shippingCost: Number(order.shippingCost) || 0,
            discountAmount: Number(order.discountAmount) || 0,
            grandTotal: Number(order.grandTotal) || 0,
            status: String(order.status || 'Pending')
        };
    }

    function getOrders() {
        const raw = readJSON(STORAGE_KEYS.ORDERS, []);
        if (!Array.isArray(raw)) return [];
        return raw.map(normalizeOrder).filter(Boolean);
    }

    function saveOrders(orders) {
        return writeJSON(STORAGE_KEYS.ORDERS, orders);
    }

    function generateOrderNumber() {
        const now = new Date();
        const y = now.getFullYear();
        const m = String(now.getMonth() + 1).padStart(2, '0');
        const d = String(now.getDate()).padStart(2, '0');
        const rand = Math.floor(1000 + Math.random() * 9000);
        return `ATW-${y}${m}${d}-${rand}`;
    }

    function createOrder(payload) {
        const user = global.Auth && typeof global.Auth.getCurrentUser === 'function'
            ? global.Auth.getCurrentUser()
            : null;
        if (!user || user.role !== 'customer') {
            return { success: false, message: 'Checkout hanya tersedia untuk akun customer yang sudah login.' };
        }

        const detailedItems = getCartDetailed();
        if (detailedItems.length === 0) return { success: false, message: 'Keranjang belanja masih kosong.' };

        const products = getRawProducts();
        for (const item of detailedItems) {
            const prod = products.find(p => p.id === item.productId);
            if (!prod || prod.stock < item.qty) {
                return { success: false, message: `Stok untuk ${item.name} tidak mencukupi (tersisa ${prod ? prod.stock : 0}).` };
            }
        }

        const shipping = getShippingMethods().find(s => s.id === payload.shippingMethodId);
        const payment = getPaymentMethods().find(p => p.id === payload.paymentMethodId);
        if (!shipping) return { success: false, message: 'Metode pengiriman tidak valid.' };
        if (!payment) return { success: false, message: 'Metode pembayaran tidak valid.' };

        const orderItems = detailedItems.map(item => ({
            productId: item.productId,
            brandId: item.brandId,
            brandName: item.brandName,
            name: item.name,
            price: item.price,
            qty: item.qty,
            subtotal: item.price * item.qty,
            image: item.image
        }));

        const subtotal = orderItems.reduce((sum, i) => sum + i.subtotal, 0);
        let discountCode = null;
        let discountAmount = 0;

        if (payload.voucherCode) {
            const vResult = validateVoucher(payload.voucherCode, subtotal);
            if (vResult.valid) {
                discountCode = vResult.code;
                discountAmount = vResult.discount;
            }
        }

        const grandTotal = Math.max(0, subtotal - discountAmount + shipping.cost);
        const nowIso = new Date().toISOString();

        const newOrder = {
            id: Date.now(),
            orderNumber: generateOrderNumber(),
            userId: user.id,
            customer: payload.customer,
            address: payload.address,
            shipping: { id: shipping.id, name: shipping.name, eta: shipping.eta, cost: shipping.cost },
            payment: { id: payment.id, name: payment.name },
            items: orderItems,
            subtotal,
            shippingCost: shipping.cost,
            discountCode,
            discountAmount,
            grandTotal,
            status: 'Pending',
            createdAt: nowIso,
            updatedAt: nowIso
        };

        const updatedProducts = products.map(p => {
            const ordered = orderItems.find(i => i.productId === p.id);
            if (ordered) {
                return { ...p, stock: Math.max(0, p.stock - ordered.qty), sold: (Number(p.sold) || 0) + ordered.qty };
            }
            return p;
        });
        writeJSON(STORAGE_KEYS.PRODUCTS, updatedProducts);

        const orders = getOrders();
        orders.unshift(newOrder);
        saveOrders(orders);
        clearCart();

        return { success: true, order: newOrder };
    }

    function updateOrderStatus(orderId, newStatus) {
        const allowed = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
        if (!allowed.includes(newStatus)) return false;
        const orders = getOrders();
        const idx = orders.findIndex(o => o.id === Number(orderId));
        if (idx === -1) return false;
        orders[idx].status = newStatus;
        orders[idx].updatedAt = new Date().toISOString();
        saveOrders(orders);
        return true;
    }

    function getUsers() {
        return readJSON(STORAGE_KEYS.USERS, []);
    }

    function saveUsers(users) {
        return writeJSON(STORAGE_KEYS.USERS, users);
    }

    function subscribeNewsletter(email) {
        const clean = String(email || '').trim().toLowerCase();
        if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
            return { success: false, message: 'Masukkan alamat email yang valid.' };
        }
        const list = readJSON(STORAGE_KEYS.NEWSLETTER, []);
        if (list.includes(clean)) {
            return { success: false, message: 'Email ini sudah terdaftar dalam newsletter.' };
        }
        list.push(clean);
        writeJSON(STORAGE_KEYS.NEWSLETTER, list);
        return { success: true, message: 'Terima kasih! Anda berhasil berlangganan newsletter Atwatch.' };
    }

    function resetDemoData() {
        Object.values(STORAGE_KEYS).forEach(key => {
            localStorage.removeItem(key);
        });
        init();
        updateCartBadge();
        return { success: true, message: 'Seluruh data simulasi berhasil direset ke pengaturan awal.' };
    }

    init();

    global.AtwatchStore = {
        STORAGE_KEYS,
        formatRupiah,
        formatDate,
        slugify,
        hashPasswordSync,
        getBrands,
        saveBrands,
        getBrandById,
        getBrandBySlug,
        deleteBrandSafely,
        getCategories,
        saveCategories,
        getCategoryById,
        getCategoryBySlug,
        getProducts,
        getRawProducts,
        saveProducts,
        getProductById,
        getProductBySlug,
        getProductByIdOrSlug,
        getProductByName,
        getCart,
        getCartDetailed,
        getCartCount,
        updateCartBadge,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        getShippingMethods,
        getPaymentMethods,
        getVouchers,
        getSelectedVoucherCode,
        setSelectedVoucherCode,
        validateVoucher,
        getOrders,
        saveOrders,
        createOrder,
        updateOrderStatus,
        getUsers,
        saveUsers,
        subscribeNewsletter,
        resetDemoData
    };
})(window);
