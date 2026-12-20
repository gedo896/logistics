(() => {
    'use strict';
    const source = document.getElementById('group-class-booking-copy');
    if (!source) return;
    const copy = JSON.parse(source.textContent);
    const complete = document.querySelector('[data-confirm-complete]');
    complete?.addEventListener('submit', event => {
        if (!window.confirm(copy.confirm_complete)) event.preventDefault();
    });
    const root = document.querySelector('[data-booking-panel]');
    if (!root) return;
    const get = selector => root.querySelector(selector);
    const list = get('[data-list]'), message = get('[data-message]');
    const search = get('[data-search]'), status = get('[data-status]');
    const previous = get('[data-prev]'), next = get('[data-next]'), create = get('[data-new]');
    const dialog = get('[data-dialog]'), form = get('[data-dialog-form]');
    const choice = get('[data-choice]'), note = get('[data-note]'), more = get('[data-more]');
    const memberSearch = get('[data-member-search]'), modalMessage = get('[data-dialog-message]');
    const submit = get('[data-submit]');
    let page = 1, lastPage = 1, rosterRequest, optionsRequest, searchTimer, optionTimer;
    let mode, row, optionPage, writing = false, optionsLoading = false, uncertain = false;

    function el(tag, className, value) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (value !== undefined && value !== null) node.textContent = String(value);
        return node;
    }
    function urlFor(panel, params = {}) {
        const url = new URL(root.dataset.url, location.href);
        url.searchParams.set('panel', panel);
        for (const [key, value] of Object.entries(params)) if (value !== '') url.searchParams.set(key, String(value));
        return url;
    }
    async function json(url, init = {}) {
        const target = new URL(url, location.href);
        if (target.origin !== location.origin) throw new Error(copy.error);
        const response = await fetch(target, {
            ...init, credentials: 'same-origin', cache: 'no-store',
            headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest', ...init.headers },
        });
        let data;
        try { data = await response.json(); } catch { throw new Error(copy.error); }
        if (!response.ok) {
            const validation = response.status === 422 ? Object.values(data.errors || {}).flat().filter(item => typeof item === 'string').join(' ') : '';
            const error = new Error(validation || copy.error);
            error.validation = response.status === 422;
            throw error;
        }
        return data;
    }
    function render(data) {
        for (const stat of root.querySelectorAll('[data-stat]')) {
            const key = stat.dataset.stat;
            stat.querySelector('[data-value]').textContent = key === 'occupied'
                ? data.stats.occupied + ' / ' + data.capacity : data.stats[key] ?? '—';
        }
        document.querySelectorAll('[data-booking-count]').forEach(node => { node.textContent = data.stats.occupied; });
        const meter = get('[data-capacity]');
        meter.max = Math.max(1, data.capacity);
        meter.value = data.capacity > 0 ? Math.min(data.stats.occupied, data.capacity) : 0;
        meter.dataset.overbooked = data.stats.overbooked ? '1' : '0';
        get('[data-capacity-label]').textContent = data.stats.overbooked ? copy.overbooked : copy.occupied + ': ' + data.stats.occupied + ' / ' + (data.capacity > 0 ? data.capacity : '—');
        get('[data-disabled]').hidden = data.enabled;
        if (create) { create.hidden = !data.canBook; create.disabled = !data.canBook; }
        const fragment = document.createDocumentFragment();
        for (const item of data.items) {
            const card = el('article', 'gcb-row');
            const identity = el('div', 'gcb-identity');
            const avatar = el('span', 'gcb-avatar', (item.name || '?').trim().slice(0, 1).toUpperCase());
            avatar.setAttribute('aria-hidden', 'true');
            const info = el('div', 'gcb-person');
            info.append(el('strong', '', item.name || copy.unknown_member), el('span', 'gcb-code', item.code || '—'));
            identity.append(avatar, info);
            const state = el('div', 'gcb-state');
            const badge = el('span', 'gcb-badge', item.statusLabel);
            badge.dataset.status = String(item.status);
            state.append(badge);
            if (item.attendanceAt) {
                const time = el('small', '', item.attendanceAt);
                time.dir = 'ltr'; time.title = copy.recorded_at; state.append(time);
            }
            const balance = el('div', 'gcb-balance');
            const b = item.balance;
            const value = b?.valid ? (b.unlimited ? copy.unlimited : b.remaining) : copy.unknown_balance;
            balance.append(el('small', '', copy.remaining), el('strong', '', value));
            if (b?.valid) balance.append(el('small', '', copy.used + ': ' + b.used + ' · ' + copy.reserved + ': ' + b.reserved));
            const bookingDate = el('div', 'gcb-booked');
            const date = el('strong', '', item.bookedAt || '—'); date.dir = 'ltr';
            bookingDate.append(el('small', '', copy.booked_at), date);
            const buttons = el('div', 'gcb-row-actions');
            for (const action of ['attend', 'not-attended', 'reschedule', 'cancel']) {
                if (!item.actions[action]) continue;
                const button = el('button', 'gcb-btn gcb-action', copy[action]);
                button.type = 'button'; button.dataset.action = action;
                button.addEventListener('click', () => open(action, item));
                buttons.append(button);
            }
            if (!buttons.childNodes.length) buttons.append(el('span', 'gcb-readonly', '—'));
            card.append(identity, state, balance, bookingDate, buttons);
            fragment.append(card);
        }
        if (!data.items.length) fragment.append(el('p', 'gcb-empty', copy.empty));
        list.replaceChildren(fragment);
        lastPage = data.lastPage;
        previous.disabled = page <= 1;
        next.disabled = page >= lastPage;
        get('[data-page-label]').textContent = data.total + ' ' + copy.records + ' · ' + copy.page + ' ' + page + ' / ' + lastPage;
    }
    async function load(preserveMessage = false) {
        rosterRequest?.abort();
        const request = new AbortController();
        rosterRequest = request;
        list.setAttribute('aria-busy', 'true');
        list.replaceChildren();
        previous.disabled = next.disabled = true;
        if (create) create.disabled = true;
        if (!preserveMessage) { message.textContent = copy.loading; message.dataset.error = '0'; }
        try {
            const data = await json(urlFor('roster', { search: search.value.trim(), status: status.value, page }), { signal: request.signal });
            if (rosterRequest !== request) return;
            if (page > data.lastPage) { page = data.lastPage; await load(preserveMessage); return; }
            render(data);
            if (!preserveMessage) message.textContent = '';
        } catch (error) {
            if (rosterRequest !== request || error.name === 'AbortError') return;
            message.textContent = copy.error; message.dataset.error = '1';
            get('[data-page-label]').textContent = '';
            for (const value of root.querySelectorAll('[data-value]')) value.textContent = '—';
            get('[data-capacity-label]').textContent = '—';
            get('[data-capacity]').value = 0;
        } finally {
            if (rosterRequest === request) list.setAttribute('aria-busy', 'false');
        }
    }
    function updateSubmit() {
        submit.disabled = writing || uncertain || optionsLoading || (!choice.disabled && !choice.value);
    }
    async function getOptions(append = false) {
        optionsRequest?.abort();
        const request = new AbortController();
        optionsRequest = request;
        const currentMode = mode;
        optionsLoading = true;
        more.disabled = true;
        if (!append) {
            optionPage = 1;
            choice.replaceChildren(new Option(copy.select, ''));
        }
        updateSubmit();
        modalMessage.textContent = copy.loading;
        modalMessage.dataset.error = '0';
        try {
            const data = await json(urlFor(mode === 'new' ? 'members' : 'targets', {
                page: optionPage, search: mode === 'new' ? memberSearch.value.trim() : '',
            }), { signal: request.signal });
            if (request !== optionsRequest || currentMode !== mode || !dialog.open) return;
            for (const item of data.items) {
                const label = mode === 'new' ? item.name + ' · ' + (item.member_code || '—') : item.date + ' · ' + (item.available ? item.available + ' ' + copy.seats : copy.full);
                const option = new Option(label, String(item.id));
                option.disabled = mode === 'reschedule' && item.available < 1;
                choice.add(option);
            }
            more.hidden = !data.more;
            modalMessage.textContent = choice.options.length <= 1 ? copy.no_options : '';
        } catch (error) {
            if (request !== optionsRequest || error.name === 'AbortError') return;
            if (append) optionPage--;
            modalMessage.textContent = copy.error; modalMessage.dataset.error = '1';
        } finally {
            if (request === optionsRequest) { optionsLoading = false; more.disabled = false; updateSubmit(); }
        }
    }
    function open(action, item = null) {
        if (writing || dialog.open) return;
        mode = action; row = item; uncertain = false;
        const hasOptions = action === 'new' || action === 'reschedule';
        get('[data-dialog-title]').textContent = copy[action] + (item ? ' · ' + (item.name || copy.unknown_member) : '');
        get('[data-option-search]').hidden = action !== 'new';
        get('[data-options-group]').hidden = !hasOptions;
        get('[data-note-group]').hidden = !hasOptions;
        get('[data-choice-label]').textContent = copy[action === 'new' ? 'member' : 'target'];
        get('[data-option-hint]').textContent = copy[action === 'new' ? 'candidate_hint' : 'target_hint'];
        get('[data-note-label]').textContent = action === 'new' ? get('[data-note-label]').dataset.original : copy.reason;
        note.maxLength = action === 'reschedule' ? 1000 : 2000;
        note.value = ''; memberSearch.value = '';
        choice.disabled = !hasOptions; choice.required = hasOptions;
        choice.replaceChildren(new Option(copy.select, ''));
        more.hidden = true;
        get('[data-confirm-text]').textContent = copy['confirm_' + action] || '';
        modalMessage.textContent = ''; modalMessage.dataset.error = '0';
        optionsLoading = false;
        dialog.showModal();
        updateSubmit();
        if (hasOptions) getOptions();
    }
    get('[data-note-label]').dataset.original = get('[data-note-label]').textContent;
    dialog.addEventListener('cancel', event => { if (writing) event.preventDefault(); });
    dialog.addEventListener('close', () => { optionsRequest?.abort(); clearTimeout(optionTimer); });
    dialog.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => { if (!writing) dialog.close(); }));
    memberSearch.addEventListener('input', () => {
        optionsRequest?.abort();
        choice.replaceChildren(new Option(copy.select, ''));
        more.hidden = true;
        optionsLoading = true; updateSubmit();
        clearTimeout(optionTimer); optionTimer = setTimeout(() => getOptions(), 300);
    });
    more.addEventListener('click', () => { optionPage++; getOptions(true); });
    choice.addEventListener('change', updateSubmit);
    form.addEventListener('submit', async event => {
        event.preventDefault();
        if (writing || uncertain || optionsLoading || !form.reportValidity()) return;
        writing = true; updateSubmit();
        modalMessage.textContent = copy.loading; modalMessage.dataset.error = '0';
        const payload = mode === 'new' ? { member_id: Number(choice.value), notes: note.value }
            : mode === 'reschedule' ? { new_session_id: Number(choice.value), reason: note.value } : {};
        try {
            const result = await json(mode === 'new' ? root.dataset.store : row.actions[mode], {
                method: mode === 'new' ? 'POST' : 'PATCH',
                headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': root.dataset.csrf },
                body: JSON.stringify(payload),
            });
            writing = false;
            dialog.close();
            message.textContent = result.message || copy.success; message.dataset.error = '0';
            if (mode === 'new') { page = 1; status.value = ''; search.value = ''; }
            await load(true);
        } catch (error) {
            // A lost response can follow a committed write. Do not retry blindly.
            uncertain = !error.validation;
            modalMessage.textContent = error.validation ? error.message : copy.write_error;
            modalMessage.dataset.error = '1';
            if (uncertain) await load();
        } finally { writing = false; updateSubmit(); }
    });
    create?.addEventListener('click', () => open('new'));
    get('[data-refresh]').addEventListener('click', () => load());
    search.addEventListener('input', () => {
        rosterRequest?.abort();
        list.replaceChildren(); previous.disabled = next.disabled = true;
        clearTimeout(searchTimer); searchTimer = setTimeout(() => { page = 1; load(); }, 300);
    });
    status.addEventListener('change', () => { clearTimeout(searchTimer); page = 1; load(); });
    root.querySelectorAll('[data-stat]').forEach(button => button.addEventListener('click', () => {
        const values = { pending: '1', attended: '2', absent: '3', cancelled: '4' };
        if (values[button.dataset.stat]) { status.value = status.value === values[button.dataset.stat] ? '' : values[button.dataset.stat]; clearTimeout(searchTimer); page = 1; load(); }
    }));
    previous.addEventListener('click', () => { if (page > 1) { page--; load(); } });
    next.addEventListener('click', () => { if (page < lastPage) { page++; load(); } });
    load();
})();
