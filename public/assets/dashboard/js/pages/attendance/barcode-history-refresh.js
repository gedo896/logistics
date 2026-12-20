/**
 * Refresh only the barcode attendance history; do not reload the document.
 * Uses the existing tenant/branch-scoped JSON endpoint and server-rendered rows.
 */
(() => {
    'use strict';

    const button = document.getElementById('barcode_history_refresh');
    const body = document.getElementById('barcode_history_body');
    const wrapper = body?.closest('.attendance-history-table-wrapper');
    const error = document.getElementById('barcode_history_refresh_error');
    const endpoint = window.memberAccessConfig?.urls?.barcodeHistory;

    if (!button || !body || !endpoint) return;

    let controller = null;
    let requestVersion = 0;

    const fields = {
        currently_inside: 'access_stat_currently_inside',
        check_ins_today: 'access_stat_check_ins_today',
        check_outs_today: 'access_stat_check_outs_today',
        qr_operations_today: 'access_stat_qr_operations_today',
    };

    function setLoading(loading) {
        button.disabled = loading;
        button.setAttribute('aria-busy', String(loading));
        if (wrapper) wrapper.setAttribute('aria-busy', String(loading));
    }

    function showError(message) {
        if (!error) return;
        error.textContent = message;
        error.hidden = false;
    }

    function updateStats(stats) {
        if (!stats || typeof stats !== 'object') return;
        Object.entries(fields).forEach(([field, id]) => {
            const element = document.getElementById(id);
            if (element && stats[field] !== undefined && stats[field] !== null) {
                element.textContent = String(stats[field]);
            }
        });
    }

    function applyRows(html) {
        // The server response is <tbody>...</tbody>; parse in a table context.
        const doc = new DOMParser().parseFromString(`<table>${html}</table>`, 'text/html');
        const newBody = doc.querySelector('tbody');
        if (!newBody) throw new Error('Invalid attendance history response');

        const fragment = document.createDocumentFragment();
        Array.from(newBody.children).forEach((row) => {
            fragment.appendChild(document.importNode(row, true));
        });
        body.replaceChildren(fragment);
    }

    async function refreshHistory() {
        if (controller) controller.abort();
        controller = new AbortController();
        const version = ++requestVersion;
        setLoading(true);
        if (error) error.hidden = true;

        try {
            const url = new URL(endpoint, window.location.href);
            url.searchParams.set('_refresh', String(version));
            const response = await fetch(url, {
                method: 'GET',
                credentials: 'same-origin',
                cache: 'no-store',
                headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
                signal: controller.signal,
            });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data = await response.json();
            if (typeof data.html !== 'string') throw new Error('Missing attendance rows');
            if (version !== requestVersion) return;

            applyRows(data.html);
            updateStats(data.stats);

            // Existing attendance click handlers are delegated to the history area.
            document.dispatchEvent(new CustomEvent('barcode-history:refreshed', {
                detail: { count: data.count ?? 0 },
            }));
        } catch (e) {
            if (e.name !== 'AbortError' && version === requestVersion) {
                showError('تعذر تحديث سجل الحضور. حاول مرة أخرى.');
            }
        } finally {
            if (version === requestVersion) {
                controller = null;
                setLoading(false);
            }
        }
    }

    // Capture before the legacy refresh listener to avoid duplicate requests.
    button.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopImmediatePropagation();
        void refreshHistory();
    }, { capture: true });
})();
