/* Shared Invitation modal; Ajax Select2 member lookup, fixed member from profile. */
(() => {
    'use strict';

    const modal = document.getElementById('memberInvitationModal');
    if (!modal) return;
    const form = document.getElementById('memberInvitationForm');
    const memberSelect = document.getElementById('invitation_member_id');
    const memberField = modal.querySelector('[data-invitation-member-field]');
    const fixedMember = modal.querySelector('[data-invitation-fixed-member]');
    const fixedMemberName = modal.querySelector('[data-invitation-fixed-member-name]');
    const submit = modal.querySelector('[data-invitation-submit]');
    const fields = ['member_id', 'guest_name', 'country_code', 'guest_phone', 'guest_identity_type', 'guest_identity_number'];
    const fieldNodes = Object.fromEntries(fields.map(name => [name, form.elements.namedItem(name)]));
    let hasSaved = false;
    let submitting = false;
    let selectorReady = false;

    // Clear only the affected field as the receptionist corrects it.  In
    // particular, changing a Select2 member must remove any old error state.
    function clearFieldError(name) {
        const input = fieldNodes[name];
        input?.classList.remove('is-invalid');
        input?.removeAttribute('aria-invalid');
        const error = modal.querySelector('[data-error-for="' + name + '"]');
        if (error) { error.hidden = true; error.textContent = ''; }
        if (name === 'member_id' && window.jQuery) {
            window.jQuery(memberSelect).next('.select2-container')
                .find('.select2-selection').removeClass('is-invalid');
        }
    }

    function clearErrors() {
        fields.forEach(clearFieldError);
    }

    // Never use previousElementSibling.textContent for an error label: the
    // preceding sibling of the phone input is the country <select>, whose
    // textContent is *every country's option*.  That was leaking the whole
    // dial-code list as an inline validation message.
    function requiredMessage(name) {
        const label = fieldNodes[name]?.labels?.[0]?.textContent
            ?.replace(/[*\s]+$/g, '').trim() || '';
        const arabic = (document.documentElement.lang || '').toLowerCase().startsWith('ar');
        return arabic ? ((label || 'هذا الحقل') + ' مطلوب') : ((label || 'This field') + ' is required');
    }

    // Input and change both matter: Select2 updates the hidden <select> with
    // a change event, while ordinary text inputs mainly emit input events.
    fields.forEach(name => {
        fieldNodes[name]?.addEventListener('input', () => clearFieldError(name));
        fieldNodes[name]?.addEventListener('change', () => clearFieldError(name));
    });

    // Reuse the application's SweetAlert2 toast instead of showing an alert inside the dialog.
    function notify(message, type = 'error') {
        const title = type === 'success'
            ? modal.dataset.successTitle
            : type === 'warning' ? modal.dataset.warningTitle : modal.dataset.errorTitle;

        if (typeof window.showAppToast === 'function') {
            window.showAppToast(type, title || '', message);

            // Native <dialog> lives in the browser top layer. A toast mounted on
            // <body> would render underneath its backdrop, regardless of z-index.
            // Move the existing app toast container into the open dialog instead.
            const keepToastVisible = () => {
                const container = window.Swal?.getContainer?.();
                if (modal.open && container && !modal.contains(container)) {
                    modal.appendChild(container);
                }
            };
            keepToastVisible();
            queueMicrotask(keepToastVisible);
            return;
        }

        // Defensive fallback if the shared toast bundle failed to load.
        // Do not silently lose important save/validation failures.
        let fallback = modal.querySelector('[data-invitation-fallback-toast]');
        if (!fallback) {
            fallback = document.createElement('div');
            fallback.dataset.invitationFallbackToast = '';
            fallback.setAttribute('role', 'status');
            fallback.className = 'invitation-fallback-toast';
            modal.appendChild(fallback);
        }
        fallback.textContent = message;
        fallback.classList.toggle('is-success', type === 'success');
    }

    function showValidation(errors) {
        let first = null;
        Object.entries(errors).forEach(([name, messages]) => {
            if (!fields.includes(name)) return;
            const error = modal.querySelector('[data-error-for="' + name + '"]');
            const message = Array.isArray(messages) ? messages[0] : String(messages);
            if (error) { error.textContent = message; error.hidden = false; }
            fieldNodes[name]?.classList.add('is-invalid');
            fieldNodes[name]?.setAttribute('aria-invalid', 'true');
            if (name === 'member_id' && window.jQuery) {
                window.jQuery(memberSelect).next('.select2-container')
                    .find('.select2-selection').addClass('is-invalid');
            }
            if (!first) first = name;
        });
        notify(modal.dataset.errorText || 'Please review the form.', 'warning');
        if (first === 'member_id' && selectorReady && !memberField.hidden) {
            window.jQuery(memberSelect).select2('open');
        } else if (first && (first !== 'member_id' || !memberField.hidden)) {
            fieldNodes[first]?.focus();
        }
    }

    function initMemberSelect() {
        if (selectorReady) return true;
        const $ = window.jQuery;
        if (!$ || !$.fn || !$.fn.select2) return false;
        $(memberSelect).select2({
            width: '100%',
            dir: document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr',
            dropdownParent: $(modal),
            placeholder: memberSelect.dataset.placeholder || '',
            allowClear: true,
            ajax: {
                url: memberSelect.dataset.memberOptionsUrl,
                dataType: 'json',
                delay: 250,
                cache: true,
                data: params => ({q: params.term || '', page: params.page || 1}),
                processResults: data => ({results: data.results || [], pagination: data.pagination || {more: false}}),
            },
        });
        selectorReady = true;
        return true;
    }

    function openFor(trigger) {
        if (modal.open) return;
        clearErrors();
        hasSaved = false;
        form.reset();
        modal.querySelector('[data-invitation-fallback-toast]')?.remove();
        memberSelect.innerHTML = '<option value=""></option>';
        const memberId = trigger.dataset.memberId || '';
        const memberName = trigger.dataset.memberName || '';
        if (memberId && memberName) {
            // Profile mode: selected member is fixed and cannot be changed in UI.
            memberSelect.add(new Option(memberName, memberId, true, true));
            fixedMemberName.textContent = memberName;
            fixedMember.hidden = false;
            memberField.hidden = true;
        } else {
            fixedMember.hidden = true;
            fixedMemberName.textContent = '';
            memberField.hidden = false;
        }
        modal.showModal();
        if (!initMemberSelect()) {
            notify(modal.dataset.errorText || 'Could not initialize member search.');
            submit.disabled = true;
            return;
        }
        submit.disabled = false;
        window.jQuery(memberSelect).trigger('change.select2');
        // Keep the member dropdown closed until the receptionist clicks it.
        // Focus the dialog heading (not an input) to avoid opening the mobile keyboard.
        modal.querySelector('#memberInvitationModalTitle')?.focus({ preventScroll: true });
    }

    document.addEventListener('click', event => {
        const trigger = event.target.closest('[data-invitation-modal-trigger]');
        if (trigger) {
            event.preventDefault();
            openFor(trigger);
        }
        if (event.target.closest('[data-invitation-modal-close]') && !submitting) modal.close();
    });

    modal.addEventListener('cancel', event => {
        if (submitting) event.preventDefault();
    });
    modal.addEventListener('close', () => {
        if (hasSaved && /^.*\/member-guest-registrations(?:\/|$)/.test(window.location.pathname)) {
            window.location.reload();
        }
    });

    form.addEventListener('submit', async event => {
        event.preventDefault();
        if (submitting) return;
        clearErrors();
        const errors = {};
        fields.forEach(name => {
            if (!String(fieldNodes[name]?.value || '').trim()) {
                errors[name] = [requiredMessage(name)];
            }
        });
        if (Object.keys(errors).length) { showValidation(errors); return; }
        submitting = true;
        submit.disabled = true;
        try {
            const res = await fetch(form.action, {
                method: 'POST',
                credentials: 'same-origin',
                headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
                body: new FormData(form),
            });
            const response = await res.json().catch(() => ({}));
            if (res.status === 422) { showValidation(response.errors || {}); return; }
            if (!res.ok) throw new Error(response.message || modal.dataset.errorText || 'Unable to save.');
            hasSaved = true;
            notify(response.message || modal.dataset.successText, 'success');
            // Preserve the selected member on the profile; reset guest details for fast repeated entry.
            for (const fieldName of ['guest_name', 'guest_phone', 'guest_identity_type', 'guest_identity_number']) {
                fieldNodes[fieldName].value = '';
            }
            fieldNodes.guest_name.focus();
        } catch (error) {
            notify(error.message || modal.dataset.errorText);
        } finally {
            submitting = false;
            submit.disabled = false;
        }
    });
})();
