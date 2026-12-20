(() => {
    'use strict';
    const root = document.querySelector('[data-gc-week]');
    if (!root) return;
    const copy = JSON.parse(root.querySelector('[data-copy]').textContent);
    const grid = root.querySelector('[data-days]');
    const summary = root.querySelector('[data-summary]');
    const range = root.querySelector('[data-range]');
    const classFilter = root.querySelector('[data-class]');
    const trainerFilter = root.querySelector('[data-trainer]');
    const locale = root.dataset.locale === 'ar' ? 'ar-EG' : 'en-GB';
    const dateFormat = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'short', timeZone: 'UTC' });
    const timeFormat = new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'UTC' });
    const numeric = new Intl.NumberFormat(locale);
    let week = root.dataset.week;
    let pending;
    const shift = (date, days) => {
        const value = new Date(date + 'T00:00:00Z');
        value.setUTCDate(value.getUTCDate() + days);
        return value.toISOString().slice(0, 10);
    };
    const element = (tag, className, value) => {
        const node = document.createElement(tag);
        node.className = className;
        if (value !== undefined) node.textContent = value;
        return node;
    };
    const time = value => timeFormat.format(new Date('2000-01-01T' + value + ':00Z'));
    function render(data) {
        const byDate = new Map(data.days.map(day => [day, []]));
        for (const session of data.sessions) byDate.get(session.date)?.push(session);
        const fragment = document.createDocumentFragment();
        for (const [day, sessions] of byDate) {
            const column = element('section', 'gc-week-day');
            const head = element('header', 'gc-week-day-head');
            head.append(element('h3', '', dateFormat.format(new Date(day + 'T00:00:00Z'))), element('span', '', numeric.format(sessions.length)));
            column.append(head);
            if (!sessions.length) column.append(element('p', 'gc-week-empty', copy.empty));
            for (const session of sessions) {
                const card = element('a', 'gc-week-session');
                const url = new URL(session.url, location.href);
                if (url.origin !== location.origin) continue;
                card.href = url.href;
                card.dataset.status = String(session.status);
                const hours = element('div', 'gc-week-time', time(session.start) + ' – ' + time(session.end));
                hours.dir = 'ltr';
                const title = element('strong', 'gc-week-name', session.name);
                const status = element('span', 'gc-week-status', session.statusLabel);
                card.append(hours, title, status);
                if (session.trainers.length) card.append(element('p', 'gc-week-detail', session.trainers.join('، ')));
                if (session.facility) card.append(element('p', 'gc-week-detail', session.facility));
                if (Number.isInteger(session.capacity) && session.capacity > 0) {
                    const count = session.occupied;
                    card.append(element('p', 'gc-week-capacity', count === null ? copy.capacity + ': ' + numeric.format(session.capacity) : copy.occupied + ': ' + numeric.format(count) + ' / ' + numeric.format(session.capacity)));
                    if (count !== null && session.status !== 3) {
                        const meter = element('progress', 'gc-week-progress');
                        meter.max = session.capacity;
                        meter.value = Math.max(0, Math.min(session.capacity, count));
                        meter.setAttribute('aria-label', copy.occupied);
                        if (count > session.capacity) meter.dataset.overbooked = '1';
                        card.append(meter);
                    }
                }
                column.append(card);
            }
            fragment.append(column);
        }
        grid.replaceChildren(fragment);
        range.textContent = data.start + ' — ' + data.days[6];
        summary.textContent = numeric.format(data.sessions.length) + ' ' + copy.count + (data.truncated ? ' • ' + copy.truncated : '');
    }
    async function load() {
        pending?.abort();
        const request = new AbortController();
        pending = request;
        grid.setAttribute('aria-busy', 'true');
        grid.replaceChildren();
        summary.textContent = copy.loading;
        range.textContent = week + ' — ' + shift(week, 6);
        const url = new URL(root.dataset.url, location.href);
        url.searchParams.set('calendar', '1');
        url.searchParams.set('week', week);
        if (classFilter.value) url.searchParams.set('calendar_class_id', classFilter.value);
        if (trainerFilter.value) url.searchParams.set('calendar_trainer_id', trainerFilter.value);
        try {
            const response = await fetch(url, { headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' }, credentials: 'same-origin', signal: request.signal, cache: 'no-store' });
            if (!response.ok) throw new Error('Calendar request failed');
            const data = await response.json();
            if (pending !== request) return;
            render(data);
        } catch (error) {
            if (pending === request && error.name !== 'AbortError') {
                grid.replaceChildren();
                summary.textContent = copy.error;
            }
        } finally {
            if (pending === request) grid.setAttribute('aria-busy', 'false');
        }
    }
    root.querySelectorAll('[data-step]').forEach(button => button.addEventListener('click', () => {
        const candidate = shift(week, Number(button.dataset.step) * 7);
        if (candidate >= '1900-01-01' && candidate <= '2099-12-31') { week = candidate; load(); }
    }));
    root.querySelector('button[data-today]').addEventListener('click', () => { week = root.dataset.today; load(); });
    root.querySelector('[data-refresh]').addEventListener('click', load);
    classFilter.addEventListener('change', load);
    trainerFilter.addEventListener('change', load);
    load();
})();
