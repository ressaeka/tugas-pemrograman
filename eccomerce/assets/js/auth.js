
/* ========================================
   ATWATCH - AUTHENTICATION
======================================== */

const Auth = {

    // GET USERS
    getUsers() {
        return JSON.parse(
            localStorage.getItem('atwatch_users') || '[]'
        );
    },

    // REGISTER
    register(userData) {

        const users = this.getUsers();

        const emailExists = users.some(
            user => user.email === userData.email
        );

        if (emailExists) {
            return {
                success: false,
                message: 'Email sudah terdaftar.'
            };
        }

        const newUser = {
            id: Date.now(),
            fullname: userData.fullname,
            email: userData.email,
            phone: userData.phone,
            password: userData.password,
            createdAt: new Date().toISOString()
        };

        users.push(newUser);

        localStorage.setItem(
            'atwatch_users',
            JSON.stringify(users)
        );

        return {
            success: true,
            message: 'Registrasi berhasil.'
        };
    },

    // LOGIN
    login(email, password) {

        const users = this.getUsers();

        const user = users.find(
            user =>
                user.email === email &&
                user.password === password
        );

        if (!user) {
            return {
                success: false,
                message: 'Email atau password salah.'
            };
        }

        const session = {
            id: user.id,
            fullname: user.fullname,
            email: user.email,
            phone: user.phone
        };

        localStorage.setItem(
            'atwatch_session',
            JSON.stringify(session)
        );

        return {
            success: true,
            message: 'Login berhasil.',
            user: session
        };
    },

    // LOGOUT
    logout() {

        localStorage.removeItem('atwatch_session');

        window.location.href = 'login.html';
    },

    // CURRENT USER
    getCurrentUser() {

        const session = localStorage.getItem(
            'atwatch_session'
        );

        return session ? JSON.parse(session) : null;
    },

    // CHECK LOGIN
    isLoggedIn() {

        return this.getCurrentUser() !== null;
    }

};
/* ========================================
   1. TOGGLE PASSWORD
======================================== */

const togglePassword = document.getElementById('togglePassword');
const passwordInput = document.getElementById('password');
const passwordIcon = document.getElementById('passwordIcon');

togglePassword.addEventListener('click', function () {
    const isPassword = passwordInput.type === 'password';

    passwordInput.type = isPassword ? 'text' : 'password';

    passwordIcon.classList.toggle('bi-eye');
    passwordIcon.classList.toggle('bi-eye-slash');

    togglePassword.setAttribute(
        'aria-label',
        isPassword ? 'Sembunyikan password' : 'Tampilkan password'
    );
});


/* ========================================
   2. LOGIN FORM
======================================== */

const loginForm = document.getElementById('loginForm');
const loginMessage = document.getElementById('loginMessage');

loginForm.addEventListener('submit', function (event) {
    event.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = passwordInput.value;

    if (!email || !password) {
        loginMessage.textContent = 'Email dan password wajib diisi.';
        loginMessage.className = 'mt-3 small text-danger';
        return;
    }

    loginMessage.textContent =
        'Form berhasil divalidasi. Sistem autentikasi belum dihubungkan.';
    loginMessage.className = 'mt-3 small text-success';
});
