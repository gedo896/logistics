(() => {
    'use strict';

    function initialize() {
        const plan = document.getElementById('member_subscription_plan');
        const panels = [...document.querySelectorAll('[data-training-package-preview]')];
        const labelsElement = document.getElementById('training_subscription_ui_config');
        const formConfig = document.getElementById('subscription_form_config');
        if (!plan || !panels.length || !labelsElement || !formConfig) return;

        let labels;
        let url;
        try {
            labels = JSON.parse(labelsElement.textContent);
            url = new URL(JSON.parse(formConfig.textContent).routes.plansOptions, window.location.href);
            if (url.origin !== window.location.origin) return;
        } catch {
            return;
        }

        let profiles = null;
        let pending = null;
        let failed = false;

        function make(tag, className, text) {
            const element = document.createElement(tag);
            if (className) element.className = className;
            if (text !== undefined) element.textContent = text;
            return element;
        }

        function metric(label, value) {
            const item = make('div', 'training-package-metric');
            item.append(make('dt', '', label), make('dd', '', String(value)));
            return item;
        }

        function show(profile, status = '', retry = false) {
            for (const panel of panels) {
                panel.hidden = !plan.value;
                const badge = panel.querySelector('[data-training-kind]');
                const message = panel.querySelector('[data-training-status]');
                const button = panel.querySelector('[data-training-retry]');
                const list = panel.querySelector('[data-training-services]');

                badge.hidden = !profile;
                badge.textContent = profile ? (labels.kinds[profile.kind] || labels.kinds.other) : '';
                badge.dataset.kind = profile?.kind || 'other';
                message.hidden = !status;
                message.textContent = status;
                button.hidden = !retry;
                list.replaceChildren();

                for (const service of profile?.sessions || []) {
                    const card = make('div', 'training-package-service');
                    const title = labels.kinds[service.kind] || labels.kinds.other;
                    const heading = make('strong', 'training-package-service-name', service.name || title);
                    const values = make('dl', 'training-package-metrics');
                    const count = service.unlimited ? labels.unlimited : (service.limit ?? labels.not_configured);
                    values.append(metric(labels.sessions, count));

                    if (service.kind === 'personal_training') {
                        const duration = Number(service.duration_minutes) > 0
                            ? labels.minutes.replace(':count', String(service.duration_minutes))
                            : labels.not_configured;
                        values.append(metric(labels.session_duration, duration));
                    }
                    card.append(heading, values);
                    list.append(card);
                }
            }
        }

        function refresh() {
            if (!plan.value) {
                show(null);
                return;
            }
            if (profiles) {
                const profile = profiles.get(String(plan.value));
                if (profile) show(profile);
                else show(null, labels.unavailable, true);
                return;
            }
            if (failed) {
                show(null, labels.unavailable, true);
                return;
            }
            show(null, labels.loading);
            if (pending) return;

            // Reuse the authorized plans endpoint. Keep metadata independent of the
            // existing form's option-rendering and payment listeners.
            pending = fetch(url, {
                credentials: 'same-origin',
                headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
                cache: 'no-store',
            }).then(async response => {
                if (!response.ok) throw new Error('Plan request failed');
                const result = await response.json();
                if (result.status !== true || !Array.isArray(result.data)) throw new Error('Invalid response');
                profiles = new Map(result.data
                    .filter(item => item.training_profile && Array.isArray(item.training_profile.sessions))
                    .map(item => [String(item.id), item.training_profile]));
            }).catch(() => {
                failed = true;
            }).finally(() => {
                pending = null;
                // Read the current selection, not the ID at request start.
                refresh();
            });
        }

        function retry() {
            if (pending) return;
            profiles = null;
            failed = false;
            refresh();
        }

        for (const panel of panels) {
            panel.querySelector('[data-training-retry]').addEventListener('click', retry);
        }
        plan.addEventListener('change', refresh);
        // Support existing jQuery/Select2 programmatic selections as well.
        if (window.jQuery) window.jQuery(plan).on('change.trainingPackagePreview', refresh);
        new MutationObserver(refresh).observe(plan, { childList: true, subtree: true, attributes: true, attributeFilter: ['selected', 'disabled', 'value'] });
        refresh();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initialize, { once: true });
    } else {
        initialize();
    }
})();
