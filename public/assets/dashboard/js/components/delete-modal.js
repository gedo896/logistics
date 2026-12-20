document.addEventListener('click', function (event) {

    /*
    |--------------------------------------------------------------------------
    | Delete Trigger
    |--------------------------------------------------------------------------
    */

    const button =
        event.target.closest(
            '[data-delete-modal-target][data-url]'
        );


    if (!button) {
        return;
    }


    /*
    |--------------------------------------------------------------------------
    | Target Modal
    |--------------------------------------------------------------------------
    */

    const target =
        button.dataset.deleteModalTarget;


    if (!target) {
        return;
    }


    const modalElement =
        document.querySelector(
            target
        );


    if (!modalElement) {
        return;
    }


    /*
    |--------------------------------------------------------------------------
    | Delete Form
    |--------------------------------------------------------------------------
    */

    const form =
        modalElement.querySelector(
            '[data-delete-form]'
        );


    if (!form) {
        return;
    }


    form.action =
        button.dataset.url;


    /*
    |--------------------------------------------------------------------------
    | Show Modal
    |--------------------------------------------------------------------------
    */

    if (
        typeof KTModal ===
        'undefined'
    ) {
        return;
    }


    const modal =
        KTModal.getOrCreateInstance(
            modalElement
        );


    modal.show();
});
