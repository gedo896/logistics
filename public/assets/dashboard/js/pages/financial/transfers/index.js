(() => {
    'use strict';

    document.addEventListener('DOMContentLoaded', () => {
        initializeCancelTransferModal();
    });

    /*
    |--------------------------------------------------------------------------
    | Cancel Financial Transfer
    |--------------------------------------------------------------------------
    */

    function initializeCancelTransferModal() {
        const cancelButtons = document.querySelectorAll(
            '.table-action-cancel'
        );

        const cancelForm = document.getElementById(
            'cancel_financial_transfer_form'
        );

        const transferNumber = document.getElementById(
            'cancel_financial_transfer_number'
        );

        if (!cancelButtons.length) {
            return;
        }

        cancelButtons.forEach((button) => {
            button.addEventListener('click', () => {
                setCancelFormAction(
                    cancelForm,
                    button.dataset.url
                );

                setTransferNumber(
                    transferNumber,
                    button.dataset.name
                );
            });
        });
    }

    /*
    |--------------------------------------------------------------------------
    | Set Form Action
    |--------------------------------------------------------------------------
    */

    function setCancelFormAction(form, url) {
        if (!form || !url) {
            return;
        }

        form.action = url;
    }

    /*
    |--------------------------------------------------------------------------
    | Set Transfer Number
    |--------------------------------------------------------------------------
    */

    function setTransferNumber(element, name) {
        if (!element) {
            return;
        }

        element.textContent = name ?? '';
    }
})();
