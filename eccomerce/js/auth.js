/* ========================================
   ATWATCH - AUTHENTICATION SIMULATION
   Catatan: Simulasi sisi klien menggunakan LocalStorage,
   bukan autentikasi produksi.
======================================== */

const Auth = {
    getUsers() {
        return window.AtwatchStore.getUsers();
    },

    register(userData) {
        const users = this.getUsers();
        const email = String(userData.email || '').trim().toLowerCase();

        const emailExists = users.some(user => user.email.toLowerCase() === email);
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
        window.AtwatchStore.saveUsers(users);

        return {
            success: true,
            message: 'Registrasi berhasil.'
        };
    },

    login(email, password, rememberMe = false) {
        const users = this.getUsers();
        const cleanEmail = String(email || '').trim().toLowerCase();
        const inputHash = window.AtwatchStore.hashPasswordSync(password);

        const user = users.find(
            u => u.email.toLowerCase() === cleanEmail && u.passwordHash === inputHash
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
            phone: user.phone,
            role: user.role || 'customer',
            rememberMe: Boolean(rememberMe),
            loginAt: new Date().toISOString()
        };

        localStorage.setItem(
            window.AtwatchStore.STORAGE_KEYS.SESSION,
            JSON.stringify(session)
        );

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
            const session = localStorage.getItem(window.AtwatchStore.STORAGE_KEYS.SESSION);
            return session ? JSON.parse(session) : null;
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
    }
};

window.Auth = Auth;
