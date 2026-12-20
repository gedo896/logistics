(() => {
    'use strict';
    const container = document.querySelector('#schedule_rows');
    if (!container) return;
    const form = container.closest('form');
    const add = document.querySelector('#add_schedule_row');
    const template = document.querySelector('#schedule_row_template');
    const error = document.querySelector('#schedule_preview_error');
    const copy = JSON.parse(document.querySelector('#schedule_editor_copy').textContent);
    const duration = Number(container.dataset.duration);
    const active = form.querySelector('#is_active');
    const from = form.querySelector('#effective_from');
    const to = form.querySelector('#effective_to');
    const maxRows = 28;
    const rows = () => Array.from(container.querySelectorAll('[data-schedule-row]'));
    const minutes = time => /^([01]\d|2[0-3]):[0-5]\d$/.test(time) ? Number(time.slice(0, 2)) * 60 + Number(time.slice(3)) : null;
    const format = new Intl.DateTimeFormat(document.documentElement.lang === 'ar' ? 'ar-EG' : 'en-GB', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'UTC' });
    const formatted = minute => format.format(new Date(Date.UTC(2000, 0, 1, 0, minute)));
    function reindex() {
        const all = rows();
        all.forEach((row, index) => {
            row.dataset.scheduleIndex = String(index);
            row.querySelectorAll('[name]').forEach(input => {
                input.name = input.name.replace(/^schedules\[[^\]]+\]/, 'schedules[' + index + ']');
                if (input.id) {
                    const old = input.id;
                    input.id = old.replace(/^schedules_.+?_(day_of_week|start_time)$/, 'schedules_' + index + '_$1');
                    row.querySelectorAll('label').forEach(label => { if (label.htmlFor === old) label.htmlFor = input.id; });
                }
            });
            row.querySelector('[data-remove-schedule-row]').disabled = all.length === 1;
        });
        add.disabled = all.length >= maxRows;
        add.title = add.disabled ? copy.max_rows : '';
    }
    function validate() {
        const slots = [];
        const messages = new Set();
        rows().forEach(row => {
            const day = row.querySelector('select');
            const input = row.querySelector('input[type="time"]');
            let preview = row.querySelector('[data-end-preview]');
            if (!preview) {
                preview = document.createElement('p');
                preview.dataset.endPreview = '';
                preview.className = 'gc-schedule-preview';
                input.insertAdjacentElement('afterend', preview);
            }
            input.setCustomValidity('');
            const start = minutes(input.value);
            preview.textContent = copy.end_time + ': —';
            if (start === null) return;
            if (!Number.isInteger(duration) || duration <= 0 || start + duration >= 1440) {
                input.setCustomValidity(copy.invalid_slot);
                messages.add(copy.invalid_slot);
                return;
            }
            preview.textContent = copy.end_time + ': ' + formatted(start + duration);
            if (day.value !== '') slots.push({ day: day.value, start, end: start + duration, input });
        });
        for (let i = 0; i < slots.length; i++) {
            for (let j = i + 1; j < slots.length; j++) {
                const a = slots[i], b = slots[j];
                if (a.day !== b.day) continue;
                const message = a.start === b.start ? copy.duplicate : active.value === '1' && a.start < b.end && b.start < a.end ? copy.overlap : '';
                if (message) {
                    a.input.setCustomValidity(message);
                    b.input.setCustomValidity(message);
                    messages.add(message);
                }
            }
        }
        const periodInvalid = Boolean(from.value && to.value && from.value > to.value);
        to.setCustomValidity(periodInvalid ? copy.invalid_period : '');
        if (periodInvalid) messages.add(copy.invalid_period);
        error.textContent = Array.from(messages).join(' ');
    }
    add.addEventListener('click', () => {
        if (rows().length >= maxRows) return;
        const fragment = template.content.cloneNode(true);
        container.append(fragment);
        reindex();
        validate();
        rows().at(-1).querySelector('select').focus();
    });
    container.addEventListener('click', event => {
        const button = event.target.closest('[data-remove-schedule-row]');
        if (!button || rows().length <= 1) return;
        const row = button.closest('[data-schedule-row]');
        row.remove();
        reindex();
        validate();
        add.focus();
    });
    form.addEventListener('input', validate);
    form.addEventListener('change', validate);
    form.addEventListener('submit', event => {
        validate();
        if (!form.checkValidity()) {
            event.preventDefault();
            form.reportValidity();
        }
    });
    reindex();
    validate();
})();
