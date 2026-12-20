/**
 * Tenant settings tab navigation.
 * Switches already-authorized settings groups without a request or URL change.
 * Tab links retain their href as a no-JavaScript fallback.
 */
(() => {
    'use strict';

    const container = document.querySelector('[data-tenant-settings]');
    const tablist = container?.querySelector('[data-settings-tablist]');
    if (!tablist) return;

    const tabs = Array.from(tablist.querySelectorAll('[data-settings-tab]'));
    const panels = Array.from(container.querySelectorAll('[data-settings-panel]'));
    if (!tabs.length || !panels.length) return;

    const activate = (tab, moveFocus = false) => {
        const key = tab.dataset.settingsTab;
        if (!panels.some((panel) => panel.dataset.settingsPanel === key)) return;

        tabs.forEach((item) => {
            const active = item === tab;
            item.setAttribute('aria-selected', active ? 'true' : 'false');
            item.tabIndex = active ? 0 : -1;
        });

        panels.forEach((panel) => {
            panel.hidden = panel.dataset.settingsPanel !== key;
        });

        if (moveFocus) tab.focus();
    };

    tablist.addEventListener('click', (event) => {
        const tab = event.target.closest('[data-settings-tab]');
        if (!tab || !tablist.contains(tab)) return;

        event.preventDefault();
        activate(tab);
    });

    tablist.addEventListener('keydown', (event) => {
        const current = event.target.closest('[data-settings-tab]');
        if (!current || !tablist.contains(current)) return;

        const index = tabs.indexOf(current);
        let nextIndex;

        switch (event.key) {
            case 'ArrowRight':
                nextIndex = (index + 1) % tabs.length;
                break;
            case 'ArrowLeft':
                nextIndex = (index - 1 + tabs.length) % tabs.length;
                break;
            case 'Home':
                nextIndex = 0;
                break;
            case 'End':
                nextIndex = tabs.length - 1;
                break;
            default:
                return;
        }

        event.preventDefault();
        activate(tabs[nextIndex], true);
    });
})();
