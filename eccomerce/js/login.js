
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

const rememberInput = document.getElementById('remember');
const forgotPasswordLink = document.getElementById('forgotPasswordLink');
const fillDemoButton = document.getElementById('fillDemoAccount');

const DEMO_ACCOUNT = {
    email: 'reysaeka10@gmail.com',
    password: '12345678'
};
let demoAutofilled = false;

function fillDemoCredentials() {
    emailInput.value = DEMO_ACCOUNT.email;
    passwordInput.value = DEMO_ACCOUNT.password;
    demoAutofilled = true;
}

function handleFirstInputClick() {
    if (demoAutofilled) return;
    if (!emailInput.value && !passwordInput.value) {
        fillDemoCredentials();
    }
}

emailInput.addEventListener('click', handleFirstInputClick);
emailInput.addEventListener('focus', handleFirstInputClick);
passwordInput.addEventListener('click', handleFirstInputClick);
passwordInput.addEventListener('focus', handleFirstInputClick);

if (fillDemoButton) {
    fillDemoButton.addEventListener('click', fillDemoCredentials);
}

if (forgotPasswordLink) {
    forgotPasswordLink.addEventListener('click', function (e) {
        e.preventDefault();
        showMessage('Simulasi: Silakan gunakan akun demo atau daftar akun baru.', 'info');
    });
}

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

    const rememberMe = rememberInput ? rememberInput.checked : false;
    const result = Auth.login(email, password, rememberMe);

    if (!result.success) {

        showMessage(result.message, 'danger');

        loginButton.disabled = false;
        loginButtonText.textContent = 'Masuk Sekarang';

        return;
    }

    const params = new URLSearchParams(window.location.search);
    const redirectTarget = params.get('redirect') || (result.user.role === 'admin' ? 'admin/index.html' : 'index.html');

    showMessage(
        'Login berhasil! Mengalihkan...',
        'success'
    );

    setTimeout(() => {

        window.location.href = redirectTarget;

    }, 800);

});

// MESSAGE
function showMessage(message, type) {

    loginMessage.textContent = message;
    loginMessage.className = `mt-3 small text-${type}`;

}
