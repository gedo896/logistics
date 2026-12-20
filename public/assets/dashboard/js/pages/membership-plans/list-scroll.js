(() => {
    'use strict';

    const root = document.querySelector('[data-plan-catalog]');
    if (!root) return;

    const tabs = Array.from(root.querySelectorAll('[data-plan-scope]'));
    const rows = document.getElementById('membership-plan-rows');
    const wrapper = document.getElementById('plan-table-wrapper');
    const empty = document.getElementById('plan-catalog-empty');
    const results = document.getElementById('plan-catalog-results');
    const footer = document.getElementById('plan-scroll-footer');
    const button = document.getElementById('plan-load-more');
    const status = document.getElementById('plan-scroll-status');
    const catalogStatus = document.getElementById('plan-catalog-status');
    const count = document.getElementById('plan-loaded');
    const total = document.getElementById('plan-scroll-total');
    const heading = root.querySelector('[data-plan-catalog-title]');
    const headlineTotal = root.querySelector('[data-plan-catalog-total]');
    const breadcrumb = document.querySelector('[data-plan-catalog-breadcrumb]');
    const create = root.querySelector('[data-plan-catalog-create]');

    if (!rows || !wrapper || !empty || !results || !footer || !button || !status ||
        !catalogStatus || !count || !total || !heading || !headlineTotal || !tabs.length) return;

    let activeTab = tabs.find(tab => tab.getAttribute('aria-current') === 'page');
    if (!activeTab) return;

    let seen = collectIds();
    let generation = 0;
    let controller = null;
    let switching = false;
    let loadingMore = false;

    const observer = 'IntersectionObserver' in window
        ? new IntersectionObserver(entries => {
            if (entries.some(entry => entry.isIntersecting)) loadMore();
        }, { rootMargin: '160px' })
        : null;

    function collectIds() {
        return new Set(Array.from(rows.children, row => row.dataset.planId).filter(Boolean));
    }

    function syncPagination(observe = true) {
        const hasRows = seen.size > 0;
        const hasNext = Boolean(rows.dataset.nextUrl);
        wrapper.hidden = !hasRows;
        empty.hidden = hasRows;
        footer.hidden = !hasRows;
        button.hidden = !hasNext;
        button.disabled = switching || loadingMore;
        count.textContent = String(seen.size);
        total.textContent = rows.dataset.total;
        headlineTotal.textContent = rows.dataset.total;
        status.textContent = hasRows && !hasNext ? footer.dataset.complete : '';
        observer?.disconnect();
        if (observe && hasRows && hasNext && !switching && !loadingMore) observer?.observe(footer);
    }

    function setCatalogStatus(message = '', error = false) {
        catalogStatus.textContent = message;
        catalogStatus.dataset.error = String(error);
    }

    async function fetchRows(href, scope, signal) {
        const url = new URL(href, location.href);
        if (url.origin !== location.origin) throw new Error('Invalid catalog URL');
        url.searchParams.set('partial', '1');

        const response = await fetch(url, {
            headers: { 'X-Requested-With': 'XMLHttpRequest', 'Accept': 'text/html' },
            credentials: 'same-origin',
            signal,
        });
        if (!response.ok || response.redirected) throw new Error('Catalog request failed');

        const table = document.createElement('table');
        table.innerHTML = await response.text();
        const next = table.querySelector('tbody#membership-plan-rows');
        if (!next || next.dataset.scope !== scope || !/^\d+$/.test(next.dataset.total || '')) {
            throw new Error('Invalid catalog response');
        }
        return next;
    }

    function updateActiveTab(tab) {
        for (const candidate of tabs) {
            if (candidate === tab) candidate.setAttribute('aria-current', 'page');
            else candidate.removeAttribute('aria-current');
        }
        activeTab = tab;
        heading.textContent = tab.dataset.planTitle;
        if (breadcrumb) breadcrumb.textContent = tab.dataset.planTitle;
        document.title = tab.dataset.planTitle;
        if (create) create.href = tab.dataset.createUrl;
    }

    async function switchTab(tab) {
        if (tab === activeTab && !switching) return;

        const requestGeneration = ++generation;
        controller?.abort();
        observer?.disconnect();
        controller = null;
        loadingMore = false;
        switching = false;
        results.setAttribute('aria-busy', 'false');
        setCatalogStatus();

        // Selecting the displayed tab cancels an in-flight switch.
        if (tab === activeTab) {
            syncPagination();
            return;
        }

        switching = true;
        const requestController = new AbortController();
        controller = requestController;
        results.setAttribute('aria-busy', 'true');
        button.disabled = true;
        status.textContent = '';
        setCatalogStatus(footer.dataset.loading);

        try {
            const next = await fetchRows(tab.href, tab.dataset.planScope, requestController.signal);
            if (requestGeneration !== generation) return;

            rows.replaceChildren(...Array.from(next.children));
            rows.dataset.nextUrl = next.dataset.nextUrl || '';
            rows.dataset.total = next.dataset.total;
            rows.dataset.scope = next.dataset.scope;
            seen = collectIds();

            updateActiveTab(tab);
            setCatalogStatus();
        } catch (error) {
            if (requestGeneration !== generation || error.name === 'AbortError') return;
            // Keep the displayed category and its create link unchanged on failure.
            setCatalogStatus(footer.dataset.error, true);
        } finally {
            if (requestGeneration === generation) {
                switching = false;
                controller = null;
                results.setAttribute('aria-busy', 'false');
                syncPagination();
            }
        }
    }

    async function loadMore() {
        if (switching || loadingMore || !rows.dataset.nextUrl) return;

        const requestGeneration = generation;
        const requestController = new AbortController();
        controller = requestController;
        loadingMore = true;
        observer?.disconnect();
        button.disabled = true;
        status.textContent = footer.dataset.loading;
        let failed = false;

        try {
            const next = await fetchRows(rows.dataset.nextUrl, activeTab.dataset.planScope, requestController.signal);
            if (requestGeneration !== generation) return;
            for (const row of Array.from(next.children)) {
                if (!row.dataset.planId || seen.has(row.dataset.planId)) continue;
                seen.add(row.dataset.planId);
                rows.append(row);
            }
            rows.dataset.nextUrl = next.dataset.nextUrl || '';
            rows.dataset.total = next.dataset.total;
        } catch (error) {
            if (requestGeneration !== generation || error.name === 'AbortError') return;
            failed = true;
        } finally {
            if (requestGeneration === generation) {
                loadingMore = false;
                controller = null;
                syncPagination(!failed);
                if (failed) status.textContent = footer.dataset.error;
            }
        }
    }

    for (const tab of tabs) {
        tab.addEventListener('click', event => {
            // Keep ordinary link behavior for open-in-new-tab and disabled JavaScript.
            if (event.defaultPrevented || event.button !== 0 || event.ctrlKey ||
                event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            switchTab(tab);
        });
    }
    button.addEventListener('click', loadMore);
    syncPagination();

    document.addEventListener('click', event => {
        const service = event.target.closest('[data-services-modal-trigger]');
        if (service && rows.contains(service)) {
            const template = document.getElementById(service.dataset.templateId);
            const dialog = document.getElementById('plan-services-dialog');
            if (!template || !dialog) return;
            document.getElementById('plan-services-name').textContent = service.dataset.planName || '';
            document.getElementById('plan-services-body').replaceChildren(template.content.cloneNode(true));
            dialog.showModal();
            return;
        }
        const remove = event.target.closest('.table-action-delete');
        if (remove && rows.contains(remove)) {
            const dialog = document.getElementById('plan-delete-dialog');
            if (!dialog) return;
            const url = new URL(remove.dataset.url, location.href);
            if (url.origin !== location.origin) return;
            document.getElementById('plan-delete-form').action = url.href;
            document.getElementById('plan-delete-name').textContent = remove.closest('tr').querySelector('.plan-cell-name').textContent.trim();
            dialog.showModal();
            return;
        }
        const close = event.target.closest('[data-plan-dialog-close]');
        if (close) close.closest('dialog')?.close();
    });
})();
