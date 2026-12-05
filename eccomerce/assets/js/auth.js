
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
