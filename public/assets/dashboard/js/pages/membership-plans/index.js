document.addEventListener('DOMContentLoaded', function () {
    const config = window.membershipPlansIndexConfig || {};
    const translations = config.translations || {};

    const modal = document.getElementById(
        'membership_plan_services_modal'
    );

    const modalTitle = document.getElementById(
        'membership_plan_services_modal_title'
    );

    const modalBody = document.getElementById(
        'membership_plan_services_modal_body'
    );

    /*
    |--------------------------------------------------------------------------
    | Open Modal
    |--------------------------------------------------------------------------
    */

    function openServicesModal(trigger) {
        if (!modal || !modalTitle || !modalBody) {
            return;
        }

        const templateId = trigger.dataset.templateId;
        const planName = trigger.dataset.planName;

        if (!templateId) {
            return;
        }

        const template = document.getElementById(templateId);

        if (!template) {
            return;
        }

        const servicesLabel =
            translations.services || 'Services';

        modalTitle.textContent = planName
            ? `${planName} - ${servicesLabel}`
            : servicesLabel;

        modalBody.innerHTML = template.innerHTML;

        modal.classList.add('is-open');

        modal.setAttribute(
            'aria-hidden',
            'false'
        );

        document.body.style.overflow = 'hidden';
    }

    /*
    |--------------------------------------------------------------------------
    | Close Modal
    |--------------------------------------------------------------------------
    */

    function closeServicesModal() {
        if (!modal) {
            return;
        }

        modal.classList.remove('is-open');

        modal.setAttribute(
            'aria-hidden',
            'true'
        );

        document.body.style.overflow = '';
    }

    /*
    |--------------------------------------------------------------------------
    | Click Events
    |--------------------------------------------------------------------------
    */

    document.addEventListener('click', function (event) {
        const trigger = event.target.closest(
            '[data-services-modal-trigger]'
        );

        if (trigger) {
            openServicesModal(trigger);

            return;
        }

        const closeButton = event.target.closest(
            '[data-services-modal-close]'
        );

        if (closeButton) {
            closeServicesModal();
        }
    });

    /*
    |--------------------------------------------------------------------------
    | Backdrop
    |--------------------------------------------------------------------------
    */

    if (modal) {
        modal.addEventListener('click', function (event) {
            if (event.target !== modal) {
                return;
            }

            closeServicesModal();
        });
    }

    /*
    |--------------------------------------------------------------------------
    | Escape
    |--------------------------------------------------------------------------
    */

    document.addEventListener('keydown', function (event) {
        if (
            event.key === 'Escape' &&
            modal?.classList.contains('is-open')
        ) {
            closeServicesModal();
        }
    });
});
