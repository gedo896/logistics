document.addEventListener('DOMContentLoaded', function () {
    const config = window.paymentsIndexConfig || {};

    const paymentMethodSelect = document.getElementById(
        'payments_filter_payment_method'
    );

    const financialAccountSelect = document.getElementById(
        'payments_filter_financial_account'
    );

    loadFilterOptions(
        config.urls?.paymentMethods,
        paymentMethodSelect,
        config.translations?.allPaymentMethods
    );

    loadFilterOptions(
        config.urls?.financialAccounts,
        financialAccountSelect,
        config.translations?.allFinancialAccounts
    );

    async function loadFilterOptions(url, select, placeholder) {
        if (!url || !select) {
            return;
        }

        const selectedValue = select.dataset.selected || '';

        try {
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    Accept: 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                },
                credentials: 'same-origin',
            });

            const contentType = response.headers.get('content-type');

            if (
                !contentType ||
                !contentType.includes('application/json')
            ) {
                throw new Error('Invalid server response');
            }

            const result = await response.json();

            if (!response.ok || !Array.isArray(result.data)) {
                throw new Error(
                    result.message || 'Invalid response'
                );
            }

            select.innerHTML = '';

            const placeholderOption = document.createElement('option');

            placeholderOption.value = '';
            placeholderOption.textContent = placeholder || '';

            select.appendChild(placeholderOption);

            result.data.forEach(function (item) {
                const option = document.createElement('option');

                option.value = item.id;

                option.textContent = item.code
                    ? `${item.name} — ${item.code}`
                    : item.name;

                if (
                    String(item.id) ===
                    String(selectedValue)
                ) {
                    option.selected = true;
                }

                select.appendChild(option);
            });

            select.disabled = false;
        } catch (error) {
            console.error(
                'Payment Filter Options Error:',
                error
            );

            select.innerHTML = '';

            const errorOption = document.createElement('option');

            errorOption.value = '';
            errorOption.textContent =
                config.translations?.failedToLoadData || '';

            select.appendChild(errorOption);

            select.disabled = true;
        }
    }
});
