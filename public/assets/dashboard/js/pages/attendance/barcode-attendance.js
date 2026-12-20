(() => {
    'use strict';

    const input = document.getElementById('barcode_attendance_input');
    const form = document.getElementById('barcode_attendance_form');
    const pause = document.getElementById('barcode_attendance_pause');
    const resume = document.getElementById('barcode_attendance_resume');
    const profile = document.getElementById('barcode_attendance_profile');
    const scanUrl = window.memberAccessConfig?.urls?.barcodeScan;
    const historyUrl = window.memberAccessConfig?.urls?.barcodeHistory;
    const historyBody = document.getElementById('barcode_history_body');
    const historyRefresh = document.getElementById('barcode_history_refresh');
    const csrf = form?.querySelector('input[name="_token"]')?.value;
    const cancelDialog = document.getElementById('barcode-attendance-cancel-dialog');
    const cancelForm = document.getElementById('barcode-attendance-cancel-form');
    const cancelReason = document.getElementById('barcode-attendance-cancel-reason');
    const cancelPerson = document.getElementById('barcode-attendance-cancel-person');
    const cancelError = document.getElementById('barcode-attendance-cancel-error');
    const cancelSubmit = document.getElementById('barcode-attendance-cancel-submit');
    const checkoutDialog = document.getElementById('barcode-attendance-checkout-dialog');
    const checkoutForm = document.getElementById('barcode-attendance-checkout-form');
    const checkoutPerson = document.getElementById('barcode-attendance-checkout-person');
    const checkoutError = document.getElementById('barcode-attendance-checkout-error');
    const checkoutSubmit = document.getElementById('barcode-attendance-checkout-submit');
    let checkoutUrl = '';
    let checkingOut = false;
    let cancelUrl = '';
    let cancelling = false;


    if (!input || !form || !scanUrl || !csrf) return;

    let busy = false;
    let paused = false;
    let context = null;
    let debounceTimer = null;
    let lastKeyTime = 0;
    let scannerKeyCount = 0;
    let scannerFastCount = 0;
    const SCANNER_GAP_MS = 65;
    const SCANNER_IDLE_MS = 140;
    const MIN_SCANNER_LENGTH = 4;

    const focusInput = () => {
        if (!busy && !paused) input.focus();
    };

    // Three distinct, self-contained tones. The browser may require one user
    // gesture to enable sound; the scanner's keypress normally supplies it.
    function playSound(kind) {
        try {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            if (!AudioContextClass) return;
            context ||= new AudioContextClass();
            if (context.state === 'suspended') void context.resume();
            const notes = kind === 'success'
                ? [[880, 0, 0.12], [1175, 0.14, 0.16]]
                : kind === 'debt'
                    ? [[440, 0, 0.24], [330, 0.27, 0.29]]
                    : [[700, 0, 0.13], [520, 0.16, 0.13], [700, 0.32, 0.20]];
            notes.forEach(([frequency, delay, duration]) => {
                const oscillator = context.createOscillator();
                const gain = context.createGain();
                const start = context.currentTime + delay;
                oscillator.type = kind === 'success' ? 'sine' : 'triangle';
                oscillator.frequency.value = frequency;
                gain.gain.setValueAtTime(0.001, start);
                gain.gain.exponentialRampToValueAtTime(0.25, start + 0.015);
                gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
                oscillator.connect(gain).connect(context.destination);
                oscillator.start(start);
                oscillator.stop(start + duration + 0.02);
            });
        } catch (error) { /* Audio must never block check-in. */ }
    }

    // Normal check-in results are audio-only. Errors/review requests still need
    // a visible explanation so reception staff never mistake a failed request
    // for a successful check-in.
    function show(message, status) {
        if (status === 'success' || status === 'debt') return;
        const detail = String(message || 'تعذر إتمام العملية.');
        const isError = status === 'error';
        if (typeof window.showAppToast === 'function') {
            window.showAppToast(isError ? 'error' : 'warning',
                isError ? 'تعذر تسجيل الحضور' : 'مراجعة مطلوبة', detail);
            return;
        }
        // Fallback when the shared toast script has not loaded yet.
        let notice = document.getElementById('barcode_attendance_notice');
        if (!notice) {
            notice = document.createElement('div');
            notice.id = 'barcode_attendance_notice';
            notice.setAttribute('role', 'alert');
            notice.style.cssText = 'position:fixed;top:80px;left:20px;z-index:99999;max-width:min(400px,calc(100vw - 40px));padding:14px 18px;border-radius:12px;background:#fff;color:#222;border:1px solid #f0c2c5;box-shadow:0 8px 24px rgba(0,0,0,.15);font-size:14px;direction:rtl;';
            document.body.appendChild(notice);
        }
        notice.textContent = detail;
        notice.hidden = false;
        clearTimeout(show.noticeTimer);
        show.noticeTimer = setTimeout(() => { notice.hidden = true; }, 6500);
    }

    function translateAttendanceError(message) {
        const text = String(message || '').trim();
        if (/already[\s_-]*checked[\s_-]*in/i.test(text)) {
            return 'العضو مسجّل حضور بالفعل، ولا يمكن تسجيل دخول جديد قبل تسجيل الخروج.';
        }
        return text || 'تعذر تسجيل الحضور، برجاء المحاولة مرة أخرى.';
    }

    function renderHistory(payload) {
        if (!historyBody || typeof payload.html !== 'string') return;
        // The endpoint renders a standalone <tbody> partial. HTML documents
        // cannot contain a bare <tbody> in <body>, so DOMParser drops it.
        // Parse inside a <table> to preserve the table rows and their markup.
        const parsed = new DOMParser().parseFromString(
            `<table>${payload.html}</table>`,
            'text/html'
        );
        const replacement = parsed.querySelector('tbody#attendance-history-rows');
        if (!replacement) throw new Error('استجابة السجل لا تحتوي على صفوف الجدول المتوقعة.');
        historyBody.replaceChildren(...Array.from(replacement.children).map(row => document.importNode(row, true)));
        const count = document.getElementById('barcode_history_count');
        if (count) count.textContent = String(payload.count ?? 0);
        const cards = {
            currently_inside: 'access_stat_currently_inside',
            check_ins_today: 'access_stat_check_ins_today',
            check_outs_today: 'access_stat_check_outs_today',
            qr_operations_today: 'access_stat_qr_operations_today'
        };
        for (const [key, id] of Object.entries(cards)) {
            const el = document.getElementById(id);
            if (el && payload.stats && key in payload.stats) el.textContent = String(payload.stats[key]);
        }
    }

    document.querySelector('.barcode-history')?.addEventListener('click', event => {
        const checkoutButton = event.target.closest('.js-attendance-checkout');
        if (checkoutButton && checkoutDialog && checkoutForm) {
            checkoutUrl = checkoutButton.dataset.checkoutUrl || '';
            checkoutPerson.textContent = checkoutButton.dataset.memberName || 'العضو';
            checkoutError.hidden = true;
            checkoutDialog.showModal();
            return;
        }
        const cancelButton = event.target.closest('.js-attendance-cancel');
        if (cancelButton && cancelDialog && cancelForm) {
            cancelUrl = cancelButton.dataset.cancelUrl || '';
            cancelPerson.textContent = cancelButton.dataset.memberName || 'العضو';
            cancelForm.reset();
            cancelError.hidden = true;
            cancelDialog.showModal();
            cancelReason.focus();
            return;
        }
        const detailButton = event.target.closest('.js-attendance-details');
        if (detailButton) {
            const template = detailButton.closest('tr')?.querySelector('.js-attendance-details-content');
            const dialog = document.getElementById('attendance-history-dialog');
            const content = document.getElementById('attendance-detail-content');
            if (template && dialog && content) {
                content.replaceChildren(template.content.cloneNode(true));
                dialog.showModal();
            }
            return;
        }
        const photoButton = event.target.closest('.js-attendance-photo');
        if (photoButton) {
            const dialog = document.getElementById('attendance-photo-dialog');
            const image = document.getElementById('attendance-photo-image');
            const title = document.getElementById('attendance-photo-title');
            if (dialog && image && photoButton.dataset.photoUrl) {
                image.src = photoButton.dataset.photoUrl;
                image.alt = photoButton.dataset.photoName || '';
                if (title) title.textContent = photoButton.dataset.photoName || 'صورة العضو';
                dialog.showModal();
            }
        }
    });

    checkoutDialog?.querySelectorAll('[data-checkout-close]').forEach(button => {
        button.addEventListener('click', () => { if (!checkingOut) checkoutDialog.close(); });
    });
    checkoutDialog?.addEventListener('close', () => { checkoutUrl = ''; focusInput(); });
    checkoutDialog?.addEventListener('cancel', event => { if (checkingOut) event.preventDefault(); });
    checkoutForm?.addEventListener('submit', async event => {
        event.preventDefault();
        if (checkingOut || !checkoutUrl) return;
        checkingOut = true;
        checkoutSubmit.disabled = true;
        checkoutError.hidden = true;
        try {
            const response = await fetch(checkoutUrl, {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': csrf,
                },
                body: '{}',
            });
            const data = await response.json().catch(() => ({}));
            if (!response.ok) throw new Error(data.message || `تعذر تسجيل الخروج (HTTP ${response.status}).`);
            checkoutDialog.close();
            if (typeof window.showAppToast === 'function') {
                window.showAppToast('success', 'تم تسجيل الخروج', data.message || 'تم تسجيل خروج العضو.');
            }
            await loadHistory();
        } catch (error) {
            checkoutError.textContent = error.message || 'تعذر تسجيل الخروج.';
            checkoutError.hidden = false;
        } finally {
            checkingOut = false;
            checkoutSubmit.disabled = false;
        }
    });

    cancelDialog?.querySelectorAll('[data-cancel-close]').forEach(button => {
        button.addEventListener('click', () => { if (!cancelling) cancelDialog.close(); });
    });
    cancelDialog?.addEventListener('close', () => { cancelUrl = ''; focusInput(); });
    cancelDialog?.addEventListener('cancel', event => { if (cancelling) event.preventDefault(); });

    cancelForm?.addEventListener('submit', async event => {
        event.preventDefault();
        if (cancelling || !cancelUrl) return;
        const reason = cancelReason.value.trim();
        cancelling = true;
        cancelSubmit.disabled = true;
        cancelError.hidden = true;
        try {
            const response = await fetch(cancelUrl, {
                method: 'PATCH',
                credentials: 'same-origin',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': csrf,
                },
                body: JSON.stringify({reason}),
            });
            const data = await response.json().catch(() => ({}));
            if (!response.ok) {
                const detail = data.errors ? Object.values(data.errors).flat().join(' ') : '';
                throw new Error(detail || data.message || `تعذر إلغاء الحضور (HTTP ${response.status}).`);
            }
            cancelDialog.close();
            if (typeof window.showAppToast === 'function') {
                window.showAppToast('success', 'تم إلغاء الحضور', data.message || 'تم إلغاء الحضور بنجاح.');
            }
            await loadHistory();
        } catch (error) {
            cancelError.textContent = error.message || 'تعذر إلغاء الحضور.';
            cancelError.hidden = false;
        } finally {
            cancelling = false;
            cancelSubmit.disabled = false;
        }
    });

    async function loadHistory() {
        if (!historyBody) return;
        if (!historyUrl) {
            historyBody.innerHTML = '<tr><td colspan="10" class="table-empty">رابط تحميل سجل الحضور غير موجود في إعدادات الصفحة.</td></tr>';
            return;
        }
        try {
            const response = await fetch(historyUrl, {
                headers: {'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest'},
                credentials: 'same-origin',
                cache: 'no-store',
            });
            if (!response.ok) {
                let detail = '';
                if (response.headers.get('content-type')?.includes('application/json')) {
                    const errorPayload = await response.json().catch(() => null);
                    detail = errorPayload?.message || '';
                }
                throw new Error(`HTTP ${response.status}${detail ? ` - ${detail}` : ''}`);
            }
            const payload = await response.json();
            renderHistory(payload);
        } catch (error) {
            console.error('[Barcode attendance] History failed:', error);
            const detail = String(error?.message || 'تعذر تحميل سجل الحضور');
            historyBody.innerHTML = '';
            const tr = document.createElement('tr');
            const td = document.createElement('td');
            td.colSpan = 10;
            td.className = 'table-empty';
            td.textContent = `${detail} — اضغط تحديث السجل.`;
            tr.appendChild(td);
            historyBody.appendChild(tr);
        }
    }

    async function scan() {
        if (busy || paused) return;
        clearTimeout(debounceTimer);
        const barcode = input.value.trim();
        if (!barcode) return;
        busy = true;
        input.disabled = true;
        input.value = '';
        scannerKeyCount = 0;
        scannerFastCount = 0;
        lastKeyTime = 0;

        try {
            const response = await fetch(scanUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': csrf,
                    'X-Requested-With': 'XMLHttpRequest',
                },
                body: JSON.stringify({barcode}),
            });
            const rawResponse = await response.text();
            let payload;
            try {
                payload = JSON.parse(rawResponse);
            } catch (parseError) {
                const error = new Error(`HTTP ${response.status}: السيرفر رجّع استجابة غير JSON. راجع Network و Laravel log.`);
                error.httpStatus = response.status;
                throw error;
            }

            if (!response.ok) {
                const message = payload.message
                    || (response.status === 419 ? 'انتهت الجلسة. حدّث الصفحة ثم سجّل الدخول إذا لزم.'
                    : response.status === 403 ? 'ليس لديك صلاحية تسجيل الحضور.'
                    : response.status === 404 ? 'مسار تسجيل الحضور غير موجود. راجع routes و route cache.'
                    : response.status >= 500 ? 'خطأ داخلي بالسيرفر. راجع laravel.log.'
                    : `تعذر إكمال الطلب (HTTP ${response.status}).`);
                const translated = translateAttendanceError(message);
                const isAlreadyCheckedIn = /already[\s_-]*checked[\s_-]*in/i.test(String(message));
                show(isAlreadyCheckedIn ? translated : `${translated} [HTTP ${response.status}]`, 'error');
                return;
            }
            const status = payload.status || 'error';
            show(payload.message, status, payload.member, payload.outstanding);

            if (status === 'success' || status === 'debt') {
                playSound(status);
                void loadHistory();
            } else if (status === 'multiple' || status === 'review') {
                paused = true;
                pause.hidden = false;
                profile.href = payload.profile_url;
                playSound('multiple');
                // Do not auto-open the profile; staff must click the profile link.
            }
        } catch (error) {
            console.error('[Barcode attendance] Scan failed:', error);
            show(`${error.message || 'تعذر الاتصال بالسيرفر.'} لم يتم تأكيد تسجيل الحضور؛ راجع سجل الحضور قبل إعادة المسح.`, 'error');
        } finally {
            busy = false;
            input.disabled = paused;
            focusInput();
        }
    }

    form.addEventListener('submit', event => {
        event.preventDefault();
        void scan();
    });

    // Manual typing is submitted ONLY by Enter or the button.
    // Scanners with an Enter suffix use form submit. For scanners without
    // Enter, recognize a fast stream of separate keypresses before auto-submit.
    input.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === 'Tab') {
            if (event.key === 'Tab' && !busy && !paused && input.value.trim()) {
                event.preventDefault();
                void scan();
            }
            return;
        }
        if (event.ctrlKey || event.altKey || event.metaKey || event.key.length !== 1) {
            scannerKeyCount = 0;
            scannerFastCount = 0;
            return;
        }
        const now = performance.now();
        const gap = lastKeyTime ? now - lastKeyTime : Number.POSITIVE_INFINITY;
        if (gap > SCANNER_GAP_MS) {
            scannerKeyCount = 1;
            scannerFastCount = 0;
        } else {
            scannerKeyCount++;
            scannerFastCount++;
        }
        lastKeyTime = now;
    });

    input.addEventListener('input', () => {
        clearTimeout(debounceTimer);
        if (busy || paused || !input.value.trim()) return;
        // A long, uninterrupted burst is scanner input, not normal manual typing.
        if (input.value.trim().length >= MIN_SCANNER_LENGTH
            && scannerKeyCount >= MIN_SCANNER_LENGTH
            && scannerFastCount >= MIN_SCANNER_LENGTH - 1) {
            debounceTimer = setTimeout(() => void scan(), SCANNER_IDLE_MS);
        }
    });

    resume.addEventListener('click', () => {
        paused = false;
        pause.hidden = true;
        input.disabled = false;
        input.value = '';
        scannerKeyCount = 0;
        scannerFastCount = 0;
        lastKeyTime = 0;
        focusInput();
    });

    document.addEventListener('click', event => {
        if (!pause.contains(event.target) && !event.target.closest('button, a, input, textarea, select')) focusInput();
    });
    historyRefresh?.addEventListener('click', () => void loadHistory());
    window.addEventListener('focus', focusInput);
    void loadHistory();
    focusInput();
})();
