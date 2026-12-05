
/* ========================================
   ATWATCH - LOGIN
======================================== */

const loginForm = document.getElementById('loginForm');

const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');

const togglePassword = document.getElementById('togglePassword');
const passwordIcon = document.getElementById('passwordIcon');

const loginMessage = document.getElementById('loginMessage');
const loginButton = document.getElementById('loginButton');
const loginButtonText = document.getElementById('loginButtonText');

// TOGGLE PASSWORD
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

// LOGIN
loginForm.addEventListener('submit', function (event) {

    event.preventDefault();

    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;

    if (!email || !emailInput.checkValidity()) {
        showMessage('Masukkan email yang valid.', 'danger');
        return;
    }

    if (!password) {
        showMessage('Password wajib diisi.', 'danger');
        return;
    }

    loginButton.disabled = true;
    loginButtonText.textContent = 'Memproses...';

    const result = Auth.login(email, password);

    if (!result.success) {

        showMessage(result.message, 'danger');

        loginButton.disabled = false;
        loginButtonText.textContent = 'Masuk Sekarang';

        return;
    }

    showMessage(
        'Login berhasil! Mengalihkan ke beranda...',
        'success'
    );

    setTimeout(() => {

        window.location.href = 'index.html';

    }, 1000);

});

// MESSAGE
function showMessage(message, type) {

    loginMessage.textContent = message;
    loginMessage.className = `mt-3 small text-${type}`;

}
