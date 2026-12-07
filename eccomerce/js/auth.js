/* ========================================
   ATWATCH - AUTHENTICATION SIMULATION
   Catatan: Simulasi sisi klien menggunakan LocalStorage,
   bukan autentikasi produksi.
======================================== */

const VALID_ROLES = new Set(['admin', 'customer']);

function normalizeEmail(email) {
    return String(email || '').trim().toLowerCase();
}

const Auth = {
    getUsers() {
        return window.AtwatchStore.getUsers();
    },

    register(userData) {
        const users = this.getUsers();
        const email = normalizeEmail(userData.email);

        const emailExists = users.some(user => normalizeEmail(user && user.email) === email);
        if (emailExists) {
            return {
                success: false,
                message: 'Email sudah terdaftar.'
            };
        }

        const newUser = {
            id: Date.now(),
            fullname: String(userData.fullname || '').trim(),
            email: email,
            phone: String(userData.phone || '').trim(),
            passwordHash: window.AtwatchStore.hashPasswordSync(userData.password),
            role: 'customer',
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        if (!window.AtwatchStore.saveUsers(users)) {
            return {
                success: false,
                message: 'Akun gagal disimpan. Silakan coba lagi.'
            };
        }

        return {
            success: true,
            message: 'Registrasi berhasil.'
        };
    },

    login(email, password, rememberMe = false) {
        const users = this.getUsers();
        const cleanEmail = normalizeEmail(email);
        const inputHash = window.AtwatchStore.hashPasswordSync(password);

        const user = users.find(
            u => u && normalizeEmail(u.email) === cleanEmail && u.passwordHash === inputHash
        );

        if (!user) {
            return {
                success: false,
                message: 'Email atau password salah.'
            };
        }

        if (!VALID_ROLES.has(user.role)) {
            return {
                success: false,
                message: 'Role akun tidak valid.'
            };
        }

        const session = {
            id: user.id,
            fullname: user.fullname,
            email: user.email,
            phone: user.phone,
            role: user.role,
            rememberMe: Boolean(rememberMe),
            loginAt: new Date().toISOString()
        };

        try {
            localStorage.setItem(
                window.AtwatchStore.STORAGE_KEYS.SESSION,
                JSON.stringify(session)
            );
        } catch (err) {
            console.error('Gagal menyimpan sesi login:', err);
            return {
                success: false,
                message: 'Sesi login gagal disimpan. Periksa penyimpanan browser Anda.'
            };
        }

        return {
            success: true,
            message: 'Login berhasil.',
            user: session
        };
    },

    logout(redirectUrl = 'login.html') {
        localStorage.removeItem(window.AtwatchStore.STORAGE_KEYS.SESSION);
        window.location.href = redirectUrl;
    },

    getCurrentUser() {
        try {
            const rawSession = localStorage.getItem(window.AtwatchStore.STORAGE_KEYS.SESSION);
            if (!rawSession) return null;

            const session = JSON.parse(rawSession);
            if (!session || typeof session !== 'object' || session.id === undefined || !session.email) {
                return null;
            }

            const users = this.getUsers();
            if (!Array.isArray(users)) return null;

            const user = users.find(candidate => candidate
                && String(candidate.id) === String(session.id)
                && normalizeEmail(candidate.email) === normalizeEmail(session.email));

            if (!user || !VALID_ROLES.has(user.role)) return null;

            return {
                id: user.id,
                fullname: user.fullname,
                email: user.email,
                phone: user.phone,
                role: user.role,
                rememberMe: Boolean(session.rememberMe),
                loginAt: session.loginAt || null
            };
        } catch (err) {
            return null;
        }
    },

    isLoggedIn() {
        return this.getCurrentUser() !== null;
    },

    isAdmin() {
        const user = this.getCurrentUser();
        return Boolean(user && user.role === 'admin');
    },

    isCustomer() {
        const user = this.getCurrentUser();
        return Boolean(user && user.role === 'customer');
    },

    getLandingPath() {
        const user = this.getCurrentUser();
        if (user && user.role === 'admin') return 'admin/index.html';
        if (user && user.role === 'customer') return 'index.html';
        return 'login.html';
    },

    requireAdmin() {
        const user = this.getCurrentUser();
        if (user && user.role === 'admin') return true;

        window.location.replace(user ? '../index.html' : '../login.html');
        return false;
    },

    requireCustomer() {
        const user = this.getCurrentUser();
        if (user && user.role === 'customer') return true;

        window.location.replace(user ? 'admin/index.html' : 'login.html');
        return false;
    }
};

window.Auth = Auth;

const currentPath = window.location.pathname.replace(/\\/g, '/');
if (!currentPath.includes('/admin/') && Auth.isAdmin()) {
    window.location.replace('admin/index.html');
}
