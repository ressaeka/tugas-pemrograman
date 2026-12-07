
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

const rememberInput = document.getElementById('remember');
const forgotPasswordLink = document.getElementById('forgotPasswordLink');
const fillDemoButton = document.getElementById('fillDemoAccount');

const currentUser = Auth.getCurrentUser();
if (currentUser) {
    window.location.replace(Auth.getLandingPath());
}

const DEMO_ACCOUNT = {
    email: 'reysaeka10@gmail.com',
    password: '12345678'
};

// TOGGLE PASSWORD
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

// DEMO ACCOUNT - MANUAL ONLY
function fillDemoCredentials() {
    emailInput.value = DEMO_ACCOUNT.email;
    passwordInput.value = DEMO_ACCOUNT.password;
}

// Akun demo hanya terisi jika tombol ditekan
if (fillDemoButton) {
    fillDemoButton.addEventListener('click', fillDemoCredentials);
}

// FORGOT PASSWORD
if (forgotPasswordLink) {
    forgotPasswordLink.addEventListener('click', function (event) {
        event.preventDefault();

        showMessage(
            'Simulasi: Silakan gunakan akun demo atau daftar akun baru.',
            'info'
        );
    });
}

// LOGIN
if (loginForm) {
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

        const rememberMe = rememberInput
            ? rememberInput.checked
            : false;

        const result = Auth.login(email, password, rememberMe);

        if (!result.success) {
            showMessage(result.message, 'danger');

            loginButton.disabled = false;
            loginButtonText.textContent = 'Masuk Sekarang';

            return;
        }

        showMessage('Login berhasil! Mengalihkan...', 'success');

        setTimeout(() => {
            window.location.replace(Auth.getLandingPath());
        }, 800);
    });
}

// MESSAGE
function showMessage(message, type) {
    loginMessage.textContent = message;
    loginMessage.className = `mt-3 small text-${type}`;
}
