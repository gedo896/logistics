document.addEventListener('DOMContentLoaded', function () {
    const config = window.memberAccessConfig || {};
    const urls = config.urls || {};
    const t = config.translations || {};

    const qrResolveUrl = urls.qrResolve;
    const memberOptionsUrl = urls.memberOptions;
    const manualResolveUrlTemplate = urls.manualResolve;
    const checkInUrlTemplate = urls.checkIn;
    const checkOutUrlTemplate = urls.checkOut;
    const guestCheckInUrlTemplate = urls.guestCheckIn;
    const checkInWithGuestUrlTemplate = urls.checkInWithGuest;
    const memberProfileUrlTemplate = urls.memberProfile;
    const createSubscriptionUrlTemplate = urls.createSubscription;
    const freezeSubscriptionUrlTemplate = urls.freezeSubscription;
    const unfreezeSubscriptionUrlTemplate = urls.unfreezeSubscription;
    const attendanceStatsUrl = urls.stats;
    const groupClassMemberStoreUrlTemplate = urls.groupClassMemberStore;

    const freezeTodayDate = config.freezeTodayDate;

    const csrfToken = document
        .querySelector('meta[name="csrf-token"]')
        ?.getAttribute('content');

    const $ = (id) => document.getElementById(id);


    /*
    |--------------------------------------------------------------------------
    | Main Elements
    |--------------------------------------------------------------------------
    */

    const lookupStage = $('access_lookup_stage');
    const memberStage = $('access_member_stage');
    const memberContainer = $('access_member');

    const errorContainer = $('access_error');
    const successContainer = $('access_success');

    const manualInput = $('member_manual_search');
    const manualResults = $('member_search_results');

    const attendanceAction = $('access_check_action');
    const guestAction = $('access_guest_action');
    const searchAnotherButton = $('access_search_another');

    const cameraIdle = $('access_camera_idle');
    const cameraRunning = $('access_camera_running');
    const cameraStartButton = $('access_camera_start');
    const cameraStopButton = $('access_camera_stop');
    const cameraStatus = $('access_camera_status');
    const cameraStatusText = $('access_camera_status_text');

    const subscriptionSummary = $('access_subscription_summary');
    const accessStatusContainer = $('access_status');

    const subscriptionAction = $('access_subscription_action');
    const subscriptionActionIcon = $('access_subscription_action_icon');
    const subscriptionActionText = $('access_subscription_action_text');
    const noSubscriptionAction = $('access_no_subscription_action');


    /*
    |--------------------------------------------------------------------------
    | Group Classes Elements
    |--------------------------------------------------------------------------
    */

    const activityOptionsContainer = $('access_activity_options');
    const activityOptionsList = $('access_activity_options_list');
    const activityOptionsError = $('access_activity_options_error');

    const groupClassesContainer = $('access_group_classes');
    const groupClassesList = $('access_group_classes_list');
    const groupClassesCount = $('access_group_classes_count');
    const noGroupClasses = $('access_no_group_classes');


    /*
    |--------------------------------------------------------------------------
    | Statistics Elements
    |--------------------------------------------------------------------------
    */

    const statCurrentlyInside = $('access_stat_currently_inside');
    const statCheckInsToday = $('access_stat_check_ins_today');
    const statCheckOutsToday = $('access_stat_check_outs_today');
    const statQrOperationsToday = $('access_stat_qr_operations_today');


    /*
    |--------------------------------------------------------------------------
    | Freeze Subscription Elements
    |--------------------------------------------------------------------------
    */

    const freezeSubscriptionModal = $('freeze_subscription_modal');
    const freezeSubscriptionForm = $('freeze_subscription_form');
    const freezeSubscriptionStartDate = $('freeze_subscription_start_date');
    const freezeSubscriptionEndDate = $('freeze_subscription_end_date');
    const freezeSubscriptionDuration = $('freeze_subscription_duration');
    const freezeSubscriptionReason = $('freeze_subscription_reason');
    const freezeSubscriptionSubmit = $('freeze_subscription_submit');
    const freezeSubscriptionError = $('freeze_subscription_error');


    /*
    |--------------------------------------------------------------------------
    | Unfreeze Subscription Elements
    |--------------------------------------------------------------------------
    */

    const unfreezeSubscriptionModal = $('unfreeze_subscription_modal');
    const unfreezeSubscriptionForm = $('unfreeze_subscription_form');
    const unfreezeSubscriptionReason = $('unfreeze_subscription_reason');
    const unfreezeSubscriptionSubmit = $('unfreeze_subscription_submit');
    const unfreezeSubscriptionError = $('unfreeze_subscription_error');


    /*
    |--------------------------------------------------------------------------
    | Guest Check In Elements
    |--------------------------------------------------------------------------
    */

    const guestCheckInModal = $('guest_check_in_modal');
    const guestCheckInForm = $('guest_check_in_form');
    const guestCheckInError = $('guest_check_in_error');

    const guestCheckInMemberName = $('guest_check_in_member_name');
    const guestCheckInRemaining = $('guest_check_in_remaining');

    const guestCheckInName = $('guest_check_in_name');
    const guestCheckInMobile = $('guest_check_in_mobile');
    const guestCheckInEmail = $('guest_check_in_email');

    const guestCheckInModeSection = $('guest_check_in_mode_section');
    const guestCheckInModeGuest = $('guest_check_in_mode_guest');
    const guestCheckInModeTogether = $('guest_check_in_mode_together');

    const guestCheckInSubmit = $('guest_check_in_submit');


    /*
    |--------------------------------------------------------------------------
    | State
    |--------------------------------------------------------------------------
    */

    let currentMember = null;
    let selectedAttendanceOption = null;
    let attendanceOptionsProvided = false;

    let currentCredentialType = 'manual';
    let currentCredentialReference = null;

    let processingQr = false;
    let cameraStarted = false;
    let cameraStarting = false;

    let processingAttendance = false;
    let processingSubscription = false;
    let processingGuestCheckIn = false;
    let processingGroupClassUuid = null;

    let freezingSubscriptionUuid = null;
    let unfreezingSubscriptionUuid = null;


    /*
    |--------------------------------------------------------------------------
    | Member Search State
    |--------------------------------------------------------------------------
    */

    let searchTimer = null;
    let searchRequest = null;
    let searchQuery = '';
    let searchPage = 1;
    let searchHasMore = false;
    let searchLoading = false;
    let searchVersion = 0;

    const renderedMemberUuids = new Set();

    // Resolve the decoder when the camera starts, not when the page loads.
    let scanner = null;


    /*
    |--------------------------------------------------------------------------
    | Helpers
    |--------------------------------------------------------------------------
    */

    async function parseResponse(response) {
        const contentType = response.headers.get('content-type');

        if (
            !contentType ||
            !contentType.includes('application/json')
        ) {
            throw new Error(
                t.somethingWentWrong
            );
        }

        return response.json();
    }


    function clearMessages() {
        errorContainer.hidden = true;
        successContainer.hidden = true;
    }


    function showSuccess(message) {
        errorContainer.hidden = true;

        successContainer.hidden = false;
        successContainer.textContent =
            message ||
            '';

        setTimeout(() => {
            successContainer.hidden = true;
        }, 3500);
    }


    function showResolveError(message) {
        showLookupStage();

        memberContainer.hidden = true;
        successContainer.hidden = true;

        errorContainer.hidden = false;
        errorContainer.textContent =
            message ||
            t.somethingWentWrong;
    }


    function showAttendanceError(message) {
        successContainer.hidden = true;

        errorContainer.hidden = false;
        errorContainer.textContent =
            message ||
            t.somethingWentWrong;

        if (currentMember) {
            memberContainer.hidden = false;
        }
    }


    function showMemberStage() {
        lookupStage.hidden = true;
        memberStage.hidden = false;
    }


    function showLookupStage() {
        memberStage.hidden = true;
        lookupStage.hidden = false;
        hideOutstandingWarning();
    }


    function setBadge(
        element,
        label,
        badgeClass
    ) {
        if (!element) {
            return;
        }

        element.className =
            'kt-badge kt-badge-outline';

        if (badgeClass) {
            element.classList.add(
                `kt-badge-${badgeClass}`
            );
        }

        element.textContent =
            label ||
            '-';
    }


    /*
    |--------------------------------------------------------------------------
    | Attendance Statistics
    |--------------------------------------------------------------------------
    */

    function renderAttendanceStats(stats) {
        if (!stats) {
            return;
        }

        if (statCurrentlyInside) {
            statCurrentlyInside.textContent =
                stats.currently_inside ?? 0;
        }

        if (statCheckInsToday) {
            statCheckInsToday.textContent =
                stats.check_ins_today ?? 0;
        }

        if (statCheckOutsToday) {
            statCheckOutsToday.textContent =
                stats.check_outs_today ?? 0;
        }

        if (statQrOperationsToday) {
            statQrOperationsToday.textContent =
                stats.qr_operations_today ?? 0;
        }
    }


    async function refreshAttendanceStats() {
        if (!attendanceStatsUrl) {
            return;
        }

        try {
            const response =
                await fetch(
                    attendanceStatsUrl,
                    {
                        method: 'GET',

                        headers: {
                            Accept:
                                'application/json',

                            'X-Requested-With':
                                'XMLHttpRequest',
                        },

                        credentials:
                            'same-origin',
                    }
                );

            const result =
                await parseResponse(
                    response
                );

            if (!response.ok) {
                return;
            }

            renderAttendanceStats(
                result.data ||
                {}
            );
        } catch (error) {
            console.error(
                'Attendance statistics refresh error:',
                error
            );
        }
    }


    /*
    |--------------------------------------------------------------------------
    | Freeze Subscription Modal
    |--------------------------------------------------------------------------
    */

    function getFreezeSubscriptionModalInstance() {
        if (
            !freezeSubscriptionModal ||
            typeof KTModal === 'undefined'
        ) {
            return null;
        }

        return KTModal.getOrCreateInstance(
            freezeSubscriptionModal
        );
    }


    function clearFreezeSubscriptionErrors() {
        freezeSubscriptionError.hidden = true;
        freezeSubscriptionError.textContent = '';

        freezeSubscriptionStartDate
            .classList
            .remove('is-invalid');

        freezeSubscriptionEndDate
            .classList
            .remove('is-invalid');

        freezeSubscriptionReason
            .classList
            .remove('is-invalid');

        $('freeze_subscription_start_date_error')
            .textContent = '';

        $('freeze_subscription_end_date_error')
            .textContent = '';

        $('freeze_subscription_reason_error')
            .textContent = '';
    }


    function showFreezeSubscriptionValidationErrors(errors) {
        if (!errors) {
            return;
        }

        const startDateErrors =
            errors.start_date ||
            [];

        const endDateErrors =
            errors.planned_end_date ||
            [];

        const reasonErrors =
            errors.reason ||
            [];

        if (startDateErrors.length) {
            freezeSubscriptionStartDate
                .classList
                .add('is-invalid');

            $('freeze_subscription_start_date_error')
                .textContent =
                startDateErrors[0];
        }

        if (endDateErrors.length) {
            freezeSubscriptionEndDate
                .classList
                .add('is-invalid');

            $('freeze_subscription_end_date_error')
                .textContent =
                endDateErrors[0];
        }

        if (reasonErrors.length) {
            freezeSubscriptionReason
                .classList
                .add('is-invalid');

            $('freeze_subscription_reason_error')
                .textContent =
                reasonErrors[0];
        }
    }


    function calculateFreezeDuration(
        startDate,
        endDate
    ) {
        if (!startDate || !endDate) {
            return 0;
        }

        const startParts =
            startDate
                .split('-')
                .map(Number);

        const endParts =
            endDate
                .split('-')
                .map(Number);

        const startTimestamp =
            Date.UTC(
                startParts[0],
                startParts[1] - 1,
                startParts[2]
            );

        const endTimestamp =
            Date.UTC(
                endParts[0],
                endParts[1] - 1,
                endParts[2]
            );

        if (
            endTimestamp <
            startTimestamp
        ) {
            return 0;
        }

        return Math.floor(
            (
                endTimestamp -
                startTimestamp
            ) /
            86400000
        ) + 1;
    }


    function updateFreezeDuration() {
        const days =
            calculateFreezeDuration(
                freezeSubscriptionStartDate.value,
                freezeSubscriptionEndDate.value
            );

        freezeSubscriptionDuration.value =
            days > 0
                ? `${days} ${t.days}`
                : '-';
    }


    function openFreezeSubscriptionForm(
        subscriptionUuid
    ) {
        if (!subscriptionUuid) {
            return;
        }

        const modal =
            getFreezeSubscriptionModalInstance();

        if (!modal) {
            showAttendanceError(
                t.somethingWentWrong
            );

            return;
        }

        freezingSubscriptionUuid =
            subscriptionUuid;

        freezeSubscriptionForm.reset();

        clearFreezeSubscriptionErrors();

        freezeSubscriptionStartDate.value =
            freezeTodayDate;

        freezeSubscriptionEndDate.min =
            freezeTodayDate;

        freezeSubscriptionEndDate.value =
            freezeTodayDate;

        updateFreezeDuration();

        modal.show();

        setTimeout(() => {
            freezeSubscriptionEndDate.focus();
        }, 150);
    }


    function showFreezeSubscriptionError(message) {
        freezeSubscriptionError.hidden =
            false;

        freezeSubscriptionError.textContent =
            message ||
            t.somethingWentWrong;
    }


    function setFreezeModalLoading(loading) {
        freezeSubscriptionSubmit.disabled =
            loading;

        freezeSubscriptionEndDate.disabled =
            loading;

        freezeSubscriptionReason.disabled =
            loading;

        if (loading) {
            freezeSubscriptionSubmit.innerHTML = `
                <span class="kt-spinner"></span>

                <span>
                    ${t.processing}
                </span>
            `;

            return;
        }

        freezeSubscriptionSubmit.innerHTML = `
            <i class="ki-filled ki-time"></i>

            <span>
                ${t.confirmFreeze}
            </span>
        `;
    }


    async function freezeSubscription(
        subscriptionUuid,
        startDate,
        plannedEndDate,
        reason = null
    ) {
        if (processingSubscription) {
            return;
        }

        const url =
            freezeSubscriptionUrlTemplate.replace(
                '__SUBSCRIPTION__',
                encodeURIComponent(
                    subscriptionUuid
                )
            );

        processingSubscription = true;

        clearMessages();
        clearFreezeSubscriptionErrors();

        setSubscriptionLoading(true);
        setFreezeModalLoading(true);

        try {
            const response =
                await fetch(
                    url,
                    {
                        method: 'POST',

                        headers: {
                            Accept:
                                'application/json',

                            'Content-Type':
                                'application/json',

                            'X-CSRF-TOKEN':
                            csrfToken,

                            'X-Requested-With':
                                'XMLHttpRequest',
                        },

                        credentials:
                            'same-origin',

                        body:
                            JSON.stringify({
                                start_date:
                                startDate,

                                planned_end_date:
                                plannedEndDate,

                                reason,
                            }),
                    }
                );

            const result =
                await parseResponse(
                    response
                );

            if (
                response.status ===
                422
            ) {
                showFreezeSubscriptionValidationErrors(
                    result.errors
                );
            }

            if (!response.ok) {
                throw new Error(
                    result.message ||
                    t.somethingWentWrong
                );
            }

            const memberUuid =
                currentMember
                    ?.member
                    ?.uuid;

            if (memberUuid) {
                const refreshedData =
                    await fetchMemberAccessData(
                        memberUuid
                    );

                await renderMember(
                    refreshedData
                );
            }

            getFreezeSubscriptionModalInstance()
                ?.hide();

            freezingSubscriptionUuid =
                null;

            freezeSubscriptionForm.reset();

            clearFreezeSubscriptionErrors();

            showSuccess(
                result.message
            );
        } catch (error) {
            showFreezeSubscriptionError(
                error.message
            );
        } finally {
            processingSubscription =
                false;

            setFreezeModalLoading(
                false
            );

            setSubscriptionLoading(
                false
            );
        }
    }


    freezeSubscriptionEndDate.addEventListener(
        'change',
        updateFreezeDuration
    );


    freezeSubscriptionForm.addEventListener(
        'submit',
        async function (event) {
            event.preventDefault();

            if (
                processingSubscription ||
                !freezingSubscriptionUuid
            ) {
                return;
            }

            clearFreezeSubscriptionErrors();

            const startDate =
                freezeSubscriptionStartDate.value;

            const plannedEndDate =
                freezeSubscriptionEndDate.value;

            const reason =
                freezeSubscriptionReason
                    .value
                    .trim();

            if (!startDate) {
                freezeSubscriptionStartDate
                    .classList
                    .add('is-invalid');

                return;
            }

            if (!plannedEndDate) {
                freezeSubscriptionEndDate
                    .classList
                    .add('is-invalid');

                $('freeze_subscription_end_date_error')
                    .textContent =
                    t.freezeEndDateRequired;

                freezeSubscriptionEndDate.focus();

                return;
            }

            const plannedDays =
                calculateFreezeDuration(
                    startDate,
                    plannedEndDate
                );

            if (plannedDays < 1) {
                freezeSubscriptionEndDate
                    .classList
                    .add('is-invalid');

                $('freeze_subscription_end_date_error')
                    .textContent =
                    t.freezeEndDateInvalid;

                freezeSubscriptionEndDate.focus();

                return;
            }

            await freezeSubscription(
                freezingSubscriptionUuid,
                startDate,
                plannedEndDate,
                reason || null
            );
        }
    );


    /*
    |--------------------------------------------------------------------------
    | Unfreeze Subscription Modal
    |--------------------------------------------------------------------------
    */

    function getUnfreezeSubscriptionModalInstance() {
        if (
            !unfreezeSubscriptionModal ||
            typeof KTModal === 'undefined'
        ) {
            return null;
        }

        return KTModal.getOrCreateInstance(
            unfreezeSubscriptionModal
        );
    }


    function clearUnfreezeSubscriptionErrors() {
        if (unfreezeSubscriptionError) {
            unfreezeSubscriptionError.hidden =
                true;

            unfreezeSubscriptionError.textContent =
                '';
        }

        unfreezeSubscriptionReason
            ?.classList
            .remove(
                'is-invalid'
            );

        const reasonError =
            $('unfreeze_subscription_reason_error');

        if (reasonError) {
            reasonError.textContent = '';
        }
    }


    function showUnfreezeSubscriptionValidationErrors(errors) {
        if (!errors) {
            return;
        }

        const reasonErrors =
            errors.reason ||
            [];

        if (
            reasonErrors.length &&
            unfreezeSubscriptionReason
        ) {
            unfreezeSubscriptionReason
                .classList
                .add(
                    'is-invalid'
                );

            $('unfreeze_subscription_reason_error')
                .textContent =
                reasonErrors[0];
        }
    }


    function showUnfreezeSubscriptionError(message) {
        if (!unfreezeSubscriptionError) {
            showAttendanceError(
                message
            );

            return;
        }

        unfreezeSubscriptionError.hidden =
            false;

        unfreezeSubscriptionError.textContent =
            message ||
            t.somethingWentWrong;
    }


    function setUnfreezeModalLoading(loading) {
        if (unfreezeSubscriptionSubmit) {
            unfreezeSubscriptionSubmit.disabled =
                loading;
        }

        if (unfreezeSubscriptionReason) {
            unfreezeSubscriptionReason.disabled =
                loading;
        }

        if (!unfreezeSubscriptionSubmit) {
            return;
        }

        if (loading) {
            unfreezeSubscriptionSubmit.innerHTML = `
                <span class="kt-spinner"></span>

                <span>
                    ${t.processing}
                </span>
            `;

            return;
        }

        unfreezeSubscriptionSubmit.innerHTML = `
            <i class="ki-filled ki-check-circle"></i>

            <span>
                ${t.confirmUnfreeze}
            </span>
        `;
    }


    function openUnfreezeSubscriptionForm(
        subscriptionUuid
    ) {
        if (!subscriptionUuid) {
            return;
        }

        const modal =
            getUnfreezeSubscriptionModalInstance();

        if (!modal) {
            showAttendanceError(
                t.somethingWentWrong
            );

            return;
        }

        unfreezingSubscriptionUuid =
            subscriptionUuid;

        unfreezeSubscriptionForm?.reset();

        clearUnfreezeSubscriptionErrors();

        modal.show();

        setTimeout(() => {
            unfreezeSubscriptionReason?.focus();
        }, 150);
    }


    async function unfreezeSubscription(
        subscriptionUuid,
        reason = null
    ) {
        if (processingSubscription) {
            return;
        }

        if (!unfreezeSubscriptionUrlTemplate) {
            showUnfreezeSubscriptionError(
                t.somethingWentWrong
            );

            return;
        }

        const url =
            unfreezeSubscriptionUrlTemplate.replace(
                '__SUBSCRIPTION__',
                encodeURIComponent(
                    subscriptionUuid
                )
            );

        processingSubscription =
            true;

        clearMessages();
        clearUnfreezeSubscriptionErrors();

        setSubscriptionLoading(
            true
        );

        setUnfreezeModalLoading(
            true
        );

        try {
            const response =
                await fetch(
                    url,
                    {
                        method: 'POST',

                        headers: {
                            Accept:
                                'application/json',

                            'Content-Type':
                                'application/json',

                            'X-CSRF-TOKEN':
                            csrfToken,

                            'X-Requested-With':
                                'XMLHttpRequest',
                        },

                        credentials:
                            'same-origin',

                        body:
                            JSON.stringify({
                                reason,
                            }),
                    }
                );

            const result =
                await parseResponse(
                    response
                );

            if (
                response.status ===
                422
            ) {
                showUnfreezeSubscriptionValidationErrors(
                    result.errors
                );
            }

            if (!response.ok) {
                throw new Error(
                    result.message ||
                    t.somethingWentWrong
                );
            }

            const memberUuid =
                currentMember
                    ?.member
                    ?.uuid;

            if (memberUuid) {
                const refreshedData =
                    await fetchMemberAccessData(
                        memberUuid
                    );

                await renderMember(
                    refreshedData
                );
            }

            getUnfreezeSubscriptionModalInstance()
                ?.hide();

            unfreezingSubscriptionUuid =
                null;

            unfreezeSubscriptionForm?.reset();

            clearUnfreezeSubscriptionErrors();

            showSuccess(
                result.message
            );
        } catch (error) {
            showUnfreezeSubscriptionError(
                error.message
            );
        } finally {
            processingSubscription =
                false;

            setUnfreezeModalLoading(
                false
            );

            setSubscriptionLoading(
                false
            );
        }
    }


    unfreezeSubscriptionForm?.addEventListener(
        'submit',
        async function (event) {
            event.preventDefault();

            if (
                processingSubscription ||
                !unfreezingSubscriptionUuid
            ) {
                return;
            }

            clearUnfreezeSubscriptionErrors();

            const reason =
                unfreezeSubscriptionReason
                    ?.value
                    ?.trim() ||
                null;

            await unfreezeSubscription(
                unfreezingSubscriptionUuid,
                reason
            );
        }
    );


    /*
    |--------------------------------------------------------------------------
    | Subscription Action
    |--------------------------------------------------------------------------
    */

    noSubscriptionAction.addEventListener(
        'click',
        function () {
            subscriptionAction.click();
        }
    );


    subscriptionAction.addEventListener(
        'click',
        function () {
            if (processingSubscription) {
                return;
            }

            const action =
                this.dataset.action ||
                'create';

            if (action === 'create') {
                const createUrl =
                    this.dataset.createUrl;

                if (createUrl) {
                    window.location.href =
                        createUrl;
                }

                return;
            }

            const subscriptionUuid =
                this.dataset
                    .subscriptionUuid;

            if (!subscriptionUuid) {
                return;
            }

            if (action === 'freeze') {
                openFreezeSubscriptionForm(
                    subscriptionUuid
                );

                return;
            }

            if (action === 'unfreeze') {
                openUnfreezeSubscriptionForm(
                    subscriptionUuid
                );
            }
        }
    );


    /*
    |--------------------------------------------------------------------------
    | Guest Check In Modal
    |--------------------------------------------------------------------------
    */

    function getGuestCheckInModalInstance() {
        if (
            !guestCheckInModal ||
            typeof KTModal === 'undefined'
        ) {
            return null;
        }

        return KTModal.getOrCreateInstance(
            guestCheckInModal
        );
    }


    function memberIsCurrentlyCheckedIn() {
        return Boolean(
            currentMember
                ?.attendance
                ?.is_checked_in
        );
    }


    function getGuestCheckInMode() {
        /*
        |--------------------------------------------------------------------------
        | Checked In Member
        |--------------------------------------------------------------------------
        |
        | If the member is already inside, the only valid flow is Guest Only.
        |
        */

        if (memberIsCurrentlyCheckedIn()) {
            return 'guest';
        }

        return guestCheckInModeTogether?.checked
            ? 'member_with_guest'
            : 'guest';
    }


    function configureGuestCheckInMode() {
        const memberCheckedIn =
            memberIsCurrentlyCheckedIn();

        /*
        |--------------------------------------------------------------------------
        | Member Already Checked In
        |--------------------------------------------------------------------------
        */

        if (memberCheckedIn) {
            if (guestCheckInModeSection) {
                guestCheckInModeSection.hidden =
                    true;
            }

            if (guestCheckInModeGuest) {
                guestCheckInModeGuest.checked =
                    true;
            }

            if (guestCheckInModeTogether) {
                guestCheckInModeTogether.checked =
                    false;
            }

            updateGuestCheckInSubmitText();

            return;
        }


        /*
        |--------------------------------------------------------------------------
        | Member Not Checked In
        |--------------------------------------------------------------------------
        */

        if (guestCheckInModeSection) {
            guestCheckInModeSection.hidden =
                false;
        }

        if (guestCheckInModeGuest) {
            guestCheckInModeGuest.checked =
                false;
        }

        if (guestCheckInModeTogether) {
            guestCheckInModeTogether.checked =
                true;
        }

        updateGuestCheckInSubmitText();
    }


    function updateGuestCheckInSubmitText() {
        /*
        |--------------------------------------------------------------------------
        | Dynamic Reference
        |--------------------------------------------------------------------------
        |
        | The submit button HTML is replaced during loading, therefore the
        | span must be resolved again instead of keeping an old DOM reference.
        |
        */

        const submitText =
            $('guest_check_in_submit_text');

        if (!submitText) {
            return;
        }

        if (
            getGuestCheckInMode() ===
            'member_with_guest'
        ) {
            submitText.textContent =
                t.checkInMemberAndGuest ||
                t.memberAndGuest ||
                'Member + Guest';

            return;
        }

        submitText.textContent =
            t.checkInGuest ||
            'Check In Guest';
    }


    function clearGuestCheckInErrors() {
        if (guestCheckInError) {
            guestCheckInError.hidden =
                true;

            guestCheckInError.textContent =
                '';
        }

        [
            guestCheckInName,
            guestCheckInMobile,
            guestCheckInEmail,
        ].forEach((element) => {
            element
                ?.classList
                .remove(
                    'is-invalid'
                );
        });

        [
            'guest_check_in_name_error',
            'guest_check_in_mobile_error',
            'guest_check_in_email_error',
        ].forEach((id) => {
            const element =
                $(id);

            if (element) {
                element.textContent = '';
            }
        });
    }


    function showGuestCheckInError(message) {
        if (!guestCheckInError) {
            showAttendanceError(
                message
            );

            return;
        }

        guestCheckInError.hidden =
            false;

        guestCheckInError.textContent =
            message ||
            t.somethingWentWrong;
    }


    function showGuestCheckInValidationErrors(errors) {
        if (!errors) {
            return;
        }

        const fields = {
            guest_name: {
                input:
                guestCheckInName,

                error:
                    $('guest_check_in_name_error'),
            },

            guest_mobile: {
                input:
                guestCheckInMobile,

                error:
                    $('guest_check_in_mobile_error'),
            },

            guest_email: {
                input:
                guestCheckInEmail,

                error:
                    $('guest_check_in_email_error'),
            },
        };

        Object.entries(fields)
            .forEach(
                ([field, elements]) => {
                    const messages =
                        errors[field] ||
                        [];

                    if (!messages.length) {
                        return;
                    }

                    elements.input
                        ?.classList
                        .add(
                            'is-invalid'
                        );

                    if (elements.error) {
                        elements.error.textContent =
                            messages[0];
                    }
                }
            );
    }


    function setGuestCheckInLoading(loading) {
        processingGuestCheckIn =
            loading;

        [
            guestCheckInName,
            guestCheckInMobile,
            guestCheckInEmail,
            guestCheckInModeGuest,
            guestCheckInModeTogether,
        ].forEach((element) => {
            if (element) {
                element.disabled =
                    loading;
            }
        });

        if (!guestCheckInSubmit) {
            return;
        }

        guestCheckInSubmit.disabled =
            loading;

        if (loading) {
            guestCheckInSubmit.innerHTML = `
                <span class="kt-spinner"></span>

                <span>
                    ${t.processing}
                </span>
            `;

            return;
        }

        guestCheckInSubmit.innerHTML = `
            <i class="ki-filled ki-check-circle"></i>

            <span id="guest_check_in_submit_text"></span>
        `;

        updateGuestCheckInSubmitText();
    }


    function renderGuestVisitRemaining(
        guestVisit
    ) {
        if (!guestCheckInRemaining) {
            return;
        }

        if (guestVisit?.is_unlimited) {
            guestCheckInRemaining.textContent =
                t.unlimited ||
                'Unlimited';

            return;
        }

        guestCheckInRemaining.textContent =
            String(
                guestVisit
                    ?.remaining_count ??
                0
            );
    }


    function openGuestCheckInForm() {
        if (
            !currentMember ||
            !currentMember
                ?.guest_visit
                ?.can_add_guest
        ) {
            return;
        }

        const modal =
            getGuestCheckInModalInstance();

        if (!modal) {
            showAttendanceError(
                t.somethingWentWrong
            );

            return;
        }

        guestCheckInForm.reset();

        clearGuestCheckInErrors();

        if (guestCheckInMemberName) {
            guestCheckInMemberName.textContent =
                currentMember
                    ?.member
                    ?.name ||
                '-';
        }

        renderGuestVisitRemaining(
            currentMember.guest_visit
        );


        /*
        |--------------------------------------------------------------------------
        | Configure Check In Mode
        |--------------------------------------------------------------------------
        |
        | Checked-in member:
        |   - Hide check-in mode.
        |   - Force Guest Only.
        |
        | Checked-out member:
        |   - Show check-in mode.
        |   - Default to Member + Guest.
        |
        */

        configureGuestCheckInMode();

        modal.show();

        setTimeout(() => {
            guestCheckInName?.focus();
        }, 150);
    }


    async function submitGuestCheckIn() {
        if (
            processingGuestCheckIn ||
            !currentMember
        ) {
            return;
        }

        const memberUuid =
            currentMember
                ?.member
                ?.uuid;

        if (!memberUuid) {
            return;
        }

        clearGuestCheckInErrors();

        const guestName =
            guestCheckInName
                ?.value
                ?.trim() ||
            '';

        const guestMobile =
            guestCheckInMobile
                ?.value
                ?.trim() ||
            null;

        const guestEmail =
            guestCheckInEmail
                ?.value
                ?.trim() ||
            null;

        if (!guestName) {
            guestCheckInName
                ?.classList
                .add(
                    'is-invalid'
                );

            const error =
                $('guest_check_in_name_error');

            if (error) {
                error.textContent =
                    t.guestNameRequired ||
                    'Guest name is required.';
            }

            guestCheckInName?.focus();

            return;
        }

        const mode =
            getGuestCheckInMode();

        const urlTemplate =
            mode === 'member_with_guest'
                ? checkInWithGuestUrlTemplate
                : guestCheckInUrlTemplate;

        if (!urlTemplate) {
            showGuestCheckInError(
                t.somethingWentWrong
            );

            return;
        }

        const url =
            urlTemplate.replace(
                '__MEMBER__',
                encodeURIComponent(
                    memberUuid
                )
            );

        setGuestCheckInLoading(
            true
        );

        clearMessages();

        try {
            const response =
                await fetch(
                    url,
                    {
                        method: 'POST',

                        headers: {
                            Accept:
                                'application/json',

                            'Content-Type':
                                'application/json',

                            'X-CSRF-TOKEN':
                            csrfToken,

                            'X-Requested-With':
                                'XMLHttpRequest',
                        },

                        credentials:
                            'same-origin',

                        body:
                            JSON.stringify({
                                guest_name:
                                guestName,

                                guest_mobile:
                                guestMobile,

                                guest_email:
                                guestEmail,

                                credential_type:
                                currentCredentialType,

                                credential_reference:
                                currentCredentialReference,

                                access_point:
                                    'front_desk',

                                auto_checkout_after_minutes:
                                    60,
                            }),
                    }
                );

            const result =
                await parseResponse(
                    response
                );

            if (
                response.status ===
                422
            ) {
                showGuestCheckInValidationErrors(
                    result.errors
                );
            }

            if (!response.ok) {
                throw new Error(
                    result.message ||
                    t.somethingWentWrong
                );
            }


            /*
            |--------------------------------------------------------------------------
            | Refresh Member
            |--------------------------------------------------------------------------
            */

            const refreshedData =
                await fetchMemberAccessData(
                    memberUuid
                );

            await renderMember(
                refreshedData
            );


            /*
            |--------------------------------------------------------------------------
            | Refresh Statistics
            |--------------------------------------------------------------------------
            */

            await refreshAttendanceStats();


            /*
            |--------------------------------------------------------------------------
            | Close Modal
            |--------------------------------------------------------------------------
            */

            getGuestCheckInModalInstance()
                ?.hide();

            guestCheckInForm.reset();

            clearGuestCheckInErrors();

            showSuccess(
                result.message
            );
        } catch (error) {
            showGuestCheckInError(
                error.message
            );
        } finally {
            setGuestCheckInLoading(
                false
            );
        }
    }


    guestAction?.addEventListener(
        'click',
        openGuestCheckInForm
    );


    guestCheckInModeGuest
        ?.addEventListener(
            'change',
            updateGuestCheckInSubmitText
        );


    guestCheckInModeTogether
        ?.addEventListener(
            'change',
            updateGuestCheckInSubmitText
        );


    guestCheckInForm
        ?.addEventListener(
            'submit',
            async function (event) {
                event.preventDefault();

                await submitGuestCheckIn();
            }
        );


    /*
    |--------------------------------------------------------------------------
    | Camera / QR
    |--------------------------------------------------------------------------
    */

    cameraStartButton.addEventListener(
        'click',
        startCamera
    );


    cameraStopButton.addEventListener(
        'click',
        stopCamera
    );


    // QR-only audio feedback. Unlock Web Audio from the camera button gesture.
    let qrAudioContext = null;
    let lastQrSound = { credential: null, type: null, time: 0 };

    function unlockQrAudio() {
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (!AudioContext) return;
            if (!qrAudioContext || qrAudioContext.state === 'closed') {
                qrAudioContext = new AudioContext();
            }
            if (qrAudioContext.state === 'suspended') {
                qrAudioContext.resume().catch(() => {});
            }
        } catch (_) { /* Sound is optional and must never block attendance. */ }
    }

    function playQrFeedback(type, credential) {
        try {
            const audio = qrAudioContext;
            if (!audio || audio.state !== 'running') return;
            const now = performance.now();
            if (lastQrSound.credential === credential && lastQrSound.type === type &&
                now - lastQrSound.time < 3500) return;
            lastQrSound = { credential, type, time: now };
            const notes = type === 'outstanding' ? [[523.25, 0, .13], [440, .19, .18]] :
                type === 'error' ? [[329.63, 0, .18]] : [[659.25, 0, .17]];
            const start = audio.currentTime + .01;
            for (const [frequency, delay, duration] of notes) {
                const oscillator = audio.createOscillator();
                const gain = audio.createGain();
                const at = start + delay;
                oscillator.type = 'sine';
                oscillator.frequency.value = frequency;
                gain.gain.setValueAtTime(.0001, at);
                gain.gain.exponentialRampToValueAtTime(.30, at + .025);
                gain.gain.exponentialRampToValueAtTime(.0001, at + duration);
                oscillator.connect(gain);
                gain.connect(audio.destination);
                oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
                oscillator.start(at);
                oscillator.stop(at + duration + .01);
            }
        } catch (_) { /* Keep the scanner operational if audio fails. */ }
    }

    function decodeTrackingImage(data, width, height, mode) {
        if (mode === 1 || mode === 2 || mode === 4 || mode === 5) {
            // Local contrast normalization on overlapping neighborhoods (integral image).
            // Preserve original color frames for the other passes.
            const gray = new Uint8Array(width * height);
            const stride = width + 1;
            const integral = new Float64Array(stride * (height + 1));
            for (let y = 0; y < height; y++) {
                let sum = 0;
                for (let x = 0; x < width; x++) {
                    const i = y * width + x, j = i * 4;
                    const value = mode === 2 ? data[j + 2] : mode === 4
                        ? Math.min(data[j], data[j + 1], data[j + 2]) : data[j + 1];
                    gray[i] = value;
                    sum += value;
                    integral[(y + 1) * stride + x + 1] = integral[y * stride + x + 1] + sum;
                }
            }
            const radius = Math.max(8, Math.round(width / 55));
            for (let y = 0; y < height; y++) {
                const top = Math.max(0, y - radius), bottom = Math.min(height, y + radius + 1);
                for (let x = 0; x < width; x++) {
                    const left = Math.max(0, x - radius), right = Math.min(width, x + radius + 1);
                    const mean = (integral[bottom * stride + right] - integral[top * stride + right]
                        - integral[bottom * stride + left] + integral[top * stride + left]) / ((right - left) * (bottom - top));
                    const i = y * width + x, j = i * 4;
                    let value = gray[i];
                    if (mode === 5 && x > 0 && x < width - 1 && y > 0 && y < height - 1) {
                        value = (value * 4 + gray[i - 1] + gray[i + 1] + gray[i - width] + gray[i + width]) / 8;
                    }
                    data[j] = data[j + 1] = data[j + 2] = Math.max(0, Math.min(255, 145 + (value - mean) * 3));
                }
            }
        }
        return self.jsQR(data, width, height, {
            inversionAttempts: mode === 3 ? 'attemptBoth' : 'dontInvert',
        });
    }

    function createTrackingScanner() {
        const reader = $('member_qr_reader');
        const shell = reader.closest('.member-access-reader-shell');
        const namespace = 'http://www.w3.org/2000/svg';
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d', { willReadFrequently: true });

        let stream = null;
        let video = null;
        let overlay = null;
        let outline = null;
        let frameId = 0;
        let generation = 0;
        let lastScan = 0;
        let lastSeen = 0;
        let target = null;
        let displayed = null;
        let candidate = null;
        let candidateSince = 0;
        let worker = null;
        let workerReady = false;
        let workerTimer = 0;
        let workerUrl = null;
        let busy = false;
        let scanIndex = 0;
        let exposureBusy = false;
        let lastExposureChange = 0;
        let exposureLevel = 0;
        let originalExposure = 0;
        let exposureRange = null;
        let brightFrames = 0;
        let darkFrames = 0;
        let manualRange = null;
        let manualBaseline = null;
        let manualPhase = 0;
        let manualUntil = 0;
        let originalCamera = null;
        let settlingUntil = 0;

        async function configureCamera(track, session) {
            const caps = track.getCapabilities?.() || {};
            const settings = track.getSettings?.() || {};
            for (const key of ['focusMode', 'exposureMode']) {
                if (Array.isArray(caps[key]) && caps[key].includes('continuous')) {
                    try { await track.applyConstraints({ advanced: [{ [key]: 'continuous' }] }); }
                    catch (_) { /* Optional hardware feature. */ }
                }
                if (session !== generation) return;
            }
            originalCamera = settings;
            const timeRange = caps.exposureTime;
            if (caps.exposureMode?.includes('manual') && caps.exposureMode?.includes('continuous') &&
                timeRange && Number.isFinite(timeRange.min) && Number.isFinite(timeRange.max)) {
                manualRange = timeRange;
            }
            const range = caps.exposureCompensation;
            if (range && Number.isFinite(range.min) && Number.isFinite(range.max)) {
                exposureRange = range;
                originalExposure = exposureLevel = Number(settings.exposureCompensation ?? 0);
            }
            reader.dataset.qrExposure = exposureRange ? 'adaptive' : manualRange ? 'adaptive-manual' : 'software-only';
        }

        function adjustExposure(data, session) {
            if (!exposureRange && manualRange) {
                adjustManualExposure(data, session);
                return;
            }
            if (!exposureRange || exposureBusy || performance.now() - lastExposureChange < 900) return;
            let bright = 0, dark = 0, count = 0;
            for (let i = 0; i < data.length; i += 64) {
                const g = data[i + 1];
                if (g >= 245 && data[i] >= 245 && data[i + 2] >= 245) bright++;
                if (g < 55) dark++;
                count++;
            }
            brightFrames = bright / count > .035 ? brightFrames + 1 : 0;
            darkFrames = bright / count < .008 && dark / count > .4 ? darkFrames + 1 : 0;
            if (brightFrames < 3 && darkFrames < 4) return;
            const step = exposureRange.step > 0 ? exposureRange.step : .1;
            const desired = brightFrames >= 3 ? exposureLevel - .5 : Math.min(originalExposure, exposureLevel + .5);
            const bounded = Math.max(exposureRange.min, originalExposure - 2, Math.min(exposureRange.max, desired));
            const next = Math.max(exposureRange.min, Math.min(exposureRange.max,
                exposureRange.min + Math.round((bounded - exposureRange.min) / step) * step));
            brightFrames = darkFrames = 0;
            if (Math.abs(next - exposureLevel) < step / 2) return;
            const track = stream?.getVideoTracks()[0];
            if (!track) return;
            exposureBusy = true;
            lastExposureChange = performance.now();
            track.applyConstraints({ advanced: [{ exposureCompensation: next }] })
                .then(() => {
                    if (session !== generation) return;
                    const applied = track.getSettings?.().exposureCompensation;
                    if (!Number.isFinite(applied) || Math.abs(applied - next) > step) {
                        exposureRange = null;
                        reader.dataset.qrExposure = 'software-only';
                    } else {
                        exposureLevel = applied;
                        reader.dataset.qrExposureValue = String(applied);
                    }
                })
                .catch(() => {
                    if (session === generation) {
                        exposureRange = null;
                        reader.dataset.qrExposure = 'software-only';
                    }
                })
                .finally(() => { if (session === generation) exposureBusy = false; });
        }

        function adjustManualExposure(data, session) {
            const now = performance.now();
            if (exposureBusy || now < settlingUntil || now - lastExposureChange < 900) return;
            const track = stream?.getVideoTracks()[0];
            if (!track) return;
            let clipped = 0, count = 0;
            for (let i = 0; i < data.length; i += 64) {
                if (data[i] >= 245 && data[i + 1] >= 245 && data[i + 2] >= 245) clipped++;
                count++;
            }
            // A bright phone may occupy only a small part of the image.
            brightFrames = clipped / Math.max(1, count) > .012 ? brightFrames + 1 : 0;
            if (!manualPhase && brightFrames < 3) return;
            if (manualPhase && now < manualUntil) return;
            const settings = track.getSettings();
            if (!manualPhase) {
                manualBaseline = Number(settings.exposureTime);
                if (!Number.isFinite(manualBaseline) || manualBaseline <= 0) return;
            }
            const ratios = [.70, .50, .35];
            const phase = manualPhase;
            const step = manualRange.step || 1;
            const value = Math.max(manualRange.min, Math.min(manualRange.max,
                manualRange.min + Math.round((manualBaseline * (ratios[phase] || 1) - manualRange.min) / step) * step));
            const restore = phase >= ratios.length || (phase > 0 && brightFrames === 0 && phase >= 2);
            const patch = restore ? { exposureMode: 'continuous' } : { exposureMode: 'manual', exposureTime: value };
            exposureBusy = true;
            lastExposureChange = now;
            track.applyConstraints({ advanced: [patch] }).then(() => {
                if (session !== generation) return;
                const applied = track.getSettings();
                if (applied.exposureMode !== patch.exposureMode || (!restore && Math.abs(applied.exposureTime - value) > step)) {
                    manualRange = null;
                    reader.dataset.qrExposure = 'software-only';
                    track.applyConstraints({ advanced: [{ exposureMode: 'continuous' }] }).catch(() => {});
                    return;
                }
                manualPhase = restore ? 0 : phase + 1;
                manualUntil = performance.now() + 1000;
                settlingUntil = performance.now() + 220;
                brightFrames = 0;
                reader.dataset.qrExposureValue = String(applied.exposureTime ?? '');
                reader.dataset.qrExposureMode = applied.exposureMode;
            }).catch(() => {
                if (session !== generation) return;
                manualRange = null;
                reader.dataset.qrExposure = 'software-only';
                track.applyConstraints({ advanced: [{ exposureMode: 'continuous' }] }).catch(() => {});
            }).finally(() => { if (session === generation) exposureBusy = false; });
        }

        function releaseWorker() {
            clearTimeout(workerTimer);
            worker?.terminate();
            if (workerUrl) URL.revokeObjectURL(workerUrl);
            worker = null;
            workerUrl = null;
            workerReady = false;
            busy = false;
        }

        function resetTracking() {
            target = null;
            displayed = null;
            candidate = null;
            candidateSince = 0;
            lastSeen = 0;
            shell.classList.remove('is-qr-tracking', 'is-qr-valid');
            outline?.removeAttribute('d');
        }

        function stop() {
            generation++;
            releaseWorker();
            reader.removeAttribute('data-qr-engine');
            delete reader.dataset.qrExposure;
            delete reader.dataset.qrExposureValue;
            exposureRange = null;
            manualRange = null;
            manualPhase = 0;
            manualUntil = settlingUntil = 0;
            delete reader.dataset.qrExposureMode;
            delete reader.dataset.qrNative;
            delete reader.dataset.qrDecodeMs;
            exposureBusy = false;
            brightFrames = darkFrames = 0;
            lastExposureChange = 0;
            cancelAnimationFrame(frameId);
            frameId = 0;
            stream?.getTracks().forEach((track) => {
                // Release promptly; restoration is best-effort before stopping the track.
                const restore = {};
                if (originalCamera?.exposureMode) restore.exposureMode = originalCamera.exposureMode;
                if (originalCamera?.exposureMode === 'manual') restore.exposureTime = originalCamera.exposureTime;
                if (Number.isFinite(originalCamera?.exposureCompensation)) restore.exposureCompensation = originalCamera.exposureCompensation;
                if (Object.keys(restore).length) {
                    const timer = setTimeout(() => track.stop(), 350);
                    track.applyConstraints({ advanced: [restore] }).catch(() => {}).finally(() => { clearTimeout(timer); track.stop(); });
                } else track.stop();
            });
            originalCamera = null;
            stream = null;
            resetTracking();

            if (video) {
                video.pause();
                video.srcObject = null;
                video.remove();
                video = null;
            }

            overlay?.remove();
            overlay = null;
            outline = null;
        }

        function drawTrackingFrame() {
            if (!target || !video || !outline) {
                return;
            }

            const bounds = video.getBoundingClientRect();
            const parent = shell.getBoundingClientRect();
            const scale = Math.min(
                bounds.width / video.videoWidth,
                bounds.height / video.videoHeight
            );
            const width = video.videoWidth * scale;
            const height = video.videoHeight * scale;
            const left = bounds.left - parent.left + (bounds.width - width) / 2;
            const top = bounds.top - parent.top + (bounds.height - height) / 2;

            // Normalize decoder coordinates, then account for object-fit: contain.
            const points = target.map((point) => ({
                x: left + point.x * width,
                y: top + point.y * height,
            }));

            if (!displayed) {
                const size = Math.min(190, parent.width * .65, parent.height * .65);
                const x = (parent.width - size) / 2;
                const y = (parent.height - size) / 2;
                displayed = [
                    { x, y }, { x: x + size, y },
                    { x: x + size, y: y + size }, { x, y: y + size },
                ];
            }

            displayed = displayed.map((point, index) => ({
                x: point.x + (points[index].x - point.x) * .5,
                y: point.y + (points[index].y - point.y) * .5,
            }));

            overlay.setAttribute('viewBox', `0 0 ${parent.width} ${parent.height}`);

            // Four independent corner brackets follow rotation and perspective.
            const path = displayed.map((point, index) => {
                const previous = displayed[(index + 3) % 4];
                const next = displayed[(index + 1) % 4];
                const a = {
                    x: point.x + (previous.x - point.x) * .25,
                    y: point.y + (previous.y - point.y) * .25,
                };
                const b = {
                    x: point.x + (next.x - point.x) * .25,
                    y: point.y + (next.y - point.y) * .25,
                };
                return `M ${a.x} ${a.y} L ${point.x} ${point.y} L ${b.x} ${b.y}`;
            }).join(' ');

            outline.setAttribute('d', path);
            shell.classList.add('is-qr-tracking');
        }

        async function start(cameraId, options, onSuccess, onError) {
            stop();
            const session = generation;
            const media = await navigator.mediaDevices.getUserMedia({
                audio: false,
                video: { deviceId: { exact: cameraId }, width: { ideal: 1920, max: 1920 }, height: { ideal: 1080, max: 1080 } },
            });

            if (session !== generation) {
                media.getTracks().forEach((track) => track.stop());
                return;
            }

            stream = media;

            try {
                video = document.createElement('video');
                video.autoplay = true;
                video.muted = true;
                video.playsInline = true;
                video.srcObject = stream;
                reader.replaceChildren(video);
                reader.dataset.qrEngine = 'jsQR-full-frame';

                overlay = document.createElementNS(namespace, 'svg');
                overlay.classList.add('member-access-qr-tracking');
                overlay.setAttribute('aria-hidden', 'true');
                outline = document.createElementNS(namespace, 'path');
                overlay.appendChild(outline);
                shell.appendChild(overlay);

                await video.play();
                if (session !== generation) {
                    return;
                }

                await configureCamera(stream.getVideoTracks()[0], session);
                if (session !== generation) return;
                lastScan = -Infinity;
                scanIndex = 0;
                const interval = 1000 / (options.fps || 20);
                let lastVideoTime = -1;
                let scanStarted = 0;
                let nativeDetector = null;
                // Optional native fast path; jsQR remains available on every browser.
                try {
                    if (typeof window.BarcodeDetector === 'function') {
                        nativeDetector = new window.BarcodeDetector({ formats: ['qr_code'] });
                    }
                } catch (_) { /* Unsupported native decoder. */ }
                reader.dataset.qrNative = nativeDetector ? 'available' : 'unavailable';

                let exposureSample = null;
                function accept(result, width, height) {
                    if (session !== generation || !video) return;
                    const now = performance.now();
                    if (result && result.location) {
                        const location = result.location;
                        target = [location.topLeftCorner, location.topRightCorner,
                            location.bottomRightCorner, location.bottomLeftCorner].map((point) => ({
                            x: point.x / width,
                            y: point.y / height,
                        }));
                        lastSeen = now;
                        const valid = result.data.startsWith('GYM:ACCESS:') && Boolean(result.data.substring(11).trim());
                        shell.classList.toggle('is-qr-valid', valid);
                        if (candidate !== result.data) {
                            candidate = result.data;
                            candidateSince = now;
                        }
                        // Start member lookup immediately; no artificial paint delay.
                        if (!processingQr && valid) {
                            reader.dataset.qrDecodeMs = String(Math.round(now - scanStarted));
                            drawTrackingFrame();
                            onSuccess(result.data);
                        }
                    } else {
                        if (exposureSample) adjustExposure(exposureSample, session);
                        if (now - lastSeen > 800) resetTracking();
                    }
                }

                if (typeof Worker === 'function') {
                    try {
                        const code = `importScripts('https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js');
                            ${decodeTrackingImage.toString()}
                            self.onmessage = ({data: m}) => {
                                try {
                                    const result = decodeTrackingImage(new Uint8ClampedArray(m.buffer), m.width, m.height, m.mode);
                                    self.postMessage({result: result ? {data: result.data, location: result.location} : null, width: m.width, height: m.height});
                                } catch (error) { self.postMessage({error: String(error)}); }
                            };
                            self.postMessage({ready: true});`;
                        workerUrl = URL.createObjectURL(new Blob([code], {type: 'text/javascript'}));
                        worker = new Worker(workerUrl);
                        workerTimer = setTimeout(releaseWorker, 2500);
                        worker.onerror = releaseWorker;
                        worker.onmessage = ({data: message}) => {
                            if (session !== generation) return;
                            clearTimeout(workerTimer);
                            if (message.ready) {
                                workerReady = true;
                                reader.dataset.qrEngine = 'jsQR-worker';
                                return;
                            }
                            busy = false;
                            if (message.error) { releaseWorker(); return; }
                            accept(message.result, message.width, message.height);
                        };
                    } catch (error) { releaseWorker(); }
                }

                function decodeFrame(width, height, mode) {
                    const image = context.getImageData(0, 0, width, height);
                    // Preserve the original sparse exposure sampling and recovery behavior.
                    exposureSample = new Uint8ClampedArray(Math.ceil(image.data.length / 256) * 64);
                    for (let i = 0, j = 0; i < image.data.length; i += 256, j += 64) {
                        exposureSample[j] = image.data[i];
                        exposureSample[j + 1] = image.data[i + 1];
                        exposureSample[j + 2] = image.data[i + 2];
                    }
                    if (workerReady) {
                        reader.dataset.qrEngine = 'jsQR-worker';
                        busy = true;
                        workerTimer = setTimeout(releaseWorker, 2500);
                        worker.postMessage({buffer: image.data.buffer, width, height, mode}, [image.data.buffer]);
                    } else {
                        busy = false;
                        reader.dataset.qrEngine = 'jsQR-full-frame';
                        accept(decodeTrackingImage(image.data, width, height, mode), width, height);
                    }
                }

                function scan(now) {
                    if (session !== generation || !video) return;
                    frameId = requestAnimationFrame(scan);
                    drawTrackingFrame();
                    if (processingQr || busy || (worker && !workerReady) || video.readyState < 2 || exposureBusy || now < settlingUntil || now - lastScan < interval || video.currentTime === lastVideoTime) return;
                    lastScan = scanStarted = now;
                    lastVideoTime = video.currentTime;
                    try {
                        // Interleave cheap raw frames with ALL original recovery modes.
                        // Native resolution is preserved for small or difficult codes.
                        const modes = [0, 1, 0, 2, 0, 3, 0, 4, 0, 5];
                        const mode = modes[scanIndex++ % modes.length];
                        const scale = mode === 0 ? Math.min(1, 960 / video.videoWidth) : 1;
                        const width = Math.round(video.videoWidth * scale);
                        const height = Math.round(video.videoHeight * scale);
                        if (!width || !height) return;
                        if (canvas.width !== width || canvas.height !== height) {
                            canvas.width = width;
                            canvas.height = height;
                        }
                        context.drawImage(video, 0, 0, width, height);
                        if (nativeDetector && mode === 0) {
                            busy = true;
                            let timeout;
                            const detector = nativeDetector;
                            Promise.race([
                                Promise.resolve().then(() => detector.detect(canvas)),
                                new Promise((_, reject) => { timeout = setTimeout(() => reject(new Error('Native decoder timeout')), 100); }),
                            ]).then((results) => {
                                if (session !== generation) return;
                                const hit = results.find(item => typeof item.rawValue === 'string' &&
                                    item.rawValue.startsWith('GYM:ACCESS:') && item.rawValue.substring(11).trim() && item.cornerPoints?.length === 4);
                                if (hit) {
                                    const [topLeftCorner, topRightCorner, bottomRightCorner, bottomLeftCorner] = hit.cornerPoints;
                                    busy = false;
                                    reader.dataset.qrEngine = 'native-barcode-detector';
                                    accept({data: hit.rawValue, location: {topLeftCorner, topRightCorner, bottomRightCorner, bottomLeftCorner}}, width, height);
                                } else {
                                    decodeFrame(width, height, mode);
                                }
                            }).catch(() => {
                                if (session !== generation) return;
                                nativeDetector = null;
                                reader.dataset.qrNative = 'fallback';
                                try { decodeFrame(width, height, mode); }
                                catch (error) { releaseWorker(); onError(error); }
                            }).finally(() => clearTimeout(timeout));
                        } else {
                            decodeFrame(width, height, mode);
                        }
                    } catch (error) {
                        releaseWorker();
                        onError(error);
                    }
                }

                frameId = requestAnimationFrame(scan);
            } catch (error) {
                stop();
                throw error;
            }
        }

        return {
            start,
            stop: async () => stop(),
            clear: stop,
        };
    }


    async function startCamera() {
        if (
            cameraStarted ||
            cameraStarting
        ) {
            return;
        }

        unlockQrAudio();
        lastQrSound = { credential: null, type: null, time: 0 };
        cameraStarting = true;
        cameraStartButton.disabled = true;
        cameraStopButton.disabled = true;

        cameraStartButton.innerHTML = `
            <span class="kt-spinner"></span>

            <span>
                ${t.startingCamera}
            </span>
        `;

        clearMessages();

        try {
            const cameras =
                await Html5Qrcode
                    .getCameras();

            if (
                !cameras ||
                !cameras.length
            ) {
                throw new Error(
                    t.noCameraFound
                );
            }

            const backCamera =
                cameras.find(
                    (camera) =>
                        /back|rear|environment/i
                            .test(
                                camera.label ||
                                ''
                            )
                );

            const camera =
                backCamera ||
                cameras[
                cameras.length - 1
                    ];

            cameraIdle.hidden = true;
            cameraRunning.hidden = false;

            setCameraStatus(
                'loading'
            );

            if (typeof window.jsQR !== 'function') {
                throw new Error('jsQR is not loaded. Check the script in access.blade.php.');
            }

            scanner = createTrackingScanner();
            await scanner.start(
                camera.id,
                {
                    fps: 20,
                },
                handleQrSuccess,
                function () {}
            );

            cameraStarted = true;

            setCameraStatus(
                'ready'
            );
        } catch (error) {
            console.error(
                'Camera Error:',
                error
            );

            cameraIdle.hidden = false;
            cameraRunning.hidden = true;

            showResolveError(
                error.message ||
                t.unableToStartCamera
            );
        } finally {
            cameraStarting = false;
            cameraStartButton.disabled = false;
            cameraStopButton.disabled = false;

            cameraStartButton.innerHTML = `
                <i class="ki-filled ki-camera"></i>

                <span>
                    ${t.scanWithCamera}
                </span>
            `;
        }
    }


    async function stopCamera() {
        if (!cameraStarted) {
            cameraRunning.hidden = true;
            cameraIdle.hidden = false;

            setCameraStatus(
                'off'
            );

            return;
        }

        try {
            await scanner.stop();
        } catch (error) {
            console.warn(
                'Camera Stop Error:',
                error
            );
        } finally {
            cameraStarted = false;
            processingQr = false;

            try {
                scanner.clear();
            } catch (error) {
                // Ignore scanner clear errors.
            }

            cameraRunning.hidden = true;
            cameraIdle.hidden = false;

            setCameraStatus(
                'off'
            );
        }
    }


    function setCameraStatus(status) {
        if (
            !cameraStatus ||
            !cameraStatusText
        ) {
            return;
        }

        cameraStatus.classList.remove(
            'is-off',
            'is-loading'
        );

        if (status === 'loading') {
            cameraStatus.classList.add(
                'is-loading'
            );

            cameraStatusText.textContent =
                t.startingCamera;

            return;
        }

        if (status === 'off') {
            cameraStatus.classList.add(
                'is-off'
            );

            cameraStatusText.textContent =
                t.cameraOff;

            return;
        }

        cameraStatusText.textContent =
            t.cameraReadyToScan;
    }


    async function handleQrSuccess(
        decodedText
    ) {
        if (
            lookupStage.hidden ||
            processingQr
        ) {
            return;
        }

        const prefix =
            'GYM:ACCESS:';

        if (
            !decodedText.startsWith(
                prefix
            )
        ) {
            showResolveError(
                t.invalidQrCode
            );

            return;
        }

        const credential =
            decodedText
                .substring(
                    prefix.length
                )
                .trim();

        if (!credential) {
            return;
        }

        currentCredentialType =
            'qr_code';

        currentCredentialReference =
            credential;

        processingQr = true;
        let qrResolved = false;

        try {
            const response =
                await fetch(
                    qrResolveUrl,
                    {
                        method:
                            'POST',

                        headers: {
                            Accept:
                                'application/json',

                            'Content-Type':
                                'application/json',

                            'X-CSRF-TOKEN':
                            csrfToken,

                            'X-Requested-With':
                                'XMLHttpRequest',
                        },

                        credentials:
                            'same-origin',

                        body:
                            JSON.stringify({
                                credential,
                            }),
                    }
                );

            const result =
                await parseResponse(
                    response
                );

            if (!response.ok) {
                throw new Error(
                    result.message ||
                    t.somethingWentWrong
                );
            }

            await renderMember(
                result.data
            );

            qrResolved = true;
            playQrFeedback(
                result.data?.outstanding?.has_outstanding === true ? 'outstanding' : 'success',
                credential
            );

            /*
            |--------------------------------------------------------------------------
            | Refresh QR Statistic
            |--------------------------------------------------------------------------
            */

            await refreshAttendanceStats();
        } catch (error) {
            if (!qrResolved) playQrFeedback('error', credential);
            showResolveError(
                error.message
            );
        } finally {
            setTimeout(() => {
                processingQr = false;
            }, 1800);
        }
    }


    /*
    |--------------------------------------------------------------------------
    | Member Search
    |--------------------------------------------------------------------------
    */

    manualInput.addEventListener(
        'input',
        function () {
            clearTimeout(
                searchTimer
            );

            const search =
                manualInput
                    .value
                    .trim();

            searchVersion++;

            if (searchRequest) {
                searchRequest.abort();

                searchRequest =
                    null;
            }

            resetMemberSearchState();

            if (
                search.length <
                2
            ) {
                renderSearchMessage(
                    t.startTypingToSearch
                );

                return;
            }

            const currentVersion =
                searchVersion;

            searchTimer =
                setTimeout(
                    function () {
                        searchMembers(
                            search,
                            1,
                            false,
                            currentVersion
                        );
                    },
                    350
                );
        }
    );


    async function searchMembers(
        search,
        page = 1,
        append = false,
        version = searchVersion
    ) {
        if (
            !search ||
            search.length < 2
        ) {
            return;
        }

        if (
            append &&
            (
                searchLoading ||
                !searchHasMore
            )
        ) {
            return;
        }

        if (
            version !==
            searchVersion
        ) {
            return;
        }

        if (
            !append &&
            searchRequest
        ) {
            searchRequest.abort();

            searchRequest =
                null;
        }

        const controller =
            new AbortController();

        searchRequest =
            controller;

        searchLoading =
            true;

        if (!append) {
            renderSearchMessage(
                t.loading
            );
        } else {
            renderSearchLoadMore();
        }

        try {
            const url =
                new URL(
                    memberOptionsUrl,
                    window.location.origin
                );

            url.searchParams.set(
                'q',
                search
            );

            url.searchParams.set(
                'page',
                String(page)
            );

            url.searchParams.set(
                'per_page',
                '10'
            );

            const response =
                await fetch(
                    url.toString(),
                    {
                        method:
                            'GET',

                        headers: {
                            Accept:
                                'application/json',

                            'X-Requested-With':
                                'XMLHttpRequest',
                        },

                        credentials:
                            'same-origin',

                        signal:
                        controller.signal,
                    }
                );

            const result =
                await parseResponse(
                    response
                );

            if (!response.ok) {
                throw new Error(
                    t.failedToLoadData
                );
            }

            if (
                version !==
                searchVersion ||
                manualInput
                    .value
                    .trim() !==
                search
            ) {
                return;
            }

            const members =
                Array.isArray(
                    result.results
                )
                    ? result.results
                    : [];

            searchQuery =
                search;

            searchPage =
                page;

            searchHasMore =
                Boolean(
                    result.pagination
                        ?.more
                );

            renderSearchResults(
                members,
                append
            );

            requestAnimationFrame(
                () => {
                    if (
                        searchHasMore &&
                        !searchLoading &&
                        manualResults
                            .scrollHeight <=
                        manualResults
                            .clientHeight +
                        4
                    ) {
                        loadMoreMembers();
                    }
                }
            );
        } catch (error) {
            if (
                error.name ===
                'AbortError'
            ) {
                return;
            }

            console.error(
                'Member search error:',
                error
            );

            if (
                version !==
                searchVersion
            ) {
                return;
            }

            if (!append) {
                renderSearchMessage(
                    t.failedToLoadData
                );
            }
        } finally {
            if (
                searchRequest ===
                controller
            ) {
                searchRequest =
                    null;
            }

            if (
                version ===
                searchVersion
            ) {
                searchLoading =
                    false;
            }

            removeSearchLoadMore();
        }
    }


    function loadMoreMembers() {
        if (
            searchLoading ||
            !searchHasMore ||
            !searchQuery
        ) {
            return;
        }

        searchMembers(
            searchQuery,
            searchPage + 1,
            true,
            searchVersion
        );
    }


    manualResults.addEventListener(
        'scroll',
        function () {
            if (
                searchLoading ||
                !searchHasMore ||
                !searchQuery
            ) {
                return;
            }

            const threshold =
                80;

            const reachedBottom =
                manualResults.scrollTop +
                manualResults.clientHeight >=
                manualResults.scrollHeight -
                threshold;

            if (!reachedBottom) {
                return;
            }

            loadMoreMembers();
        }
    );


    function renderSearchMessage(
        message
    ) {
        manualResults.innerHTML =
            '';

        const element =
            document.createElement(
                'div'
            );

        element.className =
            'member-search-message';

        element.textContent =
            message;

        manualResults.appendChild(
            element
        );
    }


    function getMemberInitial(name) {
        const normalizedName =
            String(
                name ||
                ''
            )
                .trim();

        if (!normalizedName) {
            return '?';
        }

        return Array
            .from(
                normalizedName
            )[0]
            .toLocaleUpperCase();
    }


    function renderSearchResults(
        members,
        append = false
    ) {
        removeSearchLoadMore();

        if (!append) {
            manualResults.innerHTML =
                '';

            manualResults.scrollTop =
                0;

            renderedMemberUuids
                .clear();
        }

        if (!members.length) {
            if (!append) {
                renderSearchMessage(
                    t.memberNotFound
                );
            }

            return;
        }

        members.forEach(
            (member) => {
                const memberKey =
                    member.uuid ||
                    member.id ||
                    null;

                if (
                    memberKey !==
                    null &&
                    renderedMemberUuids
                        .has(
                            String(
                                memberKey
                            )
                        )
                ) {
                    return;
                }

                if (
                    memberKey !==
                    null
                ) {
                    renderedMemberUuids
                        .add(
                            String(
                                memberKey
                            )
                        );
                }

                const button =
                    document.createElement(
                        'button'
                    );

                button.type =
                    'button';

                button.className =
                    'member-search-result';


                /*
                |--------------------------------------------------------------------------
                | Avatar
                |--------------------------------------------------------------------------
                */

                const avatar =
                    document.createElement(
                        'span'
                    );

                avatar.className =
                    'member-search-result-avatar';

                const avatarLetter =
                    document.createElement(
                        'span'
                    );

                avatarLetter.className =
                    'member-search-result-avatar-letter';

                avatarLetter.textContent =
                    getMemberInitial(
                        member.name
                    );

                avatar.appendChild(
                    avatarLetter
                );


                const avatarUrl =
                    member.avatar_url ||
                    member.image_url ||
                    member.photo_url ||
                    member.avatar ||
                    null;

                if (avatarUrl) {
                    const image =
                        document.createElement(
                            'img'
                        );

                    image.className =
                        'member-search-result-avatar-image';

                    image.alt =
                        member.name ||
                        'Member';

                    image.loading =
                        'lazy';

                    image.addEventListener(
                        'load',
                        function () {
                            avatarLetter.hidden =
                                true;

                            avatar.classList.add(
                                'has-image'
                            );
                        }
                    );

                    image.addEventListener(
                        'error',
                        function () {
                            image.remove();

                            avatarLetter.hidden =
                                false;

                            avatar.classList.remove(
                                'has-image'
                            );
                        }
                    );

                    image.src =
                        avatarUrl;

                    avatar.appendChild(
                        image
                    );
                }


                /*
                |--------------------------------------------------------------------------
                | Information
                |--------------------------------------------------------------------------
                */

                const information =
                    document.createElement(
                        'div'
                    );

                information.className =
                    'member-search-result-content';

                const name =
                    document.createElement(
                        'div'
                    );

                name.className =
                    'member-search-result-name';

                name.textContent =
                    member.name ||
                    '-';

                const meta =
                    document.createElement(
                        'div'
                    );

                meta.className =
                    'member-search-result-meta';

                meta.textContent = [
                    member.member_code,
                    member.mobile,
                ]
                    .filter(Boolean)
                    .join(' • ');

                information.appendChild(
                    name
                );

                information.appendChild(
                    meta
                );


                const arrow =
                    document.createElement(
                        'span'
                    );

                arrow.className =
                    'member-search-result-arrow';

                arrow.innerHTML =
                    '<i class="ki-filled ki-right"></i>';

                button.appendChild(
                    avatar
                );

                button.appendChild(
                    information
                );

                button.appendChild(
                    arrow
                );

                button.addEventListener(
                    'click',
                    () => {
                        resolveManualMember(
                            member.uuid
                        );
                    }
                );

                manualResults.appendChild(
                    button
                );
            }
        );
    }


    function renderSearchLoadMore() {
        removeSearchLoadMore();

        const loader =
            document.createElement(
                'div'
            );

        loader.id =
            'member_search_load_more';

        loader.className =
            'member-search-load-more';

        loader.innerHTML = `
            <span class="kt-spinner"></span>

            <span>
                ${t.loading}
            </span>
        `;

        manualResults.appendChild(
            loader
        );
    }


    function removeSearchLoadMore() {
        document
            .getElementById(
                'member_search_load_more'
            )
            ?.remove();
    }


    function resetMemberSearchState() {
        searchQuery =
            '';

        searchPage =
            1;

        searchHasMore =
            false;

        searchLoading =
            false;

        renderedMemberUuids
            .clear();

        removeSearchLoadMore();
    }


    async function resolveManualMember(uuid) {
        if (!uuid) {
            return;
        }

        hideOutstandingWarning();

        currentCredentialType =
            'manual';

        currentCredentialReference =
            null;

        clearMessages();

        try {
            const data =
                await fetchMemberAccessData(
                    uuid
                );

            await renderMember(
                data
            );
        } catch (error) {
            showResolveError(
                error.message
            );
        }
    }


    /*
    |--------------------------------------------------------------------------
    | Group Classes
    |--------------------------------------------------------------------------
    */

    function renderGroupClasses(
        groupClasses,
        subscription
    ) {
        if (
            !groupClassesContainer ||
            !groupClassesList
        ) {
            return;
        }


        /*
        |--------------------------------------------------------------------------
        | Subscription
        |--------------------------------------------------------------------------
        */

        if (!subscription) {
            groupClassesContainer.hidden =
                true;

            groupClassesList.innerHTML =
                '';

            if (groupClassesCount) {
                groupClassesCount.textContent =
                    '0';
            }

            return;
        }


        /*
        |--------------------------------------------------------------------------
        | Classes
        |--------------------------------------------------------------------------
        */

        const classes =
            Array.isArray(
                groupClasses
            )
                ? groupClasses
                : [];

        groupClassesContainer.hidden =
            false;

        groupClassesList.innerHTML =
            '';

        if (groupClassesCount) {
            groupClassesCount.textContent =
                String(
                    classes.length
                );
        }


        /*
        |--------------------------------------------------------------------------
        | Empty
        |--------------------------------------------------------------------------
        */

        if (!classes.length) {
            if (noGroupClasses) {
                noGroupClasses.hidden =
                    false;
            }

            return;
        }

        if (noGroupClasses) {
            noGroupClasses.hidden =
                true;
        }


        /*
        |--------------------------------------------------------------------------
        | Items
        |--------------------------------------------------------------------------
        */

        classes.forEach(
            (groupClass) => {
                const item =
                    document.createElement(
                        'div'
                    );

                item.className =
                    'flex items-center justify-between gap-4 border border-border rounded-lg p-4';


                /*
                |--------------------------------------------------------------------------
                | Information
                |--------------------------------------------------------------------------
                */

                const information =
                    document.createElement(
                        'div'
                    );

                information.className =
                    'flex flex-col gap-1 min-w-0';

                const name =
                    document.createElement(
                        'div'
                    );

                name.className =
                    'text-sm font-semibold text-foreground';

                name.textContent =
                    groupClass.name ||
                    '-';

                const service =
                    document.createElement(
                        'div'
                    );

                service.className =
                    'text-xs text-secondary-foreground';

                service.textContent =
                    groupClass.service
                        ?.name ||
                    groupClass.code ||
                    '-';

                information.appendChild(
                    name
                );

                information.appendChild(
                    service
                );

                item.appendChild(
                    information
                );


                /*
                |--------------------------------------------------------------------------
                | Registration
                |--------------------------------------------------------------------------
                */

                const isRegistered =
                    Boolean(
                        groupClass
                            ?.membership
                            ?.is_registered
                    );

                if (isRegistered) {
                    const badge =
                        document.createElement(
                            'span'
                        );

                    badge.className =
                        'kt-badge kt-badge-outline kt-badge-success shrink-0';

                    badge.textContent =
                        t.registered ||
                        'Registered';

                    item.appendChild(
                        badge
                    );

                    groupClassesList.appendChild(
                        item
                    );

                    return;
                }

                const button =
                    document.createElement(
                        'button'
                    );

                button.type =
                    'button';

                button.className =
                    'kt-btn kt-btn-sm kt-btn-primary shrink-0';

                button.innerHTML = `
                    <i class="ki-filled ki-plus"></i>

                    <span>
                        ${t.registerGroupClass || 'Register'}
                    </span>
                `;

                button.addEventListener(
                    'click',
                    async function () {
                        await registerGroupClass(
                            groupClass.uuid,
                            button
                        );
                    }
                );

                item.appendChild(
                    button
                );

                groupClassesList.appendChild(
                    item
                );
            }
        );
    }


    async function registerGroupClass(
        groupClassUuid,
        button
    ) {
        if (
            processingGroupClassUuid ||
            !groupClassUuid ||
            !currentMember
                ?.member
                ?.id
        ) {
            return;
        }

        if (!groupClassMemberStoreUrlTemplate) {
            showAttendanceError(
                t.somethingWentWrong
            );

            return;
        }


        /*
        |--------------------------------------------------------------------------
        | URL
        |--------------------------------------------------------------------------
        */

        const url =
            groupClassMemberStoreUrlTemplate
                .replace(
                    '__GROUP_CLASS__',
                    encodeURIComponent(
                        groupClassUuid
                    )
                );


        /*
        |--------------------------------------------------------------------------
        | Loading
        |--------------------------------------------------------------------------
        */

        processingGroupClassUuid =
            groupClassUuid;

        clearMessages();

        button.disabled =
            true;

        button.innerHTML = `
            <span class="kt-spinner"></span>

            <span>
                ${t.registering || t.processing}
            </span>
        `;


        try {
            const response =
                await fetch(
                    url,
                    {
                        method:
                            'POST',

                        headers: {
                            Accept:
                                'application/json',

                            'Content-Type':
                                'application/json',

                            'X-CSRF-TOKEN':
                            csrfToken,

                            'X-Requested-With':
                                'XMLHttpRequest',
                        },

                        credentials:
                            'same-origin',

                        body:
                            JSON.stringify({
                                member_id:
                                currentMember
                                    .member
                                    .id,
                            }),
                    }
                );

            const result =
                await parseResponse(
                    response
                );

            if (!response.ok) {
                throw new Error(
                    result.message ||
                    t.somethingWentWrong
                );
            }

            const memberUuid =
                currentMember
                    ?.member
                    ?.uuid;

            if (memberUuid) {
                const refreshedData =
                    await fetchMemberAccessData(
                        memberUuid
                    );

                await renderMember(
                    refreshedData
                );
            }

            showSuccess(
                result.message
            );
        } catch (error) {
            showAttendanceError(
                error.message
            );

            button.disabled =
                false;

            button.innerHTML = `
                <i class="ki-filled ki-plus"></i>

                <span>
                    ${t.registerGroupClass || 'Register'}
                </span>
            `;
        } finally {
            processingGroupClassUuid =
                null;
        }
    }



    /*
    |--------------------------------------------------------------------------
    | Attendance Activity Options
    |--------------------------------------------------------------------------
    */

    function renderAttendanceOptions(data) {

        if (!activityOptionsContainer || !activityOptionsList) {
            return;
        }

        const options = data?.attendance_options;

        attendanceOptionsProvided = Array.isArray(options);
        selectedAttendanceOption = null;

        activityOptionsList.replaceChildren();

        if (activityOptionsError) {
            activityOptionsError.hidden = true;
            activityOptionsError.textContent = '';
        }

        const isCheckedIn = Boolean(
            data?.attendance?.is_checked_in
        );

        activityOptionsContainer.hidden =
            isCheckedIn || !attendanceOptionsProvided;

        if (isCheckedIn || !attendanceOptionsProvided) {
            return;
        }

        /*
        |--------------------------------------------------------------------------
        | Empty Options
        |--------------------------------------------------------------------------
        */

        if (!options.length) {
            showNoAttendanceOptions();
            return;
        }

        /*
        |--------------------------------------------------------------------------
        | Render Options
        |--------------------------------------------------------------------------
        */

        options.forEach((option) => {

            const type = String(option?.type || '');

            const allowedTypes = [
                'service',
                'pt_session'
            ];

            const rawSourceId = type === 'pt_session'
                ? option?.pt_session_id ?? option?.source_id ?? null
                : option?.subscription_entitlement_id ?? option?.source_id ?? null;

            const sourceId = Number(rawSourceId);

            if (
                !allowedTypes.includes(type) ||
                rawSourceId === null ||
                !Number.isSafeInteger(sourceId) ||
                sourceId < 1
            ) {
                return;
            }

            const canUse = Boolean(option.can_use);

            /*
            |--------------------------------------------------------------------------
            | Option Container
            |--------------------------------------------------------------------------
            */

            const label = document.createElement('label');

            label.className =
                'flex items-center justify-between gap-3 border border-border rounded-lg p-4 transition-colors';

            if (canUse) {
                label.classList.add(
                    'cursor-pointer',
                    'hover:bg-muted/30'
                );
            } else {
                label.classList.add(
                    'opacity-60',
                    'cursor-not-allowed'
                );
            }

            /*
            |--------------------------------------------------------------------------
            | Radio
            |--------------------------------------------------------------------------
            */

            const radio = document.createElement('input');

            radio.type = 'radio';
            radio.name = 'attendance_activity_option';
            radio.className = 'kt-radio';
            radio.value = `${type}:${sourceId}`;
            radio.disabled = !canUse;

            /*
            |--------------------------------------------------------------------------
            | Information
            |--------------------------------------------------------------------------
            */

            const information = document.createElement('div');

            information.className =
                'flex flex-col gap-1 flex-1 min-w-0';

            const title = document.createElement('strong');

            title.className =
                'text-sm font-semibold text-foreground';

            title.textContent = String(
                option.label ||
                option.name ||
                '-'
            );

            information.appendChild(title);

            /*
            |--------------------------------------------------------------------------
            | Subscription
            |--------------------------------------------------------------------------
            */

            if (option.subscription_name) {

                const subscription = document.createElement('small');

                subscription.className =
                    'text-xs text-secondary-foreground';

                subscription.textContent =
                    String(option.subscription_name);

                information.appendChild(subscription);
            }

            /*
            |--------------------------------------------------------------------------
            | PT Session Date
            |--------------------------------------------------------------------------
            */

            if (type === 'pt_session' && option.starts_at) {

                const sessionDate = document.createElement('small');

                sessionDate.className =
                    'text-xs text-secondary-foreground';

                sessionDate.textContent =
                    String(option.starts_at);

                information.appendChild(sessionDate);
            }

            /*
            |--------------------------------------------------------------------------
            | Balance / Booking Status
            |--------------------------------------------------------------------------
            */

            const balance = document.createElement('span');

            balance.className =
                'kt-badge kt-badge-outline shrink-0';

            if (type === 'pt_session') {

                balance.classList.add('kt-badge-success');

                balance.textContent =
                    t.ptSessionBooked ||
                    'Booked PT';

            } else if (option.is_unlimited) {

                balance.classList.add('kt-badge-success');

                balance.textContent =
                    t.unlimited ||
                    'Unlimited';

            } else {

                const remaining = Math.max(
                    0,
                    Number(option.remaining_count ?? 0)
                );

                balance.classList.add(
                    remaining > 0
                        ? 'kt-badge-primary'
                        : 'kt-badge-danger'
                );

                balance.textContent =
                    remaining > 0
                        ? `${t.remaining || 'Remaining'}: ${remaining}`
                        : (t.balanceExhausted || 'Balance exhausted');
            }

            /*
            |--------------------------------------------------------------------------
            | Selection
            |--------------------------------------------------------------------------
            */

            radio.addEventListener('change', function () {

                if (!canUse) {
                    return;
                }

                selectedAttendanceOption = {
                    type: type,
                    source_id: sourceId
                };

                if (activityOptionsError) {
                    activityOptionsError.hidden = true;
                    activityOptionsError.textContent = '';
                }

                activityOptionsList
                    .querySelectorAll('label')
                    .forEach((element) => {
                        element.classList.remove(
                            'border-primary',
                            'bg-primary/5'
                        );
                    });

                label.classList.add(
                    'border-primary',
                    'bg-primary/5'
                );
            });

            /*
            |--------------------------------------------------------------------------
            | Append
            |--------------------------------------------------------------------------
            */

            label.append(
                radio,
                information,
                balance
            );

            activityOptionsList.appendChild(label);
        });

        /*
        |--------------------------------------------------------------------------
        | No Valid Options
        |--------------------------------------------------------------------------
        */

        if (!activityOptionsList.children.length) {
            showNoAttendanceOptions();
        }

        /*
        |--------------------------------------------------------------------------
        | Empty State Helper
        |--------------------------------------------------------------------------
        */

        function showNoAttendanceOptions() {

            if (!activityOptionsError) {
                return;
            }

            activityOptionsError.textContent =
                t.noAvailableActivities ||
                'No activities available for check-in.';

            activityOptionsError.hidden = false;
        }
    }




    /*
    |--------------------------------------------------------------------------
    | Attendance
    |--------------------------------------------------------------------------
    */

    attendanceAction.addEventListener(
        'click',
        async function () {
            if (
                !currentMember ||
                processingAttendance
            ) {
                return;
            }

            const memberUuid =
                currentMember
                    .member
                    ?.uuid;

            if (!memberUuid) {
                return;
            }

            const isCheckedIn =
                Boolean(
                    currentMember
                        .attendance
                        ?.is_checked_in
                );

            if (
                !isCheckedIn &&
                !currentMember
                    .access
                    ?.can_check_in
            ) {
                showAttendanceError(
                    currentMember
                        .access
                        ?.reason ||
                    t.accessDenied
                );

                return;
            }

            if (
                !isCheckedIn &&
                attendanceOptionsProvided &&
                !selectedAttendanceOption
            ) {
                if (activityOptionsError) {

                    activityOptionsError.textContent =
                        t.selectAttendanceActivity ||
                        'اختار النشاط الأول قبل تسجيل الحضور.';

                    activityOptionsError.hidden = false;
                }

                return;
            }

            const urlTemplate =
                isCheckedIn
                    ? checkOutUrlTemplate
                    : checkInUrlTemplate;

            const url =
                urlTemplate.replace(
                    '__MEMBER__',
                    encodeURIComponent(
                        memberUuid
                    )
                );

            processingAttendance =
                true;

            clearMessages();

            setAttendanceLoading(
                true
            );

            try {
                const response =
                    await fetch(
                        url,
                        {
                            method:
                                'POST',

                            headers: {
                                Accept:
                                    'application/json',

                                'Content-Type':
                                    'application/json',

                                'X-CSRF-TOKEN':
                                csrfToken,

                                'X-Requested-With':
                                    'XMLHttpRequest',
                            },

                            credentials:
                                'same-origin',

                            body:
                                JSON.stringify({
                                    credential_type:
                                    currentCredentialType,

                                    credential_reference:
                                    currentCredentialReference,
                                    ...(
                                        !isCheckedIn && selectedAttendanceOption
                                            ? {
                                                attendance_activity: selectedAttendanceOption
                                            }
                                            : {}
                                    ),
                                }),
                        }
                    );

                const result =
                    await parseResponse(
                        response
                    );

                if (!response.ok) {
                    throw new Error(
                        result.message ||
                        t.somethingWentWrong
                    );
                }

                const refreshedData =
                    await fetchMemberAccessData(
                        memberUuid
                    );

                await renderMember(
                    refreshedData
                );


                /*
                |--------------------------------------------------------------------------
                | Refresh Statistics
                |--------------------------------------------------------------------------
                */

                await refreshAttendanceStats();

                showSuccess(
                    result.message
                );
            } catch (error) {
                showAttendanceError(
                    error.message
                );
            } finally {
                processingAttendance =
                    false;

                setAttendanceLoading(
                    false
                );
            }
        }
    );


    async function fetchMemberAccessData(uuid) {
        const url =
            manualResolveUrlTemplate.replace(
                '__MEMBER__',
                encodeURIComponent(
                    uuid
                )
            );

        const response =
            await fetch(
                url,
                {
                    method:
                        'GET',

                    headers: {
                        Accept:
                            'application/json',

                        'X-Requested-With':
                            'XMLHttpRequest',
                    },

                    credentials:
                        'same-origin',
                }
            );

        const result =
            await parseResponse(
                response
            );

        if (!response.ok) {
            throw new Error(
                result.message ||
                t.memberNotFound
            );
        }

        return result.data;
    }


    /*
    |--------------------------------------------------------------------------
    | Render Member
    |--------------------------------------------------------------------------
    */

    /*
    |--------------------------------------------------------------------------
    | Outstanding Subscription Balance - Informational Warning
    |--------------------------------------------------------------------------
    |
    | Displayed for the front desk only. This does not affect eligibility,
    | attendance requests, or the check-in / check-out buttons.
    |
    */

    function hideOutstandingWarning() {
        const warning = $('access_outstanding_warning');
        const amount = $('access_outstanding_amount');

        if (warning) {
            warning.hidden = true;
        }

        if (amount) {
            amount.textContent = '';
        }
    }

    function renderOutstandingWarning(outstanding) {
        const warning = $('access_outstanding_warning');
        const amount = $('access_outstanding_amount');

        if (!warning || !amount) {
            return;
        }

        const amounts = outstanding?.has_outstanding === true &&
        Array.isArray(outstanding.amounts)
            ? outstanding.amounts
            : [];

        const labels = amounts.map((row) => {
            const value = Number(row?.amount);
            const currency = String(row?.currency ?? '').trim();

            if (!Number.isFinite(value) || value <= 0 || !currency) {
                return null;
            }

            return `${value.toFixed(2)} ${currency}`;
        }).filter(Boolean);

        amount.textContent = labels.join(' + ');
        warning.hidden = labels.length === 0;
    }


    async function renderMember(data) {
        currentMember =
            data;

        await stopCamera();

        showMemberStage();

        memberContainer.hidden =
            false;

        errorContainer.hidden =
            true;

        $('access_member_avatar').src =
            data.member.avatar_url ||
            '';

        $('access_member_name').textContent =
            data.member.name ||
            '-';

        $('access_member_code').textContent =
            data.member.member_code ||
            '-';

        $('access_member_mobile').textContent =
            data.member.mobile ||
            '-';

        $('access_member_branch').textContent =
            data.member.branch ||
            '-';

        $('access_identified_by').textContent =
            currentCredentialType ===
            'qr_code'
                ? 'QR Code'
                : t.manualSearch;

        setBadge(
            $('access_member_status'),
            data.member.status,
            data.member.status_badge
        );

        $('access_last_attendance').textContent =
            data.attendance
                ?.last_attendance ||
            '-';

        $('access_attendance_status').textContent =
            data.attendance
                ?.is_checked_in
                ? t.checkedIn
                : t.checkedOut;

        renderCurrentAttendance(
            data.attendance
        );

        renderSubscription(
            data.subscription
        );

        renderAccess(
            data.access,
            data.attendance
        );

        // Manual search and QR both use renderMember(data).
        renderOutstandingWarning(data.outstanding);

        renderGuestAccess(
            data.guest_visit
        );

        renderGroupClasses(
            data.group_classes,
            data.subscription
        );

        renderAttendanceOptions(data);

        setMemberLinks(
            data
        );
    }


    function renderCurrentAttendance(attendance) {
        const container =
            $('access_current_attendance');

        const session =
            attendance
                ?.current_session;

        if (
            !attendance?.is_checked_in ||
            !session
        ) {
            container.hidden =
                true;

            return;
        }

        container.hidden =
            false;

        $('access_current_check_in').textContent =
            session.check_in_at ||
            '-';

        $('access_current_auto_checkout').textContent =
            session.auto_checkout_at ||
            '-';

        $('access_current_duration').textContent =
            `${
                session.duration_minutes ??
                0
            } ${t.minutes}`;
    }


    function renderSubscription(subscription) {
        const container =
            $('access_subscription');

        const noSubscription =
            $('access_no_subscription');

        if (!subscription) {
            container.hidden =
                true;

            noSubscription.hidden =
                false;

            subscriptionAction.dataset.action =
                'create';

            delete subscriptionAction
                .dataset
                .subscriptionUuid;

            subscriptionAction
                .classList
                .remove(
                    'is-create',
                    'is-freeze',
                    'is-unfreeze'
                );

            subscriptionAction
                .classList
                .add(
                    'is-create'
                );

            subscriptionActionText.textContent =
                t.createSubscription;

            subscriptionActionIcon.className =
                'ki-filled ki-notepad';

            if (subscriptionSummary) {
                subscriptionSummary.textContent =
                    t.noActiveSubscription;

                subscriptionSummary
                    .classList
                    .remove(
                        'is-active'
                    );

                subscriptionSummary
                    .classList
                    .add(
                        'is-missing'
                    );
            }

            if (accessStatusContainer) {
                accessStatusContainer.hidden =
                    true;
            }

            return;
        }

        container.hidden =
            false;

        noSubscription.hidden =
            true;

        if (accessStatusContainer) {
            accessStatusContainer.hidden =
                false;
        }

        if (subscriptionSummary) {
            subscriptionSummary.textContent =
                subscription.name ||
                subscription.status ||
                '-';

            subscriptionSummary
                .classList
                .remove(
                    'is-missing'
                );

            subscriptionSummary
                .classList
                .add(
                    'is-active'
                );
        }

        $('access_subscription_name').textContent =
            subscription.name ||
            '-';

        $('access_subscription_start').textContent =
            subscription.start_date ||
            '-';

        $('access_subscription_end').textContent =
            subscription.end_date ||
            '-';

        $('access_subscription_remaining').textContent =
            `${
                subscription.remaining_days ??
                0
            } ${t.days}`;

        setBadge(
            $('access_subscription_status'),
            subscription.status,
            subscription.status_badge
        );

        subscriptionAction
            .classList
            .remove(
                'is-create',
                'is-freeze',
                'is-unfreeze'
            );

        if (subscription.is_frozen) {
            subscriptionAction.dataset.action =
                'unfreeze';

            subscriptionAction
                .dataset
                .subscriptionUuid =
                subscription.uuid;

            subscriptionAction
                .classList
                .add(
                    'is-unfreeze'
                );

            subscriptionActionText.textContent =
                t.unfreezeSubscription;

            subscriptionActionIcon.className =
                'ki-filled ki-check-circle';

            return;
        }

        subscriptionAction.dataset.action =
            'freeze';

        subscriptionAction
            .dataset
            .subscriptionUuid =
            subscription.uuid;

        subscriptionAction
            .classList
            .add(
                'is-freeze'
            );

        subscriptionActionText.textContent =
            t.freezeSubscription;

        subscriptionActionIcon.className =
            'ki-filled ki-time';
    }


    /*
    |--------------------------------------------------------------------------
    | Guest Access
    |--------------------------------------------------------------------------
    */

    function renderGuestAccess(guestVisit) {
        if (!guestAction) {
            return;
        }

        const canAddGuest =
            Boolean(
                guestVisit
                    ?.can_add_guest
            );

        guestAction.hidden =
            !canAddGuest;

        guestAction.disabled =
            !canAddGuest;

        if (!canAddGuest) {
            return;
        }

        if (guestVisit.is_unlimited) {
            guestAction.title =
                `${t.remainingGuestVisits || ''}: ${t.unlimited || 'Unlimited'}`;

            return;
        }

        guestAction.title =
            `${t.remainingGuestVisits || ''}: ${
                guestVisit.remaining_count ?? 0
            }`;
    }


    function renderAccess(
        accessData,
        attendance
    ) {
        const access =
            $('access_status');

        const accessText =
            $('access_status_text');

        const accessNote =
            $('access_status_note');

        const icon =
            access.querySelector(
                '.member-access-status-icon i'
            );

        const isCheckedIn =
            Boolean(
                attendance
                    ?.is_checked_in
            );

        if (isCheckedIn) {
            access.classList.remove(
                'is-denied'
            );

            accessText.textContent =
                accessData?.reason ||
                t.memberIsCheckedIn;

            accessNote.textContent =
                t.checkedInNote;

            icon.className =
                'ki-filled ki-check-circle';

            attendanceAction.disabled =
                false;

            attendanceAction
                .classList
                .add(
                    'is-check-out'
                );

            attendanceAction.innerHTML = `
                <i class="ki-filled ki-exit-right"></i>

                <span>
                    ${t.checkOut}
                </span>
            `;

            return;
        }

        if (
            accessData
                ?.can_check_in
        ) {
            access.classList.remove(
                'is-denied'
            );

            accessText.textContent =
                accessData.reason ||
                t.accessAllowed;

            accessNote.textContent =
                t.checkInAllowedNote;

            icon.className =
                'ki-filled ki-check-circle';

            attendanceAction.disabled =
                false;

            attendanceAction
                .classList
                .remove(
                    'is-check-out'
                );

            attendanceAction.innerHTML = `
                <i class="ki-filled ki-check-circle"></i>

                <span>
                    ${t.checkIn}
                </span>
            `;

            return;
        }

        access.classList.add(
            'is-denied'
        );

        accessText.textContent =
            accessData?.reason ||
            t.accessDenied;

        accessNote.textContent =
            t.accessDeniedNote;

        icon.className =
            'ki-filled ki-information-5';

        attendanceAction.disabled =
            true;

        attendanceAction
            .classList
            .remove(
                'is-check-out'
            );

        attendanceAction.innerHTML = `
            <i class="ki-filled ki-cross-circle"></i>

            <span>
                ${t.checkIn}
            </span>
        `;
    }


    function setMemberLinks(data) {
        if (
            !data.member
                ?.uuid
        ) {
            return;
        }

        $('access_member_profile').href =
            memberProfileUrlTemplate.replace(
                '__MEMBER__',
                encodeURIComponent(
                    data.member.uuid
                )
            );

        const subscriptionUrl =
            createSubscriptionUrlTemplate.replace(
                '__MEMBER__',
                encodeURIComponent(
                    data.member.uuid
                )
            );

        subscriptionAction.dataset.createUrl =
            `${subscriptionUrl}?return_to=member_access`;
    }


    /*
    |--------------------------------------------------------------------------
    | Loading States
    |--------------------------------------------------------------------------
    */

    function setAttendanceLoading(loading) {
        if (loading) {
            attendanceAction.disabled =
                true;

            attendanceAction.innerHTML = `
                <span class="kt-spinner"></span>

                <span>
                    ${t.processing}
                </span>
            `;

            return;
        }

        if (currentMember) {
            renderAccess(
                currentMember.access,
                currentMember.attendance
            );
        }
    }


    function setSubscriptionLoading(loading) {
        subscriptionAction
            .classList
            .toggle(
                'is-loading',
                loading
            );

        subscriptionAction.disabled =
            loading;

        if (loading) {
            subscriptionActionIcon.className =
                'ki-filled ki-loading';

            subscriptionActionText.textContent =
                t.processing;

            return;
        }

        if (currentMember) {
            renderSubscription(
                currentMember.subscription
            );
        }
    }


    /*
    |--------------------------------------------------------------------------
    | Search Another Member
    |--------------------------------------------------------------------------
    */

    searchAnotherButton.addEventListener(
        'click',
        async function () {
            await stopCamera();

            currentMember =
                null;

            currentCredentialType =
                'manual';

            currentCredentialReference =
                null;

            memberContainer.hidden =
                true;

            if (guestAction) {
                guestAction.hidden =
                    true;

                guestAction.disabled =
                    true;
            }

            if (guestCheckInModeSection) {
                guestCheckInModeSection.hidden =
                    false;
            }

            clearMessages();

            showLookupStage();

            manualInput.value =
                '';

            searchVersion++;

            if (searchRequest) {
                searchRequest.abort();

                searchRequest =
                    null;
            }

            resetMemberSearchState();

            renderSearchMessage(
                t.startTypingToSearch
            );

            requestAnimationFrame(
                () => {
                    manualInput.focus();
                }
            );
        }
    );


    /*
    |--------------------------------------------------------------------------
    | Member From Query String
    |--------------------------------------------------------------------------
    */

    async function openMemberFromQueryString() {
        const url =
            new URL(
                window.location.href
            );

        const memberUuid =
            url.searchParams.get(
                'member'
            );

        if (!memberUuid) {
            return;
        }

        currentCredentialType =
            'manual';

        currentCredentialReference =
            null;

        clearMessages();

        try {
            const data =
                await fetchMemberAccessData(
                    memberUuid
                );

            await renderMember(
                data
            );

            url.searchParams.delete(
                'member'
            );

            window.history.replaceState(
                {},
                document.title,
                url.pathname +
                (
                    url.search
                        ? url.search
                        : ''
                ) +
                url.hash
            );
        } catch (error) {
            showResolveError(
                error.message ||
                t.memberNotFound
            );
        }
    }


    /*
    |--------------------------------------------------------------------------
    | Page Cleanup
    |--------------------------------------------------------------------------
    */

    window.addEventListener(
        'pagehide',
        function () {
            if (searchRequest) {
                searchRequest.abort();

                searchRequest =
                    null;
            }

            if (cameraStarted) {
                scanner
                    .stop()
                    .catch(
                        function () {}
                    );
            }
        }
    );


    /*
    |--------------------------------------------------------------------------
    | Initialize
    |--------------------------------------------------------------------------
    */

    openMemberFromQueryString();
});
