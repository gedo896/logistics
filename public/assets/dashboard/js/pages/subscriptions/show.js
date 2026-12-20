document.addEventListener('DOMContentLoaded', function () {
    const config = window.subscriptionShowConfig || {};
    const urls = config.urls || {};
    const t = config.translations || {};

    const form = document.getElementById('add_subscription_payment_form');

    if (!form) {
        return;
    }

    const paymentMethodSelect = document.getElementById(
        'subscription_payment_method'
    );

    const financialAccountSelect = document.getElementById(
        'subscription_payment_financial_account'
    );

    const paymentAmountInput = document.getElementById(
        'subscription_payment_amount'
    );

    const referenceWrapper = document.getElementById(
        'subscription_payment_reference_wrapper'
    );

    const referenceInput = document.getElementById(
        'subscription_payment_reference'
    );

    const referenceRequired = document.getElementById(
        'subscription_payment_reference_required'
    );

    const submitButton = document.getElementById(
        'subscription_payment_submit'
    );

    const submitText = document.getElementById(
        'subscription_payment_submit_text'
    );

    /*
    |--------------------------------------------------------------------------
    | Helpers
    |--------------------------------------------------------------------------
    */

    async function parseJsonResponse(response) {
        try {
            return await response.json();
        } catch (error) {
            throw new Error(t.invalidServerResponse);
        }
    }

    function escapeHtml(value) {
        const element = document.createElement('div');

        element.textContent = value ?? '';

        return element.innerHTML;
    }

    function formatMoney(amount) {
        return Number(amount || 0).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });
    }

    /*
    |--------------------------------------------------------------------------
    | Payment Methods
    |--------------------------------------------------------------------------
    */

    async function loadPaymentMethods() {
        if (!urls.paymentMethods) {
            return;
        }

        paymentMethodSelect.disabled = true;

        paymentMethodSelect.innerHTML = `
            <option value="">
                ${escapeHtml(t.loadingPaymentMethods)}
            </option>
        `;

        try {
            const response = await fetch(urls.paymentMethods, {
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                },
                credentials: 'same-origin',
            });

            const result = await parseJsonResponse(response);

            if (!response.ok) {
                throw new Error(
                    result.message || t.processFailed
                );
            }

            const items = result.data ?? result;

            paymentMethodSelect.innerHTML = `
                <option value="">
                    ${escapeHtml(t.selectPaymentMethod)}
                </option>
            `;

            items.forEach(function (item) {
                const option = document.createElement('option');

                option.value = item.id;
                option.textContent = item.name;

                option.dataset.requiresReference =
                    item.requires_reference === true ||
                    Number(item.requires_reference) === 1
                        ? '1'
                        : '0';

                paymentMethodSelect.appendChild(option);
            });

            paymentMethodSelect.disabled = false;
        } catch (error) {
            console.error(
                'Load Payment Methods Error:',
                error
            );

            paymentMethodSelect.innerHTML = `
                <option value="">
                    ${escapeHtml(t.paymentMethodsUnavailable)}
                </option>
            `;
        }
    }

    /*
    |--------------------------------------------------------------------------
    | Financial Accounts
    |--------------------------------------------------------------------------
    */

    async function loadFinancialAccounts() {
        if (!urls.financialAccounts) {
            return;
        }

        financialAccountSelect.disabled = true;

        financialAccountSelect.innerHTML = `
            <option value="">
                ${escapeHtml(t.loadingFinancialAccounts)}
            </option>
        `;

        try {
            const response = await fetch(urls.financialAccounts, {
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                },
                credentials: 'same-origin',
            });

            const result = await parseJsonResponse(response);

            if (!response.ok) {
                throw new Error(
                    result.message || t.processFailed
                );
            }

            const items = result.data ?? result;

            financialAccountSelect.innerHTML = `
                <option value="">
                    ${escapeHtml(t.selectFinancialAccount)}
                </option>
            `;

            items.forEach(function (item) {
                const option = document.createElement('option');

                option.value = item.id;

                option.textContent = item.code
                    ? `${item.name} — ${item.code}`
                    : item.name;

                financialAccountSelect.appendChild(option);
            });

            financialAccountSelect.disabled = false;
        } catch (error) {
            console.error(
                'Load Financial Accounts Error:',
                error
            );

            financialAccountSelect.innerHTML = `
                <option value="">
                    ${escapeHtml(t.financialAccountsUnavailable)}
                </option>
            `;
        }
    }

    /*
    |--------------------------------------------------------------------------
    | Payment Reference
    |--------------------------------------------------------------------------
    */

    function updateReferenceField() {
        const option =
            paymentMethodSelect.options[
                paymentMethodSelect.selectedIndex
                ];

        const requiresReference =
            option?.dataset.requiresReference === '1';

        referenceWrapper.hidden = !requiresReference;
        referenceRequired.hidden = !requiresReference;
        referenceInput.required = requiresReference;

        if (!requiresReference) {
            referenceInput.value = '';
        }
    }

    paymentMethodSelect.addEventListener(
        'change',
        updateReferenceField
    );

    /*
    |--------------------------------------------------------------------------
    | Validation
    |--------------------------------------------------------------------------
    */

    function clearErrors() {
        form
            .querySelectorAll('[data-error-for]')
            .forEach(function (element) {
                element.textContent = '';
            });
    }

    function showValidationErrors(errors) {
        Object.entries(errors || {}).forEach(
            function ([field, messages]) {
                const element = form.querySelector(
                    `[data-error-for="${field}"]`
                );

                const message = Array.isArray(messages)
                    ? messages[0]
                    : messages;

                if (element) {
                    element.textContent = message;
                    return;
                }

                console.warn(field, message);
            }
        );
    }

    /*
    |--------------------------------------------------------------------------
    | Submit State
    |--------------------------------------------------------------------------
    */

    function setSubmitting(submitting) {
        submitButton.disabled = submitting;

        submitText.textContent = submitting
            ? t.processing
            : t.addPayment;
    }

    /*
    |--------------------------------------------------------------------------
    | Invoice UI
    |--------------------------------------------------------------------------
    */

    function updateInvoiceUI(invoice) {
        if (!invoice) {
            return;
        }

        const paidAmount = document.getElementById(
            'subscription_paid_amount'
        );

        const remainingAmount = document.getElementById(
            'subscription_remaining_amount'
        );

        const invoiceRemaining = document.getElementById(
            'subscription_invoice_remaining_amount'
        );

        const modalRemaining = document.getElementById(
            'subscription_modal_remaining_amount'
        );

        const invoiceStatus = document.getElementById(
            'subscription_invoice_status'
        );

        const addPaymentButton = document.getElementById(
            'subscription_add_payment_button'
        );

        if (paidAmount) {
            paidAmount.textContent = formatMoney(
                invoice.paid_amount
            );
        }

        if (remainingAmount) {
            remainingAmount.textContent = formatMoney(
                invoice.remaining_amount
            );
        }

        if (invoiceRemaining) {
            invoiceRemaining.textContent = formatMoney(
                invoice.remaining_amount
            );
        }

        if (modalRemaining) {
            modalRemaining.textContent = formatMoney(
                invoice.remaining_amount
            );
        }

        if (invoiceStatus) {
            invoiceStatus.textContent =
                invoice.status_label || '-';
        }

        const remaining = Number(
            invoice.remaining_amount || 0
        );

        paymentAmountInput.max = remaining;

        paymentAmountInput.value =
            remaining > 0
                ? remaining
                : '';

        if (remaining <= 0) {
            if (addPaymentButton) {
                addPaymentButton.hidden = true;
            }

            paymentAmountInput.disabled = true;
            paymentMethodSelect.disabled = true;
            financialAccountSelect.disabled = true;
            submitButton.disabled = true;
        }
    }

    /*
    |--------------------------------------------------------------------------
    | Payments
    |--------------------------------------------------------------------------
    */

    function appendPayment(payment) {
        const list = document.getElementById(
            'subscription_payment_list'
        );

        if (!list || !payment) {
            return;
        }

        const noPayments = document.getElementById(
            'subscription_no_payments'
        );

        if (noPayments) {
            noPayments.remove();
        }

        const item = document.createElement('div');

        item.className = 'subscription-payment-item';

        const paymentNumber = escapeHtml(
            payment.payment_number
        );

        const paymentMethod = escapeHtml(
            payment.payment_method || '-'
        );

        const financialAccount = escapeHtml(
            payment.financial_account || '-'
        );

        const referenceNumber = escapeHtml(
            payment.reference_number || ''
        );

        const currency = escapeHtml(
            payment.currency || ''
        );

        const statusLabel = escapeHtml(
            payment.status_label || '-'
        );

        const paidAt = escapeHtml(
            payment.paid_at || '-'
        );

        const referenceHtml = referenceNumber
            ? `
                <span>•</span>
                <span>${referenceNumber}</span>
            `
            : '';

        item.innerHTML = `
            <div class="subscription-payment-main">
                <div class="subscription-payment-number">
                    ${paymentNumber}
                </div>

                <div class="subscription-payment-meta">
                    <span>${paymentMethod}</span>
                    <span>•</span>
                    <span>${financialAccount}</span>
                    ${referenceHtml}
                </div>
            </div>

            <div class="subscription-payment-amount">
                <strong>
                    ${formatMoney(payment.amount)}
                    ${currency}
                </strong>

                <span>
                    ${statusLabel}
                </span>

                <small dir="ltr">
                    ${paidAt}
                </small>
            </div>
        `;

        list.prepend(item);
    }

    /*
    |--------------------------------------------------------------------------
    | Reset Form
    |--------------------------------------------------------------------------
    */

    function resetPaymentForm(invoice) {
        paymentMethodSelect.value = '';
        financialAccountSelect.value = '';
        referenceInput.value = '';

        updateReferenceField();

        const remaining = Number(
            invoice?.remaining_amount || 0
        );

        if (remaining > 0) {
            paymentAmountInput.value =
                invoice.remaining_amount;
        }
    }

    /*
    |--------------------------------------------------------------------------
    | Submit Payment
    |--------------------------------------------------------------------------
    */

    form.addEventListener(
        'submit',
        async function (event) {
            event.preventDefault();

            clearErrors();
            setSubmitting(true);

            try {
                const response = await fetch(
                    form.action,
                    {
                        method: 'POST',

                        headers: {
                            Accept: 'application/json',
                            'X-Requested-With':
                                'XMLHttpRequest',
                        },

                        credentials: 'same-origin',

                        body: new FormData(form),
                    }
                );

                const result =
                    await parseJsonResponse(response);

                if (response.status === 422) {
                    showValidationErrors(
                        result.errors || {}
                    );

                    showAppToast(
                        'warning',
                        t.warning,
                        result.message ||
                        t.validationError
                    );

                    return;
                }

                if (
                    !response.ok ||
                    result.status !== true
                ) {
                    throw new Error(
                        result.message ||
                        t.processFailed
                    );
                }

                appendPayment(
                    result.data?.payment
                );

                updateInvoiceUI(
                    result.data?.invoice
                );

                showAppToast(
                    'success',
                    t.success,
                    result.message ||
                    t.paymentAddedSuccessfully
                );

                const dismissButton = form
                    .closest('.kt-modal')
                    ?.querySelector(
                        '[data-kt-modal-dismiss="true"]'
                    );

                if (dismissButton) {
                    dismissButton.click();
                }

                resetPaymentForm(
                    result.data?.invoice
                );
            } catch (error) {
                console.error(
                    'Add Subscription Payment Error:',
                    error
                );

                showAppToast(
                    'error',
                    t.error,
                    error.message ||
                    t.processFailed
                );
            } finally {
                setSubmitting(false);
            }
        }
    );

    /*
    |--------------------------------------------------------------------------
    | Initialize
    |--------------------------------------------------------------------------
    */

    loadPaymentMethods();
    loadFinancialAccounts();
});
