/* ========================================
   ATWATCH - ABOUT US PAGE SCRIPT
======================================== */

(function () {
    'use strict';

    function renderAboutBrands() {
        const store = window.AtwatchStore;
        const ui = window.AtwatchUI;
        const grid = document.getElementById('aboutBrandsGrid');
        if (!grid || !store || !ui) return;

        const brands = store.getBrands();
        const products = store.getProducts();

        grid.innerHTML = brands.map(b => {
            const count = products.filter(p => Number(p.brandId) === b.id).length;
            return ui.renderBrandCard(b, count);
        }).join('');
    }

    function renderAboutShowcase() {
        const store = window.AtwatchStore;
        const ui = window.AtwatchUI;
        const grid = document.getElementById('aboutShowcaseGrid');
        if (!grid || !store || !ui) return;

        const products = store.getProducts();
        const targetBrands = ['casio', 'seiko', 'tissot', 'citizen'];
        const showcaseItems = targetBrands
            .map(slug => products.find(p => p.brandSlug === slug))
            .filter(Boolean);

        grid.innerHTML = showcaseItems.map(p => ui.renderProductCard(p)).join('');
        ui.bindAddToCartButtons(grid);
    }

    async function initializeAboutPage() {
        window.AtwatchUI.renderAnnouncementBar();
        window.AtwatchUI.renderNavbar('about');
        window.AtwatchUI.renderFooter();
        if (window.AtwatchUI.ready) await window.AtwatchUI.ready;

        renderAboutBrands();
        renderAboutShowcase();
    }

    if (window.AtwatchRouter) {
        window.AtwatchRouter.registerPage('about', initializeAboutPage);
    } else {
        document.addEventListener('DOMContentLoaded', initializeAboutPage);
    }
})();
