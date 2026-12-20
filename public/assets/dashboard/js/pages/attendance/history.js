(function () {
    'use strict';

    function init() {
        const rows = document.getElementById('attendance-history-rows');
        const sentinel = document.getElementById('attendance-history-sentinel');
        const more = document.getElementById('attendance-history-more');
        const status = document.getElementById('attendance-history-status');
        const dialog = document.getElementById('attendance-history-dialog');
        const content = document.getElementById('attendance-detail-content');
        if (!rows || !sentinel || !more || !status || !dialog || !content) return;

        const photoDialog = document.getElementById('attendance-photo-dialog');
        const photoImage = document.getElementById('attendance-photo-image');
        let photoTrigger;

        if (photoDialog && photoImage) {
            document.addEventListener('click', function (event) {
                const button = event.target.closest('.js-attendance-photo');
                if (!button || !button.dataset.photoUrl || photoDialog.open) return;
                photoTrigger = button;
                photoImage.src = button.dataset.photoUrl;
                photoImage.alt = button.dataset.photoName || '';
                photoDialog.showModal();
            });
            photoDialog.addEventListener('click', function (event) {
                if (event.target !== photoDialog) return;
                const rect = photoDialog.getBoundingClientRect();
                if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) photoDialog.close();
            });
            photoDialog.addEventListener('close', function () {
                photoImage.removeAttribute('src');
                photoImage.alt = '';
                if (photoTrigger && photoTrigger.isConnected) photoTrigger.focus();
                photoTrigger = null;
            });
        }

        let nextUrl = rows.dataset.nextUrl;
        let loading = false;
        let failed = false;
        let observer;
        let trigger;
        const seen = new Set(Array.from(rows.querySelectorAll('[data-attendance-id]'), row => row.dataset.attendanceId));

        const loadMore = async function () {
            if (!nextUrl || loading) return;
            loading = true;
            failed = false;
            more.disabled = true;
            status.textContent = sentinel.dataset.loading;

            try {
                const url = new URL(nextUrl, location.href);
                if (url.origin !== location.origin) throw new Error('Invalid pagination URL');
                const response = await fetch(url.href, {
                    credentials: 'same-origin',
                    headers: { 'X-Attendance-Partial': 'rows' },
                    cache: 'no-store'
                });
                if (!response.ok || response.redirected) throw new Error('Invalid attendance response');
                const doc = new DOMParser().parseFromString('<table>' + await response.text() + '</table>', 'text/html');
                const incoming = doc.getElementById('attendance-history-rows');
                if (!incoming) throw new Error('Attendance rows missing');
                const followingUrl = incoming.dataset.nextUrl;
                if (followingUrl && new URL(followingUrl, location.href).href === url.href) throw new Error('Repeated cursor');
                const fragment = document.createDocumentFragment();
                incoming.querySelectorAll('tr[data-attendance-id]').forEach(function (row) {
                    if (seen.has(row.dataset.attendanceId)) return;
                    seen.add(row.dataset.attendanceId);
                    fragment.appendChild(document.importNode(row, true));
                });
                rows.appendChild(fragment);
                nextUrl = followingUrl;
                document.querySelectorAll('.js-attendance-count').forEach(el => { el.textContent = seen.size; });
                status.textContent = nextUrl ? '' : sentinel.dataset.complete;
                more.hidden = !nextUrl;
                if (!nextUrl && observer) observer.disconnect();
            } catch (error) {
                failed = true;
                status.textContent = sentinel.dataset.error;
                console.error(error);
            } finally {
                loading = false;
                more.disabled = false;
                if (!failed && nextUrl && observer && sentinel.getBoundingClientRect().top < window.innerHeight + 250) {
                    observer.unobserve(sentinel);
                    observer.observe(sentinel);
                }
            }
        };

        more.addEventListener('click', loadMore);
        if (nextUrl && 'IntersectionObserver' in window) {
            observer = new IntersectionObserver(entries => {
                if (!failed && entries.some(entry => entry.isIntersecting)) loadMore();
            }, { rootMargin: '250px 0px' });
            observer.observe(sentinel);
        }

        rows.addEventListener('click', function (event) {
            const button = event.target.closest('.js-attendance-details');
            if (!button) return;
            const template = button.parentElement.querySelector('.js-attendance-details-content');
            if (!template) return;
            trigger = button;
            content.replaceChildren(template.content.cloneNode(true));
            dialog.showModal();
        });
        dialog.addEventListener('close', function () {
            content.replaceChildren();
            if (trigger) trigger.focus();
        });
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
    else init();
})();
