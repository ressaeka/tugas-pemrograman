/* ========================================
   ATWATCH - LIGHTWEIGHT SAME-SHELL ROUTER
======================================== */

(function (global) {
    'use strict';

    const appBase = new URL('../', document.currentScript.src);
    const initializers = new Map();
    const restorers = new Map();
    const pageStates = new Map();
    let activeEntryId = '';
    let activeRequest = null;
    let navigationSequence = 0;
    let scrollSaveScheduled = false;

    if ('scrollRestoration' in global.history) {
        global.history.scrollRestoration = 'manual';
    }

    function createEntryId() {
        return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
    }

    function getContentRoot() {
        return document.getElementById('spa-content');
    }

    function getPageState(entryId = activeEntryId) {
        return pageStates.get(entryId) || null;
    }

    function capturePageState() {
        const root = getContentRoot();
        if (!root) return null;

        const controls = Array.from(root.querySelectorAll('input, select, textarea'))
            .filter(control => control.type !== 'password' && control.type !== 'file')
            .map((control, index) => ({
                id: control.id || '',
                index,
                value: control.value,
                checked: 'checked' in control ? control.checked : undefined
            }));

        const catalogGrid = root.querySelector('#catalogGrid');
        return {
            controls,
            visibleProductCount: catalogGrid ? catalogGrid.children.length : 0,
            visibleModals: Array.from(root.querySelectorAll('.modal.show'))
                .map(modal => modal.id)
        };
    }

    function saveActivePageState() {
        if (!activeEntryId) return;
        const state = capturePageState();
        pageStates.delete(activeEntryId);
        pageStates.set(activeEntryId, state);

        while (pageStates.size > 20) {
            const oldestId = pageStates.keys().next().value;
            if (oldestId === activeEntryId) break;
            pageStates.delete(oldestId);
        }
    }

    function restorePageState(state) {
        const root = getContentRoot();
        if (!root || !state || !Array.isArray(state.controls)) return;

        const controls = Array.from(root.querySelectorAll('input, select, textarea'));
        const resolveControl = saved => (saved.id && controls.find(item => item.id === saved.id))
            || controls[saved.index];

        state.controls.forEach(saved => {
            const control = resolveControl(saved);
            if (!control || control.type === 'password' || control.type === 'file') return;
            control.value = saved.value;
            if (typeof saved.checked === 'boolean' && 'checked' in control) {
                control.checked = saved.checked;
            }
        });

        state.controls.forEach(saved => {
            const control = resolveControl(saved);
            if (!control) return;
            const eventName = control.tagName === 'SELECT'
                || control.type === 'checkbox'
                || control.type === 'radio'
                ? 'change'
                : 'input';
            control.dispatchEvent(new Event(eventName, { bubbles: true }));
        });

        if (global.bootstrap && global.bootstrap.Modal && Array.isArray(state.visibleModals)) {
            state.visibleModals.forEach(id => {
                const modal = root.querySelector(`#${id}`);
                if (modal) global.bootstrap.Modal.getOrCreateInstance(modal).show();
            });
        }
    }

    async function closeOpenModals(root) {
        if (!global.bootstrap || !global.bootstrap.Modal) return;
        const openModals = Array.from(root.querySelectorAll('.modal.show'));
        if (openModals.length === 0) return;

        await Promise.all(openModals.map(modal => new Promise(resolve => {
            const instance = global.bootstrap.Modal.getInstance(modal);
            if (!instance) {
                resolve();
                return;
            }
            modal.addEventListener('hidden.bs.modal', resolve, { once: true });
            instance.hide();
            global.setTimeout(resolve, 400);
        })));
    }

    function updateBodyMetadata(targetBody) {
        document.body.className = targetBody.className;
        ['spaShell', 'spaPage', 'spaScript', 'adminPage'].forEach(key => {
            if (targetBody.dataset[key]) {
                document.body.dataset[key] = targetBody.dataset[key];
            } else {
                delete document.body.dataset[key];
            }
        });
    }

    function getAllowedDestination(url) {
        const adminPath = new URL('admin/', appBase).pathname;
        const isAdminPath = url.pathname.startsWith(adminPath);
        const user = global.Auth ? global.Auth.getCurrentUser() : null;

        if (isAdminPath && (!user || user.role !== 'admin')) {
            return user ? new URL('index.html', appBase) : new URL('login.html', appBase);
        }
        if (!isAdminPath && user && user.role === 'admin') {
            return new URL('admin/index.html', appBase);
        }
        return url;
    }

    function isInApp(url) {
        return url.origin === appBase.origin
            && url.pathname.startsWith(appBase.pathname)
            && url.pathname.toLowerCase().endsWith('.html');
    }

    function shouldHandleLink(event, anchor) {
        if (event.defaultPrevented || event.button !== 0
            || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
            || anchor.hasAttribute('download')
            || (anchor.target && anchor.target !== '_self')
            || anchor.relList.contains('external')) {
            return false;
        }

        const url = new URL(anchor.href, global.location.href);
        if (!isInApp(url) || url.href === global.location.href) return false;
        if (/\/(login|register)\.html$/i.test(url.pathname)) return false;
        return !(url.pathname === global.location.pathname
            && url.search === global.location.search
            && url.hash);
    }

    async function ensureInitializer(pageName, scriptPath) {
        if (initializers.has(pageName)) return;
        if (!scriptPath) throw new Error(`Skrip untuk halaman "${pageName}" tidak tersedia.`);

        const scriptUrl = new URL(scriptPath, appBase);
        if (scriptUrl.origin !== appBase.origin || !scriptUrl.pathname.startsWith(appBase.pathname)) {
            throw new Error('Lokasi skrip halaman berada di luar aplikasi Atwatch.');
        }

        await new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = scriptUrl.href;
            script.async = true;
            script.onload = resolve;
            script.onerror = () => reject(new Error(`Gagal memuat skrip halaman ${scriptUrl.pathname}.`));
            document.head.appendChild(script);
        });

        if (!initializers.has(pageName)) {
            throw new Error(`Skrip halaman "${pageName}" tidak mendaftarkan initializer.`);
        }
    }

    function showNavigationError(error) {
        console.error('[AtwatchRouter] Navigasi gagal:', error);
        if (global.AtwatchUI) {
            global.AtwatchUI.showToast('Halaman gagal dimuat. Silakan coba lagi.', 'danger');
        }
    }

    function saveCurrentHistoryState() {
        saveActivePageState();
        const currentState = global.history.state || {};
        if (activeEntryId) {
            global.history.replaceState({
                ...currentState,
                atwatchEntryId: activeEntryId,
                scrollY: global.scrollY
            }, '', global.location.href);
        }
    }

    async function navigate(destination, options = {}) {
        let url;
        try {
            url = new URL(destination, global.location.href);
        } catch (error) {
            global.location.assign(destination);
            return;
        }
        if (!isInApp(url)) {
            global.location.assign(url.href);
            return;
        }

        const allowedUrl = getAllowedDestination(url);
        if (allowedUrl.href !== url.href) {
            if (!isInApp(allowedUrl)
                || /\/(login|register)\.html$/i.test(allowedUrl.pathname)) {
                global.location.assign(allowedUrl.href);
                return;
            }
            url = allowedUrl;
            options = { ...options, replace: true };
        }

        const requestId = ++navigationSequence;
        if (activeRequest) activeRequest.abort();
        activeRequest = new AbortController();

        const root = getContentRoot();
        if (!root) {
            global.location.assign(url.href);
            return;
        }
        root.setAttribute('aria-busy', 'true');

        let targetDocument;
        try {
            const response = await global.fetch(url.href, {
                credentials: 'same-origin',
                signal: activeRequest.signal
            });
            if (!response.ok) {
                throw new Error(`HTTP ${response.status} saat memuat ${url.pathname}.`);
            }
            targetDocument = new DOMParser().parseFromString(await response.text(), 'text/html');
        } catch (error) {
            if (error.name === 'AbortError') return;
            root.removeAttribute('aria-busy');
            showNavigationError(error);
            return;
        }

        if (requestId !== navigationSequence) return;

        const targetRoot = targetDocument.getElementById('spa-content');
        const targetShell = targetDocument.body.dataset.spaShell;
        const pageName = targetDocument.body.dataset.spaPage;
        if (!targetRoot || !targetShell || targetShell !== document.body.dataset.spaShell || !pageName) {
            global.location.assign(url.href);
            return;
        }

        try {
            await ensureInitializer(pageName, targetDocument.body.dataset.spaScript);
        } catch (error) {
            root.removeAttribute('aria-busy');
            showNavigationError(error);
            return;
        }
        if (requestId !== navigationSequence) return;

        const targetEntryId = options.entryId || createEntryId();
        const targetState = getPageState(targetEntryId);
        const previous = {
            className: document.body.className,
            dataset: { ...document.body.dataset },
            title: document.title,
            url: global.location.href,
            historyState: global.history.state,
            entryId: activeEntryId
        };

        if (!options.popstate) saveCurrentHistoryState();
        await closeOpenModals(root);
        if (requestId !== navigationSequence) return;
        const previousContent = document.createDocumentFragment();
        while (root.firstChild) previousContent.appendChild(root.firstChild);

        root.classList.remove('show');
        void root.offsetWidth;
        root.innerHTML = targetRoot.innerHTML;
        updateBodyMetadata(targetDocument.body);
        document.title = targetDocument.title;
        activeEntryId = targetEntryId;

        if (options.popstate) {
            const state = global.history.state || {};
            global.history.replaceState({ ...state, atwatchEntryId: targetEntryId }, '', url.href);
        } else if (options.replace) {
            global.history.replaceState({ atwatchEntryId: targetEntryId }, '', url.href);
        } else {
            global.history.pushState({ atwatchEntryId: targetEntryId }, '', url.href);
        }

        try {
            await initializers.get(pageName)(targetState);
            if (targetState) {
                restorePageState(targetState);
                const restorePage = restorers.get(pageName);
                if (restorePage) await restorePage(targetState);
            }
        } catch (error) {
            root.replaceChildren(previousContent);
            root.classList.add('show');
            document.body.className = previous.className;
            Object.keys(document.body.dataset).forEach(key => delete document.body.dataset[key]);
            Object.assign(document.body.dataset, previous.dataset);
            document.title = previous.title;
            activeEntryId = previous.entryId;
            global.history.replaceState(previous.historyState, '', previous.url);
            root.removeAttribute('aria-busy');
            showNavigationError(error);
            return;
        }

        root.classList.add('show');
        root.removeAttribute('aria-busy');

        if (options.popstate) {
            global.scrollTo(0, Math.max(0, Number(options.scrollY) || 0));
        } else if (url.hash) {
            const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
            if (target) target.scrollIntoView();
            else global.scrollTo(0, 0);
        } else {
            global.scrollTo(0, 0);
        }

        const navCollapse = document.getElementById('atwatchNavbar');
        const collapseInstance = navCollapse && global.bootstrap
            ? global.bootstrap.Collapse.getInstance(navCollapse)
            : null;
        if (collapseInstance) collapseInstance.hide();
    }

    function handleDocumentClick(event) {
        const target = event.target instanceof Element ? event.target : event.target.parentElement;
        const anchor = target && target.closest('a[href]');
        if (!anchor || !shouldHandleLink(event, anchor)) return;
        event.preventDefault();
        navigate(anchor.href);
    }

    function handlePopState(event) {
        const state = event.state || {};
        navigate(global.location.href, {
            popstate: true,
            entryId: state.atwatchEntryId || createEntryId(),
            scrollY: state.scrollY
        });
    }

    function persistFormState() {
        saveActivePageState();
    }

    function persistScrollState() {
        if (scrollSaveScheduled) return;
        scrollSaveScheduled = true;
        global.requestAnimationFrame(() => {
            scrollSaveScheduled = false;
            const state = global.history.state || {};
            if (!state.atwatchEntryId) return;
            global.history.replaceState({
                ...state,
                atwatchEntryId: activeEntryId,
                scrollY: global.scrollY
            }, '', global.location.href);
        });
    }

    function initializeCurrentPage() {
        const root = getContentRoot();
        const pageName = document.body.dataset.spaPage;
        const state = global.history.state || {};
        activeEntryId = state.atwatchEntryId || createEntryId();
        global.history.replaceState({
            ...state,
            atwatchEntryId: activeEntryId
        }, '', global.location.href);

        if (!root || !pageName) return;
        const initialize = initializers.get(pageName);
        if (!initialize) {
            ensureInitializer(pageName, document.body.dataset.spaScript)
                .then(() => initializers.get(pageName)())
                .catch(showNavigationError);
            return;
        }
        Promise.resolve(initialize()).catch(showNavigationError);
    }

    global.AtwatchRouter = {
        registerPage(pageName, initialize, restore) {
            if (typeof initialize !== 'function') {
                throw new TypeError(`Initializer halaman "${pageName}" harus berupa fungsi.`);
            }
            initializers.set(pageName, initialize);
            if (typeof restore === 'function') restorers.set(pageName, restore);
        },
        getPageState,
        navigate
    };

    document.addEventListener('click', handleDocumentClick);
    document.addEventListener('input', persistFormState);
    document.addEventListener('change', persistFormState);
    document.addEventListener('shown.bs.modal', persistFormState);
    document.addEventListener('hidden.bs.modal', persistFormState);
    global.addEventListener('popstate', handlePopState);
    global.addEventListener('scroll', persistScrollState, { passive: true });
    document.addEventListener('DOMContentLoaded', initializeCurrentPage, { once: true });
})(window);
