(function () {
    'use strict';

    const submittingForms = new Map();

    function releaseForm(form, state) {
        if (submittingForms.get(form) !== state) {
            return;
        }

        state.buttons.forEach(function (button) {
            button.disabled = false;
        });

        submittingForms.delete(form);
    }

    document.addEventListener('submit', function (event) {
        const form = event.target;

        if (!(form instanceof HTMLFormElement)) {
            return;
        }

        const submitter = event.submitter;
        const method = (submitter?.getAttribute('formmethod') || form.method).toLowerCase();
        const target = submitter?.getAttribute('formtarget') || form.target || '_self';

        if (method !== 'post' || target !== '_self' ||
            form.hasAttribute('data-submit-guard-ignore') ||
            submitter?.hasAttribute('data-submit-guard-ignore')) {
            return;
        }

        if (submittingForms.has(form)) {
            event.preventDefault();
            event.stopImmediatePropagation();
            return;
        }

        const state = { buttons: [] };
        submittingForms.set(form, state);

        // Let native validation, page-specific handlers and form serialization finish first.
        window.setTimeout(function () {
            if (submittingForms.get(form) !== state) {
                return;
            }

            if (event.defaultPrevented) {
                releaseForm(form, state);
                return;
            }

            Array.from(form.elements).forEach(function (button) {
                if ((button instanceof HTMLButtonElement || button instanceof HTMLInputElement) &&
                    (button.type === 'submit' || button.type === 'image') && !button.disabled) {
                    state.buttons.push(button);
                    button.disabled = true;
                }
            });
        }, 0);
    }, true);

    // Restore controls when the browser returns to a cached page.
    window.addEventListener('pageshow', function (event) {
        if (!event.persisted) {
            return;
        }

        submittingForms.forEach(function (state, form) {
            releaseForm(form, state);
        });
    });
})();
