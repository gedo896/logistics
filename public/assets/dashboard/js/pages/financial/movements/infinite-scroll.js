(function () {
    'use strict';
    const rows = document.getElementById('movements-rows');
    const sentinel = document.getElementById('movements-sentinel');
    const more = document.getElementById('movements-more');
    const status = document.getElementById('movements-status');
    if (!rows || !sentinel || !more || !status) return;
    let next = rows.dataset.nextUrl, busy = false, failed = false, observer;
    const seen = new Set([...rows.querySelectorAll('[data-movement-id]')].map(row => row.dataset.movementId));
    async function loadMore() {
        if (!next || busy) return;
        busy = true; failed = false; more.disabled = true; status.textContent = sentinel.dataset.loading;
        try {
            const url = new URL(next, location.href);
            if (url.origin !== location.origin) throw new Error('Invalid URL');
            const response = await fetch(url, {credentials: 'same-origin', cache: 'no-store', headers: {'X-Movements-Partial': 'rows'}});
            if (!response.ok || response.redirected) throw new Error('Invalid response');
            const doc = new DOMParser().parseFromString('<table>' + await response.text() + '</table>', 'text/html');
            const incoming = doc.getElementById('movements-rows');
            if (!incoming) throw new Error('Missing rows');
            const following = incoming.dataset.nextUrl;
            if (following && new URL(following, location.href).origin !== location.origin) throw new Error('Invalid next URL');
            if (following && new URL(following, location.href).href === url.href) throw new Error('Repeated cursor');
            const fragment = document.createDocumentFragment();
            incoming.querySelectorAll('[data-movement-id]').forEach(row => {
                if (seen.has(row.dataset.movementId)) return;
                seen.add(row.dataset.movementId); fragment.appendChild(document.importNode(row, true));
            });
            rows.appendChild(fragment); next = following;
            document.getElementById('movements-loaded').textContent = seen.size;
            document.getElementById('movements-more-wrap').style.display = next ? '' : 'none'; status.textContent = '';
            if (!next) observer?.disconnect();
        } catch (error) { failed = true; status.textContent = sentinel.dataset.error; console.error(error); }
        finally { busy = false; more.disabled = false; if (!failed && next && observer) { observer.unobserve(sentinel); observer.observe(sentinel); } }
    }
    more.addEventListener('click', loadMore);
    if (next && 'IntersectionObserver' in window) {
        observer = new IntersectionObserver(entries => { if (!failed && entries.some(entry => entry.isIntersecting)) loadMore(); }, {rootMargin: '250px 0px'});
        observer.observe(sentinel);
    }
})();
