(() => {
    const rows = document.getElementById('leads-rows');
    const next = document.getElementById('leads-next');
    const footer = document.getElementById('leads-scroll-footer');
    const loading = document.getElementById('leads-loading');
    if (!rows || !next || !footer || !loading || !next.hasAttribute('href')) return;
    let busy = false;
    let failed = false;
    let observer;
    const seen = new Set([...rows.querySelectorAll('[data-lead-id]')].map(row => row.dataset.leadId));
    const load = async () => {
        if (busy || !next.hasAttribute('href')) return;
        busy = true;
        failed = false;
        next.hidden = true;
        loading.hidden = false;
        const url = next.href;
        try {
            const response = await fetch(url, {credentials: 'same-origin', headers: {'X-Leads-Fragment': '1'}});
            if (!response.ok || response.redirected) throw new Error('Unable to load leads');
            const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
            const incoming = doc.getElementById('leads-rows');
            const following = doc.getElementById('leads-next');
            if (!incoming || !following) throw new Error('Invalid response');
            const href = following.getAttribute('href');
            if (href && new URL(href, url).href === url) throw new Error('Repeated page');
            incoming.querySelectorAll('[data-lead-id]').forEach(row => {
                if (!seen.has(row.dataset.leadId)) {
                    rows.append(document.importNode(row, true));
                    seen.add(row.dataset.leadId);
                }
            });
            if (href) next.href = new URL(href, url).href;
            else { next.removeAttribute('href'); footer.hidden = true; observer?.disconnect(); }
            next.textContent = next.dataset.next;
        } catch (error) {
            failed = true;
            next.textContent = next.dataset.retry;
        } finally {
            busy = false;
            loading.hidden = true;
            next.hidden = false;
            if (!failed && next.hasAttribute('href') && observer) {
                observer.unobserve(footer);
                observer.observe(footer);
            }
        }
    };
    next.addEventListener('click', event => { event.preventDefault(); load(); });
    if ('IntersectionObserver' in window) {
        observer = new IntersectionObserver(entries => {
            if (!failed && entries.some(entry => entry.isIntersecting)) load();
        }, {rootMargin: '250px'});
        observer.observe(footer);
    }
})();
