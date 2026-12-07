
/* ========================================
   ATWATCH - REGISTER
======================================== */

const registerForm = document.getElementById('registerForm');

const fullnameInput = document.getElementById('fullname');
const emailInput = document.getElementById('email');
const phoneInput = document.getElementById('phone');
const passwordInput = document.getElementById('password');
const confirmPasswordInput = document.getElementById('confirmPassword');
const termsInput = document.getElementById('terms');

const registerMessage = document.getElementById('registerMessage');
const registerButton = document.querySelector(
    '#registerForm button[type="submit"]'
);

const currentUser = Auth.getCurrentUser();
if (currentUser) {
    window.location.replace(Auth.getLandingPath());
}

// TOGGLE PASSWORD
const togglePassword = document.getElementById('togglePassword');
const passwordIcon = document.getElementById('passwordIcon');

if (togglePassword && passwordInput && passwordIcon) {
    togglePassword.addEventListener('click', function () {
        const showPassword = passwordInput.type === 'password';

        passwordInput.type = showPassword ? 'text' : 'password';
        passwordIcon.classList.toggle('bi-eye', !showPassword);
        passwordIcon.classList.toggle('bi-eye-slash', showPassword);
        togglePassword.setAttribute(
            'aria-label',
            showPassword ? 'Sembunyikan password' : 'Tampilkan password'
        );
    });
}

// REGISTER
registerForm.addEventListener('submit', function (event) {

    event.preventDefault();

    const fullname = fullnameInput.value.trim();
    const email = emailInput.value.trim().toLowerCase();
    const phone = phoneInput.value.trim();
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    if (!fullname || fullname.length < 3) {
        showMessage('Nama minimal 3 karakter.', 'danger');
        return;
    }

    if (!email || !emailInput.checkValidity()) {
        showMessage('Email tidak valid.', 'danger');
        return;
    }

    if (!phone || !phoneInput.checkValidity()) {
        showMessage('Nomor telepon tidak valid.', 'danger');
        return;
    }

    if (password.length < 8) {
        showMessage('Password minimal 8 karakter.', 'danger');
        return;
    }

    if (password !== confirmPassword) {
        showMessage('Konfirmasi password tidak cocok.', 'danger');
        return;
    }

    if (!termsInput.checked) {
        showMessage('Anda harus menyetujui syarat dan ketentuan.', 'danger');
        return;
    }

    registerButton.disabled = true;
    registerButton.textContent = 'Memproses...';

    const result = Auth.register({
        fullname,
        email,
        phone,
        password
    });

    if (!result.success) {

        showMessage(result.message, 'danger');

        registerButton.disabled = false;
        registerButton.textContent = 'Daftar Sekarang';

        return;
    }

    showMessage(
        'Registrasi berhasil! Mengalihkan ke halaman login...',
        'success'
    );

    setTimeout(() => {

        window.location.href = 'login.html';

    }, 1200);

});

// MESSAGE
function showMessage(message, type) {

    registerMessage.textContent = message;
    registerMessage.className = `mt-3 small text-${type}`;

}
