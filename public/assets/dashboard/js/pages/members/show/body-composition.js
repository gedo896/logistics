/*
|--------------------------------------------------------------------------
| Member Body Composition
|--------------------------------------------------------------------------
|
| Responsibilities:
| - Open / close Add Measurement modal
| - Set default measurement date
| - Submit measurement using AJAX
| - Display Laravel validation errors
| - Prevent duplicate submissions
| - Notify profile tabs after successful creation
|
|--------------------------------------------------------------------------
*/

document.addEventListener(
    'DOMContentLoaded',
    function () {
        'use strict';


        /*
        |--------------------------------------------------------------------------
        | Configuration
        |--------------------------------------------------------------------------
        */

        const memberShow =
            window.memberShow || {};

        const config =
            memberShow.getConfig
                ? memberShow.getConfig()
                : (
                    window.memberShowConfig ||
                    {}
                );

        const bodyCompositionConfig =
            config.bodyComposition || {};

        const translations =
            config.translations || {};


        function trans(
            key,
            fallback = ''
        ) {
            return translations[key] ||
                fallback;
        }


        /*
        |--------------------------------------------------------------------------
        | Elements
        |--------------------------------------------------------------------------
        */

        const tabsContainer =
            document.getElementById(
                'member_profile_tabs'
            );

        const toolbar =
            document.getElementById(
                'member_measurements_toolbar'
            );

        const openButton =
            document.getElementById(
                'member_add_measurement_btn'
            );

        const modal =
            document.getElementById(
                'member_body_composition_modal'
            );

        const form =
            document.getElementById(
                'member_body_composition_form'
            );

        const measuredAtInput =
            document.getElementById(
                'body_composition_measured_at'
            );

        const submitButton =
            document.getElementById(
                'member_body_composition_submit'
            );

        const submitSpinner =
            document.getElementById(
                'member_body_composition_submit_spinner'
            );

        const submitIcon =
            document.getElementById(
                'member_body_composition_submit_icon'
            );

        const submitText =
            document.getElementById(
                'member_body_composition_submit_text'
            );

        const formError =
            document.getElementById(
                'member_body_composition_form_error'
            );


        if (
            !tabsContainer ||
            !toolbar ||
            !openButton ||
            !modal ||
            !form
        ) {
            return;
        }


        /*
        |--------------------------------------------------------------------------
        | State
        |--------------------------------------------------------------------------
        */

        let submitting =
            false;


        /*
        |--------------------------------------------------------------------------
        | Helpers
        |--------------------------------------------------------------------------
        */

        function padNumber(
            value
        ) {
            return String(value)
                .padStart(
                    2,
                    '0'
                );
        }


        function getCurrentLocalDateTime() {
            const now =
                new Date();

            return [
                now.getFullYear(),
                '-',
                padNumber(
                    now.getMonth() + 1
                ),
                '-',
                padNumber(
                    now.getDate()
                ),
                'T',
                padNumber(
                    now.getHours()
                ),
                ':',
                padNumber(
                    now.getMinutes()
                ),
            ].join('');
        }


        function getCsrfToken() {
            return document
                .querySelector(
                    'meta[name="csrf-token"]'
                )
                ?.getAttribute(
                    'content'
                ) || '';
        }


        /*
        |--------------------------------------------------------------------------
        | Toolbar
        |--------------------------------------------------------------------------
        */

        function getActiveTabName() {
            const activeTab =
                tabsContainer.querySelector(
                    '[data-member-tab].active'
                );

            return activeTab?.dataset
                ?.memberTab || 'overview';
        }


        function refreshToolbar() {
            toolbar.hidden =
                getActiveTabName() !==
                'measurements';
        }


        tabsContainer.addEventListener(
            'click',
            function (event) {
                const tab =
                    event.target.closest(
                        '[data-member-tab]'
                    );

                if (!tab) {
                    return;
                }

                const tabName =
                    tab.dataset.memberTab;

                /*
                 * profile-tabs.js changes the
                 * active class in the same click.
                 *
                 * Delay toolbar refresh until
                 * current click handlers finish.
                 */
                window.setTimeout(
                    function () {
                        toolbar.hidden =
                            tabName !==
                            'measurements';
                    },
                    0
                );
            }
        );


        /*
        |--------------------------------------------------------------------------
        | Validation
        |--------------------------------------------------------------------------
        */

        function clearValidationErrors() {
            form
                .querySelectorAll(
                    '.app-form-control.is-invalid'
                )
                .forEach(
                    function (field) {
                        field.classList.remove(
                            'is-invalid'
                        );
                    }
                );

            form
                .querySelectorAll(
                    '[data-error-for]'
                )
                .forEach(
                    function (element) {
                        element.textContent =
                            '';

                        element.hidden =
                            true;
                    }
                );

            if (formError) {
                formError.textContent =
                    '';

                formError.hidden =
                    true;
            }
        }


        function findField(
            fieldName
        ) {
            return form.elements
                .namedItem(
                    fieldName
                );
        }


        function showFieldError(
            fieldName,
            message
        ) {
            const field =
                findField(
                    fieldName
                );

            if (
                field &&
                field.classList
            ) {
                field.classList.add(
                    'is-invalid'
                );
            }

            const errorElement =
                form.querySelector(
                    `[data-error-for="${CSS.escape(fieldName)}"]`
                );

            if (!errorElement) {
                return;
            }

            errorElement.textContent =
                message;

            errorElement.hidden =
                false;
        }


        function showValidationErrors(
            errors
        ) {
            if (
                !errors ||
                typeof errors !==
                'object'
            ) {
                return;
            }

            let firstInvalidField =
                null;

            Object.entries(
                errors
            ).forEach(
                function (
                    [
                        fieldName,
                        messages,
                    ]
                ) {
                    const message =
                        Array.isArray(
                            messages
                        )
                            ? messages[0]
                            : messages;

                    if (!message) {
                        return;
                    }

                    showFieldError(
                        fieldName,
                        message
                    );

                    if (
                        !firstInvalidField
                    ) {
                        firstInvalidField =
                            findField(
                                fieldName
                            );
                    }
                }
            );

            if (
                firstInvalidField &&
                typeof firstInvalidField.focus ===
                'function'
            ) {
                firstInvalidField.focus();
            }
        }


        function showGeneralError(
            message
        ) {
            if (!formError) {
                return;
            }

            formError.textContent =
                message ||
                'Unable to save measurement.';

            formError.hidden =
                false;
        }


        /*
        |--------------------------------------------------------------------------
        | Submit State
        |--------------------------------------------------------------------------
        */

        function setSubmitting(
            value
        ) {
            submitting =
                value;

            if (!submitButton) {
                return;
            }

            submitButton.disabled =
                value;

            if (submitSpinner) {
                submitSpinner.hidden =
                    !value;
            }

            if (submitIcon) {
                submitIcon.hidden =
                    value;
            }

            if (submitText) {
                submitText.textContent =
                    value
                        ? trans(
                            'saving',
                            'Saving...'
                        )
                        : trans(
                            'save',
                            'Save'
                        );
            }
        }


        /*
        |--------------------------------------------------------------------------
        | Form Reset
        |--------------------------------------------------------------------------
        */

        function resetForm() {
            form.reset();

            clearValidationErrors();

            if (measuredAtInput) {
                measuredAtInput.value =
                    getCurrentLocalDateTime();

                /*
                 * Browser-side protection.
                 * Server still validates
                 * before_or_equal:now.
                 */
                measuredAtInput.max =
                    getCurrentLocalDateTime();
            }

            setSubmitting(
                false
            );
        }


        /*
        |--------------------------------------------------------------------------
        | Modal
        |--------------------------------------------------------------------------
        */

        function openModal() {
            resetForm();

            modal.hidden =
                false;

            document.body.classList.add(
                'app-modal-open'
            );

            window.setTimeout(
                function () {
                    measuredAtInput?.focus();
                },
                0
            );
        }


        function closeModal() {
            if (submitting) {
                return;
            }

            modal.hidden =
                true;

            clearValidationErrors();

            document.body.classList.remove(
                'app-modal-open'
            );
        }


        openButton.addEventListener(
            'click',
            function () {
                openModal();
            }
        );


        modal.addEventListener(
            'click',
            function (event) {
                const closeButton =
                    event.target.closest(
                        '[data-body-composition-close]'
                    );

                if (!closeButton) {
                    return;
                }

                closeModal();
            }
        );


        document.addEventListener(
            'keydown',
            function (event) {
                if (
                    event.key !==
                    'Escape'
                ) {
                    return;
                }

                if (modal.hidden) {
                    return;
                }

                closeModal();
            }
        );


        /*
        |--------------------------------------------------------------------------
        | Response
        |--------------------------------------------------------------------------
        */

        async function parseResponse(
            response
        ) {
            const contentType =
                response.headers.get(
                    'content-type'
                ) || '';

            if (
                !contentType.includes(
                    'application/json'
                )
            ) {
                throw new Error(
                    'Invalid server response.'
                );
            }

            return await response.json();
        }


        /*
        |--------------------------------------------------------------------------
        | Success Feedback
        |--------------------------------------------------------------------------
        */
        function showSuccessMessage(message) {
            if (
                typeof window.showAppToast ===
                'function'
            ) {
                window.showAppToast(
                    'success',
                    trans(
                        'successTitle',
                        'Success'
                    ),
                    message
                );

                return;
            }

            console.info(
                message
            );
        }


        /*
        |--------------------------------------------------------------------------
        | Error Feedback
        |--------------------------------------------------------------------------
        */
        function showErrorMessage(message) {
            if (
                typeof window.showAppToast ===
                'function'
            ) {
                window.showAppToast(
                    'error',
                    trans(
                        'errorTitle',
                        'Error'
                    ),
                    message
                );

                return;
            }

            console.error(
                message
            );
        }


        /*
        |--------------------------------------------------------------------------
        | Form Submit
        |--------------------------------------------------------------------------
        */

        form.addEventListener(
            'submit',
            async function (event) {
                event.preventDefault();

                if (submitting) {
                    return;
                }

                clearValidationErrors();

                const storeUrl =
                    bodyCompositionConfig
                        .storeUrl ||
                    form.action;

                if (!storeUrl) {
                    showGeneralError(
                        'Missing body composition store URL.'
                    );

                    return;
                }

                setSubmitting(
                    true
                );

                try {
                    const formData =
                        new FormData(
                            form
                        );

                    const response =
                        await fetch(
                            storeUrl,
                            {
                                method:
                                    'POST',

                                headers: {
                                    'Accept':
                                        'application/json',

                                    'X-Requested-With':
                                        'XMLHttpRequest',

                                    'X-CSRF-TOKEN':
                                        getCsrfToken(),
                                },

                                body:
                                formData,
                            }
                        );

                    const result =
                        await parseResponse(
                            response
                        );


                    /*
                    |--------------------------------------------------------------------------
                    | Validation Error
                    |--------------------------------------------------------------------------
                    */

                    if (
                        response.status ===
                        422
                    ) {
                        showValidationErrors(
                            result.errors ||
                            {}
                        );

                        showGeneralError(
                            result.message ||
                            'Please check the entered data.'
                        );

                        return;
                    }


                    /*
                    |--------------------------------------------------------------------------
                    | Other Error
                    |--------------------------------------------------------------------------
                    */

                    if (
                        !response.ok ||
                        result.status ===
                        false
                    ) {
                        throw new Error(
                            result.message ||
                            `Request failed: ${response.status}`
                        );
                    }


                    /*
                    |--------------------------------------------------------------------------
                    | Success
                    |--------------------------------------------------------------------------
                    */

                    modal.hidden =
                        true;

                    document.body.classList.remove(
                        'app-modal-open'
                    );

                    resetForm();

                    showSuccessMessage(
                        result.message ||
                        trans(
                            'measurementCreated',
                            'Measurement added successfully.'
                        )
                    );


                    /*
                     * profile-tabs.js can listen
                     * to this event and invalidate
                     * the Measurements cache.
                     */
                    document.dispatchEvent(
                        new CustomEvent(
                            'member:body-composition-created',
                            {
                                detail: {
                                    uuid:
                                        result.data
                                            ?.uuid ||
                                        null,
                                },
                            }
                        )
                    );

                } catch (error) {
                    console.error(
                        'Member body composition error:',
                        error
                    );

                    const message =
                        error.message ||
                        'Unable to save measurement.';

                    showGeneralError(
                        message
                    );

                    showErrorMessage(
                        message
                    );
                } finally {
                    setSubmitting(
                        false
                    );
                }
            }
        );


        /*
        |--------------------------------------------------------------------------
        | Initial State
        |--------------------------------------------------------------------------
        */

        refreshToolbar();
    }
);
