(function () {
    'use strict';

    function init() {
        const root = document.querySelector('.app-report-center');
        if (!root || root.dataset.tabsBound === '1') return;

        const form = root.querySelector('[data-report-search]');
        const tabs = Array.from(root.querySelectorAll('[data-report-tab]'));
        const items = Array.from(root.querySelectorAll('[data-report-item]'));
        const results = root.querySelector('[data-report-results]');
        const count = root.querySelector('[data-report-count]');
        const empty = root.querySelector('[data-report-empty]');
        const clear = root.querySelector('[data-report-clear]');
        if (!form || !tabs.length || !results || !count || !empty || !clear) return;

        const input = form.elements.namedItem('q');
        const tabInput = form.elements.namedItem('tab');
        if (!input || !tabInput) return;
        root.dataset.tabsBound = '1';

        const validTab = key => tabs.some(tab => tab.dataset.reportTab === key);
        const normalize = value => value.trim().toLocaleLowerCase();
        let active = validTab(tabInput.value) ? tabInput.value : tabs[0].dataset.reportTab;

        function render() {
            const query = normalize(input.value);
            let visible = 0;
            items.forEach(item => {
                const text = normalize(item.textContent + ' ' + item.dataset.categoryLabel);
                const show = query ? text.includes(query) : item.dataset.category === active;
                item.hidden = !show;
                if (show) visible++;
            });
            tabs.forEach(tab => {
                if (!query && tab.dataset.reportTab === active) tab.setAttribute('aria-current', 'page');
                else tab.removeAttribute('aria-current');
            });
            tabInput.value = active;
            results.hidden = !query;
            count.textContent = String(visible);
            empty.hidden = visible !== 0;
            clear.hidden = !query;
            clear.href = tabs.find(tab => tab.dataset.reportTab === active).href;
        }

        tabs.forEach(tab => tab.addEventListener('click', event => {
            if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            active = tab.dataset.reportTab;
            input.value = '';
            render();
        }));
        input.addEventListener('input', render);
        form.addEventListener('submit', event => { event.preventDefault(); render(); });
        clear.addEventListener('click', event => {
            if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            input.value = '';
            render();
            input.focus();
        });
        render();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
