document.addEventListener('DOMContentLoaded', () => {
    const config = window.frozenSubscriptionsConfig || {};
    const translations = config.translations || {};

    const modal = document.getElementById('unfreeze_modal');

    if (!modal) {
        return;
    }

    const openButtons = document.querySelectorAll('[data-unfreeze]');
    const closeButtons = modal.querySelectorAll('[data-unfreeze-close]');

    const confirmButton = document.getElementById('confirm_unfreeze_btn');
    const reasonInput = document.getElementById('unfreeze_reason');
    const reasonError = document.getElementById('unfreeze_reason_error');
    const memberName = document.getElementById('unfreeze_member_name');
    const subscriptionNumber = document.getElementById(
        'unfreeze_subscription_number'
    );

    let unfreezeUrl = null;


    /*
    |--------------------------------------------------------------------------
    | Error
    |--------------------------------------------------------------------------
    */

    const clearError = () => {
        reasonInput.classList.remove('is-invalid');
        reasonError.textContent = '';
        reasonError.classList.remove('is-visible');
    };

    const showError = (message) => {
        reasonInput.classList.add('is-invalid');
        reasonError.textContent = message;
        reasonError.classList.add('is-visible');
    };


    /*
    |--------------------------------------------------------------------------
    | Modal
    |--------------------------------------------------------------------------
    */

    const openModal = (button) => {
        unfreezeUrl = button.dataset.unfreezeUrl || null;

        memberName.textContent =
            button.dataset.memberName || '—';

        subscriptionNumber.textContent =
            button.dataset.subscriptionNumber || '—';

        reasonInput.value = '';

        clearError();

        modal.hidden = false;

        document.body.style.overflow = 'hidden';

        reasonInput.focus();
    };

    const closeModal = () => {
        if (confirmButton.disabled) {
            return;
        }

        modal.hidden = true;

        unfreezeUrl = null;

        document.body.style.overflow = '';
    };


    /*
    |--------------------------------------------------------------------------
    | Loading
    |--------------------------------------------------------------------------
    */

    const setLoading = (isLoading) => {
        confirmButton.disabled = isLoading;
    };


    /*
    |--------------------------------------------------------------------------
    | Events
    |--------------------------------------------------------------------------
    */

    openButtons.forEach((button) => {
        button.addEventListener('click', () => {
            openModal(button);
        });
    });

    closeButtons.forEach((button) => {
        button.addEventListener('click', closeModal);
    });


    /*
    |--------------------------------------------------------------------------
    | Unfreeze
    |--------------------------------------------------------------------------
    */

    confirmButton.addEventListener('click', async () => {
        if (!unfreezeUrl) {
            return;
        }

        clearError();
        setLoading(true);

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

            let result = {};

            try {
                result = await response.json();
            } catch {
                result = {};
            }

            if (!response.ok) {
                if (result.errors?.reason?.length) {
                    showError(result.errors.reason[0]);
                    return;
                }

                throw new Error(
                    result.message ||
                    translations.unfreezeFailed ||
                    'Unable to cancel freeze.'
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
            setLoading(false);
        }
    });


    /*
    |--------------------------------------------------------------------------
    | Escape
    |--------------------------------------------------------------------------
    */

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !modal.hidden) {
            closeModal();
        }
    });
});
