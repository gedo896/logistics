(() => {
    'use strict';

    const config = window.incomeExpensesConfig || {};
    const translations = config.translations || {};

    document.addEventListener('DOMContentLoaded', () => {
        initializeTransactionForms();
        initializeFinancialModalTriggers();
    });

    /*
    |--------------------------------------------------------------------------
    | Transaction Forms
    |--------------------------------------------------------------------------
    */

    function initializeTransactionForms() {
        const forms = document.querySelectorAll(
            '[data-transaction-form]'
        );

        forms.forEach((form) => {
            form.addEventListener('submit', async (event) => {
                event.preventDefault();

                await submitFinancialTransactionForm(form);
            });
        });
    }

    async function submitFinancialTransactionForm(form) {
        clearTransactionFormErrors(form);

        const submitButton = form.querySelector(
            '[type="submit"]'
        );

        setTransactionFormLoading(
            submitButton,
            true
        );

        try {
            const response = await fetch(form.action, {
                method: 'POST',

                headers: {
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                },

                body: new FormData(form),
            });

            let responseData = {};

            try {
                responseData = await response.json();
            } catch (error) {
                responseData = {};
            }

            /*
            |--------------------------------------------------------------------------
            | Validation
            |--------------------------------------------------------------------------
            */

            if (response.status === 422) {
                showTransactionFormErrors(
                    form,
                    responseData.errors ?? {}
                );

                return;
            }

            /*
            |--------------------------------------------------------------------------
            | Request Error
            |--------------------------------------------------------------------------
            */

            if (!response.ok) {
                throw new Error(
                    responseData.message ||
                    translations.somethingWentWrong ||
                    'Something went wrong.'
                );
            }

            /*
            |--------------------------------------------------------------------------
            | Success
            |--------------------------------------------------------------------------
            */

            closeTransactionModal(form);

            showTransactionSuccess(
                responseData.message
            );

            form.reset();

            setTimeout(() => {
                window.location.reload();
            }, 500);

        } catch (error) {
            console.error(
                'Financial transaction request failed:',
                error
            );

            showTransactionError(
                error.message ||
                translations.somethingWentWrong ||
                'Something went wrong.'
            );

        } finally {
            setTransactionFormLoading(
                submitButton,
                false
            );
        }
    }

    /*
    |--------------------------------------------------------------------------
    | Validation Errors
    |--------------------------------------------------------------------------
    */

    function showTransactionFormErrors(form, errors) {
        Object.entries(errors).forEach(
            ([field, messages]) => {
                /*
                 * Laravel may return nested fields:
                 * items.0.amount
                 */
                const fieldName = field.replace(
                    /\.\d+\./g,
                    '[]'
                );

                let input = form.querySelector(
                    `[name="${escapeSelectorValue(field)}"]`
                );

                if (!input) {
                    input = form.querySelector(
                        `[name="${escapeSelectorValue(fieldName)}"]`
                    );
                }

                const errorElement = form.querySelector(
                    `[data-error="${escapeSelectorValue(field)}"]`
                );

                if (input) {
                    input.classList.add('is-invalid');
                }

                if (errorElement) {
                    errorElement.textContent =
                        Array.isArray(messages)
                            ? messages[0]
                            : messages;
                }
            }
        );

        const firstInvalid = form.querySelector(
            '.is-invalid'
        );

        if (firstInvalid) {
            firstInvalid.focus();
        }
    }

    /*
    |--------------------------------------------------------------------------
    | Clear Errors
    |--------------------------------------------------------------------------
    */

    function clearTransactionFormErrors(form) {
        form
            .querySelectorAll('.app-modal-form-control')
            .forEach((input) => {
                input.classList.remove('is-invalid');
            });

        form
            .querySelectorAll('[data-error]')
            .forEach((element) => {
                element.textContent = '';
            });
    }

    /*
    |--------------------------------------------------------------------------
    | Loading State
    |--------------------------------------------------------------------------
    */

    function setTransactionFormLoading(
        button,
        loading
    ) {
        if (!button) {
            return;
        }

        button.disabled = loading;

        const submitText = button.querySelector(
            '.submit-text'
        );

        const processingText = button.querySelector(
            '.processing-text'
        );

        const icon = button.querySelector(
            '.submit-icon'
        );

        if (submitText) {
            submitText.classList.toggle(
                'hidden',
                loading
            );
        }

        if (processingText) {
            processingText.classList.toggle(
                'hidden',
                !loading
            );
        }

        if (icon) {
            icon.classList.toggle(
                'hidden',
                loading
            );
        }
    }

    /*
    |--------------------------------------------------------------------------
    | Close KT Modal
    |--------------------------------------------------------------------------
    */

    function closeTransactionModal(form) {
        const modalId = form.dataset.modalId;

        if (!modalId) {
            return;
        }

        const modalElement = document.getElementById(
            modalId
        );

        if (!modalElement) {
            return;
        }

        if (
            typeof KTModal !== 'undefined' &&
            typeof KTModal.getInstance === 'function'
        ) {
            const modal = KTModal.getInstance(
                modalElement
            );

            if (modal) {
                modal.hide();
            }
        }
    }

    /*
    |--------------------------------------------------------------------------
    | Success Message
    |--------------------------------------------------------------------------
    */

    function showTransactionSuccess(message) {
        if (!message) {
            return;
        }

        if (typeof Swal !== 'undefined') {
            Swal.fire({
                icon: 'success',
                text: message,
                timer: 1500,
                showConfirmButton: false,
            });

            return;
        }

        console.log(message);
    }

    /*
    |--------------------------------------------------------------------------
    | Error Message
    |--------------------------------------------------------------------------
    */

    function showTransactionError(message) {
        if (typeof Swal !== 'undefined') {
            Swal.fire({
                icon: 'error',
                text: message,
                confirmButtonText:
                    translations.ok || 'OK',
            });

            return;
        }

        alert(message);
    }

    /*
    |--------------------------------------------------------------------------
    | Financial Modal Triggers
    |--------------------------------------------------------------------------
    */

    function initializeFinancialModalTriggers() {
        const triggers = document.querySelectorAll(
            '[data-financial-modal-trigger]'
        );

        triggers.forEach((trigger) => {
            trigger.addEventListener(
                'click',
                async () => {
                    await loadFinancialModalOptions(
                        trigger
                    );
                }
            );
        });
    }

    async function loadFinancialModalOptions(trigger) {
        const modalSelector = trigger.getAttribute(
            'data-kt-modal-toggle'
        );

        const accountsUrl =
            trigger.dataset.accountsUrl;

        const categoriesUrl =
            trigger.dataset.categoriesUrl;

        if (
            !modalSelector ||
            !accountsUrl ||
            !categoriesUrl
        ) {
            console.error(
                'Financial modal configuration is incomplete.'
            );

            return;
        }

        const modal = document.querySelector(
            modalSelector
        );

        if (!modal) {
            console.error(
                'Financial modal not found:',
                modalSelector
            );

            return;
        }

        const accountSelect = modal.querySelector(
            '[data-financial-options="accounts"]'
        );

        const categorySelect = modal.querySelector(
            '[data-financial-options="categories"]'
        );

        if (!accountSelect || !categorySelect) {
            console.error(
                'Financial account/category selects were not found.'
            );

            return;
        }

        setSelectLoading(accountSelect);
        setSelectLoading(categorySelect);

        await Promise.allSettled([
            loadOptions(
                accountsUrl,
                accountSelect,
                translations.selectFinancialAccount ||
                'Select financial account'
            ),

            loadOptions(
                categoriesUrl,
                categorySelect,
                translations.selectCategory ||
                'Select category'
            ),
        ]);
    }

    /*
    |--------------------------------------------------------------------------
    | Load Options
    |--------------------------------------------------------------------------
    */

    async function loadOptions(
        url,
        select,
        placeholder
    ) {
        try {
            const response = await fetch(url, {
                method: 'GET',

                headers: {
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                },

                credentials: 'same-origin',
            });

            const contentType =
                response.headers.get('content-type');

            if (
                !contentType ||
                !contentType.includes(
                    'application/json'
                )
            ) {
                throw new Error(
                    `Expected JSON response (${response.status})`
                );
            }

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message ||
                    `Request failed (${response.status})`
                );
            }

            if (!Array.isArray(result.data)) {
                throw new Error(
                    'result.data must be an array'
                );
            }

            fillSelect(
                select,
                result.data,
                placeholder
            );

        } catch (error) {
            console.error(
                'Failed to load financial options:',
                error
            );

            setSelectError(
                select,
                translations.failedToLoadData ||
                'Failed to load data'
            );
        }
    }

    /*
    |--------------------------------------------------------------------------
    | Fill Select
    |--------------------------------------------------------------------------
    */

    function fillSelect(
        select,
        items,
        placeholder
    ) {
        select.innerHTML = '';

        select.appendChild(
            createOption(
                '',
                placeholder
            )
        );

        items.forEach((item) => {
            select.appendChild(
                createOption(
                    item.id,
                    item.name
                )
            );
        });

        select.disabled = false;
    }

    /*
    |--------------------------------------------------------------------------
    | Select Loading
    |--------------------------------------------------------------------------
    */

    function setSelectLoading(select) {
        select.disabled = true;
        select.innerHTML = '';

        select.appendChild(
            createOption(
                '',
                translations.loading ||
                'Loading...'
            )
        );
    }

    /*
    |--------------------------------------------------------------------------
    | Select Error
    |--------------------------------------------------------------------------
    */

    function setSelectError(
        select,
        message
    ) {
        select.disabled = true;
        select.innerHTML = '';

        select.appendChild(
            createOption(
                '',
                message
            )
        );
    }

    /*
    |--------------------------------------------------------------------------
    | Create Option
    |--------------------------------------------------------------------------
    */

    function createOption(
        value,
        text
    ) {
        const option = document.createElement(
            'option'
        );

        option.value = value;
        option.textContent = text ?? '';

        return option;
    }

    /*
    |--------------------------------------------------------------------------
    | Selector Helper
    |--------------------------------------------------------------------------
    */

    function escapeSelectorValue(value) {
        if (
            typeof CSS !== 'undefined' &&
            typeof CSS.escape === 'function'
        ) {
            return CSS.escape(value);
        }

        return String(value)
            .replace(/\\/g, '\\\\')
            .replace(/"/g, '\\"');
    }
})();
