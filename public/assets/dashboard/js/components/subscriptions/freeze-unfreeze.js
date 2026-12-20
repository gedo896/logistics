document.addEventListener('DOMContentLoaded', () => {
    const config = window.subscriptionFreezeConfig || {};
    const translations = config.translations || {};

    /*
    |--------------------------------------------------------------------------
    | Helpers
    |--------------------------------------------------------------------------
    */

    const parseJsonResponse = async (response) => {
        try {
            return await response.json();
        } catch {
            return {};
        }
    };

    const getErrorMessage = (result, fallback) => {
        return result.message || fallback;
    };

    const setBodyScroll = (locked) => {
        document.body.style.overflow = locked ? 'hidden' : '';
    };

    const formatDate = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');

        return `${year}-${month}-${day}`;
    };

    const addDays = (dateString, days) => {
        const [year, month, day] = dateString.split('-').map(Number);

        const date = new Date(year, month - 1, day);

        date.setDate(date.getDate() + days);

        return formatDate(date);
    };

    const minDate = (first, second) => {
        if (!first) {
            return second;
        }

        if (!second) {
            return first;
        }

        return first < second ? first : second;
    };


    /*
    |--------------------------------------------------------------------------
    | Freeze Modal
    |--------------------------------------------------------------------------
    */

    const freezeModal = document.getElementById('freeze_modal');

    if (freezeModal) {
        const openButtons = document.querySelectorAll('[data-freeze]');
        const closeButtons = freezeModal.querySelectorAll('[data-freeze-close]');

        const confirmButton = document.getElementById('confirm_freeze_btn');

        const startDateInput = document.getElementById('freeze_start_date');
        const plannedEndDateInput = document.getElementById(
            'freeze_planned_end_date'
        );

        const reasonInput = document.getElementById('freeze_reason');

        const plannedEndDateError = document.getElementById(
            'freeze_planned_end_date_error'
        );

        const reasonError = document.getElementById('freeze_reason_error');

        const memberName = document.getElementById('freeze_member_name');

        const subscriptionNumber = document.getElementById(
            'freeze_subscription_number'
        );

        const remainingDaysElement = document.getElementById(
            'freeze_remaining_days'
        );

        const remainingCountElement = document.getElementById(
            'freeze_remaining_count'
        );

        let freezeUrl = null;


        /*
        |--------------------------------------------------------------------------
        | Freeze Errors
        |--------------------------------------------------------------------------
        */

        const clearFreezeErrors = () => {
            plannedEndDateInput.classList.remove('is-invalid');
            reasonInput.classList.remove('is-invalid');

            plannedEndDateError.textContent = '';
            reasonError.textContent = '';

            plannedEndDateError.classList.remove('is-visible');
            reasonError.classList.remove('is-visible');
        };

        const showFreezeError = (field, message) => {
            let input = null;
            let error = null;

            if (field === 'planned_end_date') {
                input = plannedEndDateInput;
                error = plannedEndDateError;
            }

            if (field === 'reason') {
                input = reasonInput;
                error = reasonError;
            }

            if (!input || !error) {
                return;
            }

            input.classList.add('is-invalid');

            error.textContent = message;
            error.classList.add('is-visible');
        };


        /*
        |--------------------------------------------------------------------------
        | Open Freeze Modal
        |--------------------------------------------------------------------------
        */

        const openFreezeModal = (button) => {
            freezeUrl = button.dataset.freezeUrl || null;

            const remainingDays = Number(
                button.dataset.remainingFreezeDays || 0
            );

            const remainingCount = Number(
                button.dataset.remainingFreezeCount || 0
            );

            const subscriptionEndDate =
                button.dataset.subscriptionEndDate || null;

            const startDate = startDateInput.value;

            memberName.textContent =
                button.dataset.memberName || '—';

            subscriptionNumber.textContent =
                button.dataset.subscriptionNumber || '—';

            remainingDaysElement.textContent = remainingDays;
            remainingCountElement.textContent = remainingCount;

            plannedEndDateInput.value = '';
            reasonInput.value = '';

            /*
            |--------------------------------------------------------------------------
            | Maximum Freeze Date
            |--------------------------------------------------------------------------
            |
            | Freeze days are inclusive.
            |
            | Example:
            | Remaining days = 5
            | Start = 2026-09-19
            | Maximum end = 2026-09-23
            |
            */

            let maximumFreezeDate = null;

            if (remainingDays > 0) {
                maximumFreezeDate = addDays(
                    startDate,
                    remainingDays - 1
                );
            }

            maximumFreezeDate = minDate(
                maximumFreezeDate,
                subscriptionEndDate
            );

            plannedEndDateInput.min = startDate;

            if (maximumFreezeDate) {
                plannedEndDateInput.max = maximumFreezeDate;
            } else {
                plannedEndDateInput.removeAttribute('max');
            }

            clearFreezeErrors();

            freezeModal.hidden = false;

            setBodyScroll(true);

            plannedEndDateInput.focus();
        };


        /*
        |--------------------------------------------------------------------------
        | Close Freeze Modal
        |--------------------------------------------------------------------------
        */

        const closeFreezeModal = () => {
            if (confirmButton.disabled) {
                return;
            }

            freezeModal.hidden = true;

            freezeUrl = null;

            setBodyScroll(false);
        };


        /*
        |--------------------------------------------------------------------------
        | Freeze Loading
        |--------------------------------------------------------------------------
        */

        const setFreezeLoading = (isLoading) => {
            confirmButton.disabled = isLoading;
        };


        /*
        |--------------------------------------------------------------------------
        | Freeze Events
        |--------------------------------------------------------------------------
        */

        openButtons.forEach((button) => {
            button.addEventListener('click', () => {
                openFreezeModal(button);
            });
        });

        closeButtons.forEach((button) => {
            button.addEventListener('click', closeFreezeModal);
        });


        /*
        |--------------------------------------------------------------------------
        | Submit Freeze
        |--------------------------------------------------------------------------
        */

        confirmButton.addEventListener('click', async () => {
            if (!freezeUrl) {
                return;
            }

            clearFreezeErrors();

            if (!plannedEndDateInput.value) {
                showFreezeError(
                    'planned_end_date',
                    translations.plannedEndDateRequired ||
                    'Please select the freeze end date.'
                );

                plannedEndDateInput.focus();

                return;
            }

            setFreezeLoading(true);

            try {
                const response = await fetch(freezeUrl, {
                    method: 'POST',

                    headers: {
                        Accept: 'application/json',
                        'X-CSRF-TOKEN': config.csrfToken,
                        'Content-Type':
                            'application/x-www-form-urlencoded;charset=UTF-8',
                    },

                    body: new URLSearchParams({
                        start_date: startDateInput.value,
                        planned_end_date: plannedEndDateInput.value,
                        reason: reasonInput.value.trim(),
                    }),
                });

                const result = await parseJsonResponse(response);

                if (!response.ok) {
                    const errors = result.errors || {};

                    if (errors.planned_end_date?.length) {
                        showFreezeError(
                            'planned_end_date',
                            errors.planned_end_date[0]
                        );
                    }

                    if (errors.reason?.length) {
                        showFreezeError(
                            'reason',
                            errors.reason[0]
                        );
                    }

                    if (
                        errors.planned_end_date?.length ||
                        errors.reason?.length
                    ) {
                        return;
                    }

                    throw new Error(
                        getErrorMessage(
                            result,
                            translations.freezeFailed ||
                            'Unable to freeze subscription.'
                        )
                    );
                }

                window.location.reload();

            } catch (error) {
                alert(
                    error.message ||
                    translations.freezeFailed ||
                    'Unable to freeze subscription.'
                );

            } finally {
                setFreezeLoading(false);
            }
        });


        /*
        |--------------------------------------------------------------------------
        | Freeze Escape
        |--------------------------------------------------------------------------
        */

        document.addEventListener('keydown', (event) => {
            if (
                event.key === 'Escape' &&
                !freezeModal.hidden
            ) {
                closeFreezeModal();
            }
        });
    }


    /*
    |--------------------------------------------------------------------------
    | Unfreeze Modal
    |--------------------------------------------------------------------------
    */

    const unfreezeModal = document.getElementById('unfreeze_modal');

    if (unfreezeModal) {
        const openButtons = document.querySelectorAll('[data-unfreeze]');

        const closeButtons = unfreezeModal.querySelectorAll(
            '[data-unfreeze-close]'
        );

        const confirmButton = document.getElementById(
            'confirm_unfreeze_btn'
        );

        const reasonInput = document.getElementById(
            'unfreeze_reason'
        );

        const reasonError = document.getElementById(
            'unfreeze_reason_error'
        );

        const memberName = document.getElementById(
            'unfreeze_member_name'
        );

        const subscriptionNumber = document.getElementById(
            'unfreeze_subscription_number'
        );

        let unfreezeUrl = null;


        /*
        |--------------------------------------------------------------------------
        | Unfreeze Error
        |--------------------------------------------------------------------------
        */

        const clearUnfreezeError = () => {
            reasonInput.classList.remove('is-invalid');

            reasonError.textContent = '';
            reasonError.classList.remove('is-visible');
        };

        const showUnfreezeError = (message) => {
            reasonInput.classList.add('is-invalid');

            reasonError.textContent = message;
            reasonError.classList.add('is-visible');
        };


        /*
        |--------------------------------------------------------------------------
        | Open Unfreeze Modal
        |--------------------------------------------------------------------------
        */

        const openUnfreezeModal = (button) => {
            unfreezeUrl = button.dataset.unfreezeUrl || null;

            memberName.textContent =
                button.dataset.memberName || '—';

            subscriptionNumber.textContent =
                button.dataset.subscriptionNumber || '—';

            reasonInput.value = '';

            clearUnfreezeError();

            unfreezeModal.hidden = false;

            setBodyScroll(true);

            reasonInput.focus();
        };


        /*
        |--------------------------------------------------------------------------
        | Close Unfreeze Modal
        |--------------------------------------------------------------------------
        */

        const closeUnfreezeModal = () => {
            if (confirmButton.disabled) {
                return;
            }

            unfreezeModal.hidden = true;

            unfreezeUrl = null;

            setBodyScroll(false);
        };


        /*
        |--------------------------------------------------------------------------
        | Unfreeze Loading
        |--------------------------------------------------------------------------
        */

        const setUnfreezeLoading = (isLoading) => {
            confirmButton.disabled = isLoading;
        };


        /*
        |--------------------------------------------------------------------------
        | Unfreeze Events
        |--------------------------------------------------------------------------
        */

        openButtons.forEach((button) => {
            button.addEventListener('click', () => {
                openUnfreezeModal(button);
            });
        });

        closeButtons.forEach((button) => {
            button.addEventListener(
                'click',
                closeUnfreezeModal
            );
        });


        /*
        |--------------------------------------------------------------------------
        | Submit Unfreeze
        |--------------------------------------------------------------------------
        */

        confirmButton.addEventListener('click', async () => {
            if (!unfreezeUrl) {
                return;
            }

            clearUnfreezeError();
            setUnfreezeLoading(true);

            try {
                const response = await fetch(unfreezeUrl, {
                    method: 'POST',

                    headers: {
                        Accept: 'application/json',
                        'X-CSRF-TOKEN': config.csrfToken,
                        'Content-Type':
                            'application/x-www-form-urlencoded;charset=UTF-8',
                    },

                    body: new URLSearchParams({
                        reason: reasonInput.value.trim(),
                    }),
                });

                const result = await parseJsonResponse(response);

                if (!response.ok) {
                    if (result.errors?.reason?.length) {
                        showUnfreezeError(
                            result.errors.reason[0]
                        );

                        return;
                    }

                    throw new Error(
                        getErrorMessage(
                            result,
                            translations.unfreezeFailed ||
                            'Unable to cancel freeze.'
                        )
                    );
                }

                window.location.reload();

            } catch (error) {
                alert(
                    error.message ||
                    translations.unfreezeFailed ||
                    'Unable to cancel freeze.'
                );

            } finally {
                setUnfreezeLoading(false);
            }
        });


        /*
        |--------------------------------------------------------------------------
        | Unfreeze Escape
        |--------------------------------------------------------------------------
        */

        document.addEventListener('keydown', (event) => {
            if (
                event.key === 'Escape' &&
                !unfreezeModal.hidden
            ) {
                closeUnfreezeModal();
            }
        });
    }
});
