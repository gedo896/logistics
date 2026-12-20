/* Day Pass — native modal, lazy-loaded Blade fragment in master layout. */
(() => {
    'use strict';
    const modal = document.getElementById('headerDayPassModal');
    if (!modal) return;
    const container = modal.querySelector('[data-day-pass-content]');
    const closeButton = modal.querySelector('[data-day-pass-modal-close]');
    let loading = null;
    let destroyForm = null;
    let requestInFlight = false;
    let resultUncertain = false;
    let completed = false;

    function status(message, isError = false) {
        const p = document.createElement('div');
        p.className = 'day-pass-modal-status' + (isError ? ' is-error' : '');
        p.textContent = message;
        container.replaceChildren(p);
    }

    async function loadForm() {
        if (requestInFlight) return;
        destroyForm?.();
        destroyForm = null;
        loading?.abort();
        loading = new AbortController();
        const signal = loading.signal;
        status(modal.dataset.loadingText || 'Loading...');
        try {
            const response = await fetch(modal.dataset.formUrl, {
                credentials: 'same-origin',
                cache: 'no-store',
                signal,
                headers: { 'Accept': 'text/html', 'X-Requested-With': 'XMLHttpRequest' },
            });
            if (!response.ok) throw new Error(modal.dataset.loadError || 'Could not load Day Pass form.');
            const html = await response.text();
            if (signal.aborted || !modal.open) return;
            const template = document.createElement('template');
            template.innerHTML = html;
            const root = template.content.querySelector('[data-day-pass-root]');
            // Reject redirected login pages or other accidental full HTML documents.
            if (!root || !root.querySelector('#qp-form')) throw new Error(modal.dataset.loadError || 'Could not load Day Pass form.');
            container.replaceChildren(root);
            resultUncertain = false;
            destroyForm = initDayPassForm(root, {
                reset: () => { completed = true; loadForm(); },
                status: (type, value) => {
                    if (type === 'submitting') requestInFlight = Boolean(value);
                    if (type === 'completed') { requestInFlight = false; resultUncertain = false; completed = true; }
                },
                unknown: () => { resultUncertain = true; },
            });
        } catch (error) {
            if (!signal.aborted && modal.open) status(error.message || modal.dataset.loadError || 'Could not load form.', true);
        } finally {
            if (loading?.signal === signal) loading = null;
        }
    }

    document.querySelectorAll('[data-day-pass-modal-trigger]').forEach(button => {
        button.addEventListener('click', () => {
            if (modal.open) return;
            requestInFlight = false;
            resultUncertain = false;
            completed = false;
            modal.showModal();
            loadForm();
        });
    });

    function confirmClose() {
        if (requestInFlight) return false;
        if (resultUncertain) {
            return window.confirm(modal.dataset.uncertainText || 'Verify the transaction before retrying. Close?');
        }
        return true;
    }
    closeButton.addEventListener('click', () => {
        if (confirmClose()) modal.close();
    });
    modal.addEventListener('cancel', event => {
        if (!confirmClose()) event.preventDefault();
    });
    modal.addEventListener('close', () => {
        loading?.abort();
        loading = null;
        destroyForm?.();
        destroyForm = null;
        container.replaceChildren();
        const needsRefresh = completed && /\/(attendance|member-subscriptions)(\/|$)/.test(window.location.pathname);
        requestInFlight = false;
        resultUncertain = false;
        if (needsRefresh) window.location.reload();
    });

function initDayPassForm(root, hooks) {
    const byId = id => root.querySelector('#' + id);
    const form = byId('qp-form');
    if (!form) return () => {};
    const config = JSON.parse(root.dataset.qpConfig || '{}');
    const existingTab = byId('qp-existing-tab');
    const newTab = byId('qp-new-tab');
    const existingFields = byId('qp-existing-fields');
    const newFields = byId('qp-new-fields');
    const memberId = byId('qp-member-id');
    const search = byId('qp-search');
    const suggestions = byId('qp-suggestions');
    const searchStatus = byId('qp-search-status');
    const selected = byId('qp-selected');
    const feedback = byId('qp-feedback');
    const plan = byId('qp-plan');
    const method = byId('qp-method');
    const account = byId('qp-account');
    const refFields = byId('qp-reference-fields');
    const reference = byId('qp-reference');
    const submit = byId('qp-submit');
    const submitText = byId('qp-submit-text');
    const translations = config.translations || {};
    const memberOptionsUrl = config.memberOptionsUrl;
    const canSubmit = Boolean(config.canSubmit);
    const initialSubmitText = submitText.textContent;
    let mode = 'existing';
    let selectedMemberName = '';
    let requestNumber = 0;
    let searchAbort = null;
    let debounce = null;
    let busy = false;

    const safeName = value => (value || '').toString().trim();
    function clearError() {
        feedback.textContent = '';
        feedback.classList.add('qp-hide');
    }
    function showError(message) {
        feedback.textContent = message;
        feedback.classList.remove('qp-hide');
        feedback.focus();
    }
    function updateSummary() {
        byId('qp-summary-member').textContent = mode === 'new'
            ? (safeName(byId('qp-name').value) || translations.notSelected)
            : (selectedMemberName || translations.notSelected);
        byId('qp-summary-plan').textContent = plan.value ? plan.selectedOptions[0].textContent.trim() : translations.notSelected;
        const option = plan.selectedOptions[0];
        byId('qp-summary-total').textContent = option && option.value ? `${option.dataset.total} ${option.dataset.currency}` : '—';
    }
    function resetSelection(focusSearch = false) {
        memberId.value = '';
        selectedMemberName = '';
        search.value = '';
        byId('qp-selected').classList.add('qp-hide');
        search.classList.remove('qp-hide');
        suggestions.replaceChildren();
        suggestions.classList.add('qp-hide');
        searchStatus.textContent = translations.searchMin;
        if (focusSearch) search.focus();
        updateSummary();
    }
    function cancelSearch() {
        requestNumber++;
        clearTimeout(debounce);
        if (searchAbort) searchAbort.abort();
        searchAbort = null;
    }
    function toggleMode(next) {
        if (busy || next === mode || (next === 'new' && !newTab)) return;
        cancelSearch();
        const isNew = next === 'new';
        mode = next;
        existingTab.setAttribute('aria-pressed', String(!isNew));
        if (newTab) newTab.setAttribute('aria-pressed', String(isNew));
        existingFields.classList.toggle('qp-hide', isNew);
        newFields.classList.toggle('qp-hide', !isNew);
        memberId.disabled = isNew;
        ['qp-name','qp-country-code','qp-mobile','qp-gender'].forEach(id => { byId(id).disabled = !isNew; });
        resetSelection(false);
        clearError();
        (isNew ? byId('qp-name') : search).focus();
        updateSummary();
    }
    function chooseMember(member) {
        memberId.value = String(member.id);
        selectedMemberName = safeName(member.name);
        byId('qp-selected-name').textContent = selectedMemberName;
        byId('qp-selected-meta').textContent = `${safeName(member.member_code)} · ${safeName(member.mobile)}`;
        selected.classList.remove('qp-hide');
        suggestions.replaceChildren();
        suggestions.classList.add('qp-hide');
        search.classList.add('qp-hide');
        cancelSearch();
        searchStatus.textContent = '';
        clearError();
        updateSummary();
    }
    async function searchMembers() {
        const q = search.value.trim();
        cancelSearch();
        const token = requestNumber;
        suggestions.replaceChildren();
        suggestions.classList.add('qp-hide');
        if (q.length < 3 || mode !== 'existing') {
            searchStatus.textContent = translations.searchMin;
            return;
        }
        searchAbort = new AbortController();
        searchStatus.textContent = translations.searchLoading;
        try {
            const url = new URL(memberOptionsUrl, location.origin);
            url.searchParams.set('q', q);
            url.searchParams.set('per_page', '20');
            const response = await fetch(url.toString(), {
                credentials: 'same-origin',
                headers: {'Accept': 'application/json'},
                signal: searchAbort.signal,
            });
            if (!response.ok) throw new Error('Search request failed');
            const data = await response.json();
            if (token !== requestNumber || mode !== 'existing') return;
            const members = Array.isArray(data.results) ? data.results : [];
            if (!members.length) {
                const empty = document.createElement('div');
                empty.className = 'qp-hint';
                empty.style.padding = '12px';
                empty.textContent = translations.none;
                suggestions.appendChild(empty);
            } else {
                members.forEach(member => {
                    const item = document.createElement('button');
                    item.type = 'button';
                    item.className = 'qp-suggestion';
                    const name = document.createElement('strong');
                    name.className = 'qp-suggestion-name';
                    name.textContent = safeName(member.name);
                    const meta = document.createElement('span');
                    meta.className = 'qp-hint';
                    meta.textContent = `${safeName(member.member_code)} · ${safeName(member.mobile)}`;
                    item.append(name, meta);
                    item.addEventListener('click', () => chooseMember(member));
                    suggestions.appendChild(item);
                });
            }
            searchStatus.textContent = '';
            suggestions.classList.remove('qp-hide');
        } catch (error) {
            if (error.name !== 'AbortError' && token === requestNumber) searchStatus.textContent = translations.searchFailed;
        }
    }
    function updatePlan() {
        const option = plan.selectedOptions[0];
        const currency = option && option.value ? option.dataset.currency : '';
        const matches = [];
        for (const item of account.options) {
            if (!item.value) continue;
            item.disabled = Boolean(currency && item.dataset.currency !== currency);
            if (!item.disabled) matches.push(item);
        }
        if (account.selectedOptions[0]?.disabled) account.value = '';
        if (currency && !account.value && matches.length === 1) account.value = matches[0].value;
        updateSummary();
    }
    function updateReference() {
        const option = method.selectedOptions[0];
        const required = Boolean(option && option.value && option.dataset.requiresReference === '1');
        refFields.classList.toggle('qp-hide', !required);
        reference.required = required;
        reference.disabled = !required;
        if (!required) reference.value = '';
    }
    function maybeSelectOnlyOption(select) {
        const items = Array.from(select.options).filter(opt => Boolean(opt.value) && !opt.disabled);
        if (!select.value && items.length === 1) select.value = items[0].value;
    }
    function focusValidationField(field) {
        const map = {member_id:'qp-search',name:'qp-name',country_code:'qp-country-code',mobile:'qp-mobile',gender:'qp-gender',plan_id:'qp-plan',payment_method_id:'qp-method',financial_account_id:'qp-account',payment_reference_number:'qp-reference'};
        const element = byId(map[field]);
        if (element && !element.disabled && !element.classList.contains('qp-hide')) element.focus();
    }

    existingTab.addEventListener('click', () => toggleMode('existing'));
    if (newTab) newTab.addEventListener('click', () => toggleMode('new'));
    byId('qp-change-member').addEventListener('click', () => { cancelSearch(); resetSelection(true); });
    search.addEventListener('input', () => { cancelSearch(); suggestions.classList.add('qp-hide'); debounce = setTimeout(searchMembers, 280); });
    search.addEventListener('keydown', event => {
        if (event.key === 'Escape') { suggestions.classList.add('qp-hide'); return; }
        if (event.key === 'ArrowDown') {
            const first = suggestions.querySelector('button');
            if (first) { event.preventDefault(); first.focus(); }
        }
    });
    suggestions.addEventListener('keydown', event => {
        if (event.key === 'Escape') { suggestions.classList.add('qp-hide'); search.focus(); }
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            const items = Array.from(suggestions.querySelectorAll('button'));
            const index = items.indexOf(document.activeElement);
            const next = event.key === 'ArrowDown' ? items[index + 1] : items[index - 1];
            if (next) { event.preventDefault(); next.focus(); }
        }
    });
    byId('qp-name').addEventListener('input', updateSummary);
    plan.addEventListener('change', updatePlan);
    method.addEventListener('change', updateReference);
    byId('qp-new-sale').addEventListener('click', hooks.reset);
const notifyModal = (type, value = null) => hooks.status(type, value);
    form.addEventListener('submit', async event => {
        event.preventDefault();
        if (busy || !canSubmit) return;
        clearError();
        if (mode === 'existing' && !memberId.value) {
            showError(translations.noSelection);
            search.focus();
            return;
        }
        if (!form.reportValidity()) return;
        busy = true;
        notifyModal('submitting', true);
        submit.disabled = true;
        submitText.textContent = translations.processing;
        let outcomeUnknown = true;
        try {
            const response = await fetch(form.action, {
                method: 'POST', credentials: 'same-origin',
                headers: {'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest'},
                body: new FormData(form),
            });
            const contentType = response.headers.get('content-type') || '';
            const payload = contentType.includes('application/json') ? await response.json() : null;
            // Only a structured client/validation rejection confirms that the sale was not completed.
            if (response.status >= 400 && response.status < 500) outcomeUnknown = false;
            if (!response.ok || !payload || !payload.status) {
                const field = payload?.errors && Object.keys(payload.errors)[0];
                const first = field ? payload.errors[field]?.[0] : null;
                const error = new Error(first || payload?.message || translations.error);
                error.field = field || null;
                throw error;
            }
            outcomeUnknown = false;
            notifyModal('completed');
            form.classList.add('qp-hide');
            const data = payload.data || {};
            byId('qp-success-title').textContent = payload.message || '';
            byId('qp-receipt-member').textContent = [data.member_name, data.member_code].filter(Boolean).join(' — ');
            byId('qp-receipt-subscription').textContent = data.subscription_number || '—';
            byId('qp-receipt-amount').textContent = [data.amount, data.currency].filter(Boolean).join(' ');
            const success = byId('qp-success');
            success.classList.remove('qp-hide');
            success.focus();
        } catch (error) {
            notifyModal('submitting', false);
            if (outcomeUnknown) hooks.unknown();
            showError(outcomeUnknown ? translations.unknownOutcome : (error?.message || translations.error));
            if (error?.field && !outcomeUnknown) focusValidationField(error.field);
            if (!outcomeUnknown) {
                busy = false;
                submit.disabled = false;
                submitText.textContent = initialSubmitText;
            }
        }
    });

    maybeSelectOnlyOption(plan);
    maybeSelectOnlyOption(method);
    updatePlan();
    updateReference();
    updateSummary();
    return () => {
        cancelSearch();
        if (searchAbort) searchAbort.abort();
    };
}
})();
