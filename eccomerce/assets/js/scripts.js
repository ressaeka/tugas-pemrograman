/* ========================================
   1. CART STORAGE
======================================== */

const CART_KEY = 'Atwatch_cart';


/* ========================================
   2. GET CART DATA
======================================== */

function getCart() {
    try {
        return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch (error) {
        console.error('Gagal membaca data keranjang:', error);
        return [];
    }
}


/* ========================================
   3. UPDATE CART BADGE
======================================== */

function updateCartBadge() {
    const cartBadge = document.getElementById('cartBadge');

    if (!cartBadge) return;

    const cart = getCart();

    const totalQty = cart.reduce((sum, item) => {
        return sum + Number(item.qty || 0);
    }, 0);

    cartBadge.textContent = totalQty;
}


/* ========================================
   4. ADD PRODUCT TO CART
======================================== */

function addToCart(name, price) {
    const cart = getCart();

    const existingProduct = cart.find((item) => {
        return item.name === name;
    });

    if (existingProduct) {
        existingProduct.qty += 1;
    } else {
        cart.push({
            name: name,
            price: price,
            qty: 1
        });
    }

    localStorage.setItem(CART_KEY, JSON.stringify(cart));

    updateCartBadge();

    alert(name + ' berhasil ditambahkan ke keranjang!');
}


/* ========================================
   5. COPY VOUCHER
======================================== */

async function copyVoucher() {
    const voucherCode = 'ATWATCH20';

    try {
        await navigator.clipboard.writeText(voucherCode);

        alert('Kode voucher ' + voucherCode + ' berhasil disalin!');
    } catch (error) {
        alert('Tidak dapat menyalin kode voucher. Silakan salin manual: ' + voucherCode);
    }
}


/* ========================================
   6. INITIALIZATION
======================================== */

document.addEventListener('DOMContentLoaded', function () {
    updateCartBadge();
});