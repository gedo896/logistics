(() => {
    'use strict';
    function initialize() {
        const $id = id => document.getElementById(id);
        const form = $id('pt-booking-form');
        const configElement = $id('pt-booking-config');
        if (!form || !configElement) return;
        const config = JSON.parse(configElement.textContent);
        const labels = config.labels;
        const source = $id('subscription_entitlement_id');
        const trainer = $id('trainer_id');
        const date = $id('session_date');
        const time = $id('start_time');
        const duration = $id('duration_minutes');
        const recurrence = $id('pt-recurring-fields');
        const count = $id('recurring_count');
        const days = [...recurrence.querySelectorAll('input[type=checkbox]')];
        const list = $id('pt-slots-list');
        const status = $id('pt-slots-status');
        const refresh = $id('pt-slots-refresh');
        const submit = $id('pt-book-submit');
        let selected = null;
        let request = null;
        let sequence = 0;
        let timer = null;
        let submitting = false;
        const options = new Map();
        for (const option of source.options) {
            if (option.dataset.option) {
                try { options.set(option.value, JSON.parse(option.dataset.option)); } catch { /* Ignore malformed metadata. */ }
            }
        }
        function set(id, value) { $id(id).textContent = value ?? '—'; }
        function show(id, visible) { $id(id).hidden = !visible; }
        function fmt(value) {
            if (!/^\d{2}:\d{2}$/.test(value || '')) return '—';
            const [h,m] = value.split(':').map(Number);
            return new Intl.DateTimeFormat(config.locale === 'ar' ? 'ar-EG' : 'en', {hour:'numeric',minute:'2-digit',hour12:true,timeZone:'UTC'}).format(new Date(Date.UTC(2000,0,1,h,m)));
        }
        function recurring() { return form.querySelector('[name=pt_booking_mode]:checked')?.value === 'recurring'; }
        function requested() { return recurring() ? Number(count.value) : 1; }
        function recalculate() {
            const active = recurring();
            recurrence.hidden = !active;
            count.disabled = !active;
            count.required = active;
            count.setCustomValidity('');
            for (const day of days) day.disabled = !active;
            const total = requested();
            const preview = $id('pt-recurring-preview');
            preview.textContent = '';
            let problem = '';
            if (active) {
                const chosen = days.filter(day => day.checked).map(day => Number(day.value));
                const first = new Date(date.value + 'T00:00:00Z');
                if (!date.value || Number.isNaN(first.getTime()) || !chosen.includes(first.getUTCDay()) || !Number.isInteger(total) || total < 2 || total > Number(count.max)) {
                    problem = labels.invalid_recurrence;
                } else {
                    const dates = [];
                    for (let i = 0; i < config.maxDays && dates.length < total; i++) {
                        const current = new Date(first.getTime());
                        current.setUTCDate(current.getUTCDate()+i);
                        if (chosen.includes(current.getUTCDay())) dates.push(current.toISOString().slice(0,10));
                    }
                    if (dates.length !== total || (selected?.end_date && dates.at(-1) > selected.end_date)) {
                        problem = labels.recurrence_outside;
                    } else {
                        preview.textContent = dates.join(' · ');
                    }
                }
            }
            const balance = selected?.balance;
            let balanceError = '';
            if (selected && (!balance?.valid || !selected.start_date || !selected.end_date)) balanceError = labels.invalid_balance;
            else if (selected && balance?.remaining !== null && Number.isFinite(total) && balance.remaining < total) balanceError = labels.insufficient;
            if (active && (problem || balanceError)) {
                count.setCustomValidity(problem || balanceError);
                preview.textContent = problem || balanceError;
            }
            set('pt-balance-error', balanceError);
            show('pt-balance-error', !!balanceError);
            set('pt-summary-trainer', trainer.value ? trainer.selectedOptions[0]?.textContent : '—');
            set('pt-summary-date', date.value || '—');
            let end = '';
            if (time.value && Number(duration.value)>0) {
                const [h,m] = time.value.split(':').map(Number);
                const minute = h*60+m+Number(duration.value);
                if (minute<1440) end = String(Math.floor(minute/60)).padStart(2,'0')+':'+String(minute%60).padStart(2,'0');
            }
            time.setCustomValidity(time.value && duration.value && !end ? labels.invalid_time : '');
            set('pt-summary-time', time.value && end ? fmt(time.value)+' – '+fmt(end) : '—');
            set('pt-summary-count', Number.isInteger(total) && total>0 ? total : '—');
            set('pt-summary-remaining', !balance?.valid || balanceError || !Number.isInteger(total) || total<1 ? '—' : selected.unlimited ? config.unlimited : balance.remaining-total);
            submit.disabled = submitting || !selected || !!balanceError || !!problem || !trainer.value;
            for (const button of list.querySelectorAll('button')) button.setAttribute('aria-pressed', String(button.dataset.time===time.value));
        }
        function syncSource() {
            selected = options.get(source.value) || null;
            duration.value = selected?.duration || '';
            const assigned = selected?.trainer_id ? String(selected.trainer_id) : '';
            for (const option of trainer.options) option.disabled = Boolean(assigned && option.value && option.value!==assigned);
            if (assigned) trainer.value = assigned;
            if (trainer.selectedOptions[0]?.disabled) trainer.value = '';
            show('pt-trainer-hint', !!assigned);
            set('pt-trainer-hint', trainer.value ? labels.assigned_trainer : labels.assigned_unavailable);
            date.min = selected?.start_date && selected.start_date>config.today ? selected.start_date : config.today;
            date.max = selected?.end_date || '';
            if (date.value===config.today && date.min>config.today) date.value=date.min;
            show('pt-balance-empty', !selected);
            show('pt-balance-content', !!selected);
            if (selected) {
                set('pt-member-name', selected.member_name);
                set('pt-member-code', selected.member_code);
                set('pt-plan-name', selected.plan_name);
                set('pt-plan-number', '#'+selected.number);
                set('pt-plan-period', (selected.start_date || '—')+' – '+(selected.end_date || '—'));
                set('pt-balance-total', selected.unlimited ? config.unlimited : selected.limit);
                set('pt-balance-used', selected.used);
                set('pt-balance-reserved', selected.balance?.reserved);
                set('pt-balance-available', selected.balance?.valid ? selected.unlimited ? config.unlimited : selected.balance.remaining : '—');
            }
            recalculate();
            scheduleSlots();
        }
        function scheduleSlots() {
            clearTimeout(timer);
            request?.abort();
            const current = ++sequence;
            list.replaceChildren();
            refresh.hidden = true;
            if (!selected || !trainer.value || !date.value || !date.validity.valid) {
                status.textContent = labels.select_first;
                return;
            }
            if (!selected.balance?.valid || selected.balance.remaining===0) {
                status.textContent = labels.insufficient;
                return;
            }
            status.textContent = labels.loading;
            timer = setTimeout(() => loadSlots(current), 120);
        }
        async function loadSlots(current) {
            request = new AbortController();
            const url = new URL(config.url, window.location.href);
            url.searchParams.set('pt_availability','1');
            url.searchParams.set('subscription_entitlement_id', source.value);
            url.searchParams.set('trainer_id', trainer.value);
            url.searchParams.set('session_date', date.value);
            try {
                const response = await fetch(url,{credentials:'same-origin', cache:'no-store', headers:{Accept:'application/json'}, signal:request.signal});
                if (!response.ok) throw new Error('Availability request failed');
                const result = await response.json();
                if (current!==sequence) return;
                if (!Array.isArray(result.slots)) throw new Error('Invalid availability response');
                status.textContent = result.slots.length ? labels.choose_slot : labels.no_slots;
                for (const slot of result.slots) {
                    if (!/^\d{2}:\d{2}$/.test(slot)) continue;
                    const button = document.createElement('button');
                    button.type='button';
                    button.className='pt-booking-slot';
                    button.dataset.time=slot;
                    button.textContent=fmt(slot);
                    button.addEventListener('click',()=>{time.value=slot; recalculate();});
                    list.append(button);
                }
                refresh.hidden=false;
                recalculate();
            } catch (error) {
                if (error.name==='AbortError' || current!==sequence) return;
                status.textContent=labels.load_failed;
                refresh.hidden=false;
            }
        }
        if (window.jQuery?.fn?.select2) {
            const jq=window.jQuery(source);
            jq.select2({
                width:'100%', dir:config.locale==='ar'?'rtl':'ltr', placeholder:labels.select_subscription,
                allowClear:true, ajax:{
                    url:config.url, dataType:'json', delay:250, cache:false,
                    data:params=>({pt_options:1,q:(params.term||'').slice(0,100),page:params.page||1}),
                    processResults:data=>({results:data.results,pagination:data.pagination}),
                },
            });
            jq.on('select2:select.ptBooking',event=>{
                const option=event.params.data;
                if (option.balance) options.set(String(option.id),option);
                syncSource();
            }).on('select2:clear.ptBooking',()=>{queueMicrotask(syncSource);});
            jq.on('change.ptBooking',()=>{queueMicrotask(syncSource);});
            $id('pt-booking-search').hidden=true;
        } else {
            source.addEventListener('change',syncSource);
        }
        trainer.addEventListener('change',()=>{ recalculate(); scheduleSlots(); });
        date.addEventListener('change',()=>{ recalculate(); scheduleSlots(); });
        time.addEventListener('input',recalculate);
        count.addEventListener('input',recalculate);
        recurrence.addEventListener('change',recalculate);
        form.querySelectorAll('[name=pt_booking_mode]').forEach(radio=>radio.addEventListener('change',()=>{
            if (recurring() && !days.some(day=>day.checked) && date.value) {
                const weekday=new Date(date.value+'T00:00:00Z').getUTCDay();
                const day=days.find(item=>Number(item.value)===weekday);
                if (day) day.checked=true;
            }
            recalculate();
        }));
        refresh.addEventListener('click',scheduleSlots);
        form.addEventListener('submit',event=>{
            recalculate();
            if (submit.disabled || !form.checkValidity()) { event.preventDefault(); form.reportValidity(); return; }
            submitting=true;
            submit.disabled=true;
        });
        window.addEventListener('pageshow',()=>{submitting=false; recalculate();});
        syncSource();
    }
    if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',initialize,{once:true});
    else initialize();
})();
