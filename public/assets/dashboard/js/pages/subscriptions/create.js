/*
|--------------------------------------------------------------------------
| Member Subscription Create
|--------------------------------------------------------------------------
*/

(function() {
    'use strict';

    /*
    |--------------------------------------------------------------------------
    | Initialize
    |--------------------------------------------------------------------------
    */

    function initializeSubscriptionForm() {
        const subscriptionForm =
            document.getElementById('create_subscription_form');

        if (!subscriptionForm) {
            return;
        }

        /*
        |--------------------------------------------------------------------------
        | Configuration
        |--------------------------------------------------------------------------
        */

        const subscriptionConfigElement =
            document.getElementById('subscription_form_config');

        if (!subscriptionConfigElement) {
            console.error(
                'Subscription form configuration element is missing.'
            );

            return;
        }

        let subscriptionConfig = {};

        try {
            subscriptionConfig = JSON.parse(
                subscriptionConfigElement.textContent.trim() || '{}'
            );
        } catch (error) {
            console.error(
                'Invalid subscription form configuration.',
                error
            );

            return;
        }

        const routes =
            subscriptionConfig.routes ?? {};

        const translations =
            subscriptionConfig.translations ?? {};

        if (
            !subscriptionConfig.routes ||
            !subscriptionConfig.translations
        ) {
            console.error(
                'Subscription form configuration is incomplete.'
            );

            return;
        }

        /*
        |--------------------------------------------------------------------------
        | Translation Helper
        |--------------------------------------------------------------------------
        */

        function trans(
            key,
            fallback = ''
        ) {
            return translations[key] ?? fallback;
        }

        /*
        |--------------------------------------------------------------------------
        | Form State
        |--------------------------------------------------------------------------
        */

        const subscriptionFieldset =
            document.getElementById(
                'subscription_form_fieldset'
            );

        const subscriptionGlobalError =
            document.getElementById(
                'subscription_global_error'
            );

        const subscriptionGlobalErrorMessage =
            document.getElementById(
                'subscription_global_error_message'
            );

        const hasOpenFinancialPeriod =
            subscriptionForm.dataset.hasOpenFinancialPeriod ===
            '1';

        /*
        |--------------------------------------------------------------------------
        | Wizard
        |--------------------------------------------------------------------------
        */

        const subscriptionStepPanels =
            Array.from(
                subscriptionForm.querySelectorAll(
                    '[data-subscription-step]'
                )
            );

        const subscriptionStepIndicators =
            Array.from(
                subscriptionForm.querySelectorAll(
                    '[data-step-indicator]'
                )
            );

        const subscriptionNextButtons =
            Array.from(
                subscriptionForm.querySelectorAll(
                    '[data-subscription-next]'
                )
            );

        const subscriptionBackButtons =
            Array.from(
                subscriptionForm.querySelectorAll(
                    '[data-subscription-back]'
                )
            );

        const maxSubscriptionStep =
            2;

        let currentSubscriptionStep =
            1;

        /*
        |--------------------------------------------------------------------------
        | Member / Plan
        |--------------------------------------------------------------------------
        */

        const subscriptionMember =
            document.getElementById(
                'member_subscription_member'
            );

        const subscriptionPlan =
            document.getElementById(
                'member_subscription_plan'
            );

        /*
        |--------------------------------------------------------------------------
        | Contract
        |--------------------------------------------------------------------------
        */

        const subscriptionContractTemplate =
            document.getElementById(
                'member_subscription_contract_template'
            );

        const subscriptionContractReview =
            document.getElementById(
                'subscription_contract_review'
            );

        const subscriptionContractEmpty =
            document.getElementById(
                'subscription_contract_empty'
            );

        const subscriptionContractName =
            document.getElementById(
                'subscription_contract_name'
            );

        const subscriptionContractVersion =
            document.getElementById(
                'subscription_contract_version'
            );

        const subscriptionContractMemberSignature =
            document.getElementById(
                'subscription_contract_member_signature'
            );

        const subscriptionContractStaffSignature =
            document.getElementById(
                'subscription_contract_staff_signature'
            );

        const subscriptionContractPreviewButton =
            document.getElementById(
                'subscription_contract_preview_button'
            );

        const planPreviewDuration =
            document.getElementById(
                'subscription_plan_preview_duration'
            );

        const planPreviewBasePrice =
            document.getElementById(
                'subscription_plan_preview_base_price'
            );

        const planPreviewDiscount =
            document.getElementById(
                'subscription_plan_preview_discount'
            );

        const planPreviewFinalPrice =
            document.getElementById(
                'subscription_plan_preview_final_price'
            );

        /*
        |--------------------------------------------------------------------------
        | Subscription Details
        |--------------------------------------------------------------------------
        */

        const subscriptionStartDate =
            document.getElementById(
                'member_subscription_start_date'
            );

        const subscriptionSalesChannel =
            document.getElementById(
                'member_subscription_sales_channel'
            );

        const subscriptionDiscountType =
            document.getElementById(
                'member_subscription_discount_type'
            );

        const subscriptionDiscountValue =
            document.getElementById(
                'member_subscription_discount_value'
            );

        const subscriptionDiscountSuffix =
            document.getElementById(
                'member_subscription_discount_suffix'
            );

        /*
        |--------------------------------------------------------------------------
        | Financial Summary
        |--------------------------------------------------------------------------
        */

        const financialBasePrice =
            document.getElementById(
                'subscription_financial_base_price'
            );

        const financialDiscount =
            document.getElementById(
                'subscription_financial_discount'
            );

        const financialFinalPrice =
            document.getElementById(
                'subscription_financial_final_price'
            );

        /*
        |--------------------------------------------------------------------------
        | Payment
        |--------------------------------------------------------------------------
        */

        const subscriptionPaymentMethod =
            document.getElementById(
                'member_subscription_payment_method'
            );

        const subscriptionFinancialAccount =
            document.getElementById(
                'member_subscription_financial_account'
            );

        const subscriptionPaymentAmount =
            document.getElementById(
                'member_subscription_payment_amount'
            );

        const subscriptionPaymentCurrency =
            document.getElementById(
                'member_subscription_payment_currency'
            );

        const subscriptionPaymentRemainingAmount =
            document.getElementById(
                'subscription_payment_remaining_amount'
            );

        const subscriptionPaymentReferenceGroup =
            document.getElementById(
                'member_subscription_payment_reference_group'
            );

        const subscriptionPaymentReference =
            document.getElementById(
                'member_subscription_payment_reference'
            );

        /*
        |--------------------------------------------------------------------------
        | Submit
        |--------------------------------------------------------------------------
        */

        const subscriptionSubmit =
            document.getElementById(
                'member_subscription_submit'
            );

        const subscriptionSubmitText =
            document.getElementById(
                'member_subscription_submit_text'
            );

        /*
        |--------------------------------------------------------------------------
        | Review Summary
        |--------------------------------------------------------------------------
        */

        const summaryMember =
            document.getElementById(
                'subscription_summary_member'
            );

        const summaryPlan =
            document.getElementById(
                'subscription_summary_plan'
            );

        const summaryDuration =
            document.getElementById(
                'subscription_summary_duration'
            );

        const summaryStartDate =
            document.getElementById(
                'subscription_summary_start_date'
            );

        const summaryEndDate =
            document.getElementById(
                'subscription_summary_end_date'
            );

        const summaryBasePrice =
            document.getElementById(
                'subscription_summary_base_price'
            );

        const summaryDiscount =
            document.getElementById(
                'subscription_summary_discount'
            );

        const summaryFinalPrice =
            document.getElementById(
                'subscription_summary_final_price'
            );

        const summaryPaymentMethod =
            document.getElementById(
                'subscription_summary_payment_method'
            );

        const summaryFinancialAccount =
            document.getElementById(
                'subscription_summary_financial_account'
            );

        const summaryPaymentAmount =
            document.getElementById(
                'subscription_summary_payment_amount'
            );

        const summaryRemainingAmount =
            document.getElementById(
                'subscription_summary_remaining_amount'
            );

        const subscriptionReviewDebtRow =
            document.getElementById('subscription_review_debt_row');

        /*
        |--------------------------------------------------------------------------
        | URLs
        |--------------------------------------------------------------------------
        */

        const subscriptionMembersUrl =
            routes.membersOptions ?? null;

        const subscriptionPlansUrl =
            routes.plansOptions ?? null;

        const subscriptionSalesChannelsUrl =
            routes.salesChannelsOptions ?? null;

        const subscriptionPaymentMethodsUrl =
            routes.paymentMethodsOptions ?? null;

        const subscriptionFinancialAccountsUrl =
            routes.financialAccountsOptions ?? null;

        const subscriptionIndexUrl =
            routes.subscriptionsIndex ?? null;

        const expiredSubscriptionsUrl =
            routes.expiredSubscriptionsIndex ?? null;

        /*
        |--------------------------------------------------------------------------
        | Renewal
        |--------------------------------------------------------------------------
        */

        const renewalSubscription =
            subscriptionConfig.renewalSubscription ??
            null;

        const isRenewal =
            renewalSubscription !== null;

        const subscriptionSubmitDefaultText =
            isRenewal
                ? trans(
                    'renewSubscription',
                    'Renew Subscription'
                )
                : trans(
                    'createSubscription',
                    'Create Subscription'
                );

        const subscriptionSuccessMessage =
            isRenewal
                ? trans(
                    'subscriptionRenewedSuccessfully',
                    'Subscription renewed successfully.'
                )
                : trans(
                    'subscriptionCreatedSuccessfully',
                    'Subscription created successfully.'
                );

        /*
        |--------------------------------------------------------------------------
        | Runtime State
        |--------------------------------------------------------------------------
        */

        let availablePlans =
            [];

        let availablePaymentMethods =
            [];

        let currentFinalPrice =
            0;

        // Preserve manually entered payments when plan or discount changes.
        let paymentAmountEditedByUser = false;

        const subscriptionDebtCard = document.getElementById('subscription_debt_card');
        const subscriptionDebtAmount = document.getElementById('subscription_debt_amount');
        const subscriptionOverviewGrid = subscriptionDebtCard?.parentElement;

        function renderDebtCard(amount, currency, hasPlan) {
            if (!subscriptionDebtCard) return;
            const show = hasPlan && amount > 0.005;
            subscriptionDebtCard.hidden = !show;
            subscriptionOverviewGrid?.classList.toggle('has-debt', show);
            if (show && subscriptionDebtAmount) {
                subscriptionDebtAmount.textContent = formatMoney(amount, currency);
            }
        }

        let subscriptionSubmitting =
            false;

        /*
        |--------------------------------------------------------------------------
        | Member Select2
        |--------------------------------------------------------------------------
        */

        function initializeMemberSelect() {
            if (!subscriptionMember) {
                return;
            }

            if (
                typeof window.jQuery ===
                'undefined'
            ) {
                console.error(
                    'jQuery is not loaded.'
                );

                return;
            }

            if (
                typeof window.jQuery.fn.select2 ===
                'undefined'
            ) {
                console.error(
                    'Select2 is not loaded.'
                );

                return;
            }

            if (!subscriptionMembersUrl) {
                console.error(
                    'Members options URL is missing.'
                );

                return;
            }

            const $member =
                window.jQuery(
                    subscriptionMember
                );

            if (
                $member.hasClass(
                    'select2-hidden-accessible'
                )
            ) {
                $member.select2(
                    'destroy'
                );
            }

            $member.select2({
                width: '100%',

                dir:
                    subscriptionConfig.direction ??
                    'ltr',

                placeholder:
                    trans(
                        'selectMember',
                        'Select member'
                    ),

                allowClear: true,

                minimumInputLength: 0,

                selectionCssClass:
                    'subscription-member-select2-selection',

                dropdownCssClass:
                    'subscription-member-select2-dropdown',

                ajax: {
                    url:
                    subscriptionMembersUrl,

                    dataType:
                        'json',

                    delay:
                        300,

                    cache:
                        true,

                    data: function(params) {
                        return {
                            q:
                                params.term ||
                                '',

                            page:
                                params.page ||
                                1,

                            per_page:
                                20,
                        };
                    },

                    processResults: function(
                        data,
                        params
                    ) {
                        params.page =
                            params.page ||
                            1;

                        return {
                            results:
                                Array.isArray(
                                    data.results
                                )
                                    ? data.results
                                    : [],

                            pagination: {
                                more:
                                    Boolean(
                                        data.pagination?.more
                                    ),
                            },
                        };
                    },

                    transport: function(
                        params,
                        success,
                        failure
                    ) {
                        const request =
                            window.jQuery.ajax(
                                params
                            );

                        request.then(
                            success
                        );

                        request.fail(
                            function(xhr) {
                                console.error(
                                    'Members Select2 Error:',
                                    {
                                        status:
                                        xhr.status,

                                        response:
                                        xhr.responseText,

                                        url:
                                        params.url,
                                    }
                                );

                                failure(
                                    xhr
                                );
                            }
                        );

                        return request;
                    },
                },

                templateResult: function(
                    member
                ) {
                    if (
                        member.loading
                    ) {
                        return member.text;
                    }

                    const wrapper =
                        document.createElement(
                            'div'
                        );

                    wrapper.className =
                        'subscription-member-option';

                    const name =
                        document.createElement(
                            'div'
                        );

                    name.className =
                        'subscription-member-option-name';

                    name.textContent =
                        member.name ||
                        member.text ||
                        '-';

                    const meta =
                        document.createElement(
                            'div'
                        );

                    meta.className =
                        'subscription-member-option-meta';

                    const metaParts =
                        [];

                    if (
                        member.member_code
                    ) {
                        metaParts.push(
                            member.member_code
                        );
                    }

                    if (
                        member.mobile
                    ) {
                        metaParts.push(
                            member.mobile
                        );
                    }

                    meta.textContent =
                        metaParts.join(
                            ' • '
                        );

                    wrapper.appendChild(
                        name
                    );

                    if (
                        metaParts.length
                    ) {
                        wrapper.appendChild(
                            meta
                        );
                    }

                    return wrapper;
                },

                templateSelection: function(
                    member
                ) {
                    if (
                        !member.id
                    ) {
                        return (
                            member.text ||
                            trans(
                                'selectMember',
                                'Select member'
                            )
                        );
                    }

                    const wrapper = document.createElement('span');
                    wrapper.className = 'subscription-selected-member subscription-selected-member--inline';

                    const avatar = document.createElement('span');
                    avatar.className = 'subscription-selected-member-avatar';
                    const icon = document.createElement('i');
                    icon.className = 'ki-filled ki-user';
                    avatar.appendChild(icon);

                    const content = document.createElement('span');
                    content.className = 'subscription-selected-member-content';

                    const name = document.createElement('strong');
                    name.className = 'subscription-selected-member-name';
                    name.textContent = member.name || member.text || '-';
                    content.appendChild(name);

                    const parts = [member.member_code, member.mobile].filter(Boolean);
                    if (parts.length) {
                        const meta = document.createElement('span');
                        meta.className = 'subscription-selected-member-meta';
                        meta.textContent = parts.join(' • ');
                        content.appendChild(meta);
                    }

                    wrapper.appendChild(avatar);
                    wrapper.appendChild(content);
                    return wrapper;
                },
            });

            /*
            |--------------------------------------------------------------------------
            | Remove Previous Events
            |--------------------------------------------------------------------------
            */

            $member.off(
                '.subscriptionMember'
            );

            /*
            |--------------------------------------------------------------------------
            | Open
            |--------------------------------------------------------------------------
            */

            $member.on(
                'select2:open.subscriptionMember',
                function() {
                    const searchInput =
                        document.querySelector(
                            '.subscription-member-select2-dropdown .select2-search__field'
                        );

                    if (
                        !searchInput
                    ) {
                        return;
                    }

                    searchInput.placeholder =
                        trans(
                            'search',
                            'Search'
                        );

                    searchInput.setAttribute(
                        'autocomplete',
                        'off'
                    );
                }
            );

            /*
            |--------------------------------------------------------------------------
            | Select
            |--------------------------------------------------------------------------
            */

            $member.on(
                'select2:select.subscriptionMember',
                function() {
                    clearFieldError(
                        'member_id'
                    );

                    updateSubscriptionSummary();
                }
            );

            /*
            |--------------------------------------------------------------------------
            | Clear
            |--------------------------------------------------------------------------
            */

            $member.on(
                'select2:clear.subscriptionMember',
                function() {
                    clearFieldError(
                        'member_id'
                    );

                    updateSubscriptionSummary();
                }
            );
        }

        /*
        |--------------------------------------------------------------------------
        | Load Options
        |--------------------------------------------------------------------------
        */

        async function loadSubscriptionOptions() {
            await Promise.all([
                loadSubscriptionPlans(),
                loadSalesChannels(),
                loadPaymentMethods(),
                loadFinancialAccounts(),
            ]);
        }

        /*
        |--------------------------------------------------------------------------
        | Load Plans
        |--------------------------------------------------------------------------
        */

        async function loadSubscriptionPlans() {
            if (!subscriptionPlan) {
                return;
            }

            subscriptionPlan.disabled = true;
            subscriptionPlan.innerHTML = '';

            appendSelectOption(
                subscriptionPlan,
                '',
                trans(
                    'loadingPlans',
                    'Loading plans...'
                )
            );

            if (!subscriptionPlansUrl) {
                subscriptionPlan.innerHTML = '';

                appendSelectOption(
                    subscriptionPlan,
                    '',
                    trans(
                        'plansUnavailable',
                        'Plans unavailable'
                    )
                );

                return;
            }

            try {
                const result =
                    await getJson(
                        subscriptionPlansUrl
                    );

                availablePlans =
                    Array.isArray(result.data)
                        ? result.data
                        : [];

                subscriptionPlan.innerHTML = '';

                /*
                |--------------------------------------------------------------------------
                | Renewal
                |--------------------------------------------------------------------------
                */

                if (
                    isRenewal &&
                    renewalSubscription?.membership_plan_id
                ) {
                    const renewalPlan =
                        availablePlans.find(
                            function(plan) {
                                return (
                                    String(plan.id) ===
                                    String(
                                        renewalSubscription
                                            .membership_plan_id
                                    )
                                );
                            }
                        );

                    /*
                    |--------------------------------------------------------------------------
                    | Renewal Plan Unavailable
                    |--------------------------------------------------------------------------
                    */

                    if (!renewalPlan) {
                        appendSelectOption(
                            subscriptionPlan,
                            '',
                            trans(
                                'renewalPlanUnavailable',
                                'Membership plan is unavailable.'
                            )
                        );

                        subscriptionPlan.disabled = true;

                        showGlobalSubscriptionError(
                            trans(
                                'renewalPlanUnavailable',
                                'Membership plan is unavailable.'
                            )
                        );

                        return;
                    }

                    /*
                    |--------------------------------------------------------------------------
                    | Lock Renewal To Previous Plan
                    |--------------------------------------------------------------------------
                    */

                    appendSelectOption(
                        subscriptionPlan,
                        renewalPlan.id,
                        renewalPlan.name
                    );

                    subscriptionPlan.value =
                        String(renewalPlan.id);

                    /*
                    |--------------------------------------------------------------------------
                    | Keep Enabled
                    |--------------------------------------------------------------------------
                    |
                    | Do not disable this select.
                    | Disabled fields are not included in FormData.
                    |
                    */

                    subscriptionPlan.disabled = false;

                    updateDiscountSuffix();

                    updateSubscriptionSummary(true);

                    return;
                }

                /*
                |--------------------------------------------------------------------------
                | New Subscription
                |--------------------------------------------------------------------------
                */

                appendSelectOption(
                    subscriptionPlan,
                    '',
                    trans(
                        'selectPlan',
                        'Select plan'
                    )
                );

                availablePlans.forEach(
                    function(plan) {
                        appendSelectOption(
                            subscriptionPlan,
                            plan.id,
                            plan.name
                        );
                    }
                );

                subscriptionPlan.disabled =
                    availablePlans.length === 0;

                updateDiscountSuffix();

                updateSubscriptionSummary(true);

            } catch (error) {
                console.error(
                    'Subscription Plans Error:',
                    error
                );

                subscriptionPlan.innerHTML = '';

                appendSelectOption(
                    subscriptionPlan,
                    '',
                    trans(
                        'plansUnavailable',
                        'Plans unavailable'
                    )
                );

                subscriptionPlan.disabled = true;
            }
        }

        /*
        |--------------------------------------------------------------------------
        | Load Sales Channels
        |--------------------------------------------------------------------------
        */

        async function loadSalesChannels() {
            if (
                !subscriptionSalesChannel
            ) {
                return;
            }

            subscriptionSalesChannel.disabled =
                true;

            subscriptionSalesChannel.innerHTML =
                '';

            appendSelectOption(
                subscriptionSalesChannel,
                '',
                trans(
                    'loadingSalesChannels',
                    'Loading sales channels...'
                )
            );

            if (
                !subscriptionSalesChannelsUrl
            ) {
                subscriptionSalesChannel.innerHTML =
                    '';

                appendSelectOption(
                    subscriptionSalesChannel,
                    '',
                    trans(
                        'salesChannelsUnavailable',
                        'Sales channels unavailable'
                    )
                );

                return;
            }

            try {
                const result =
                    await getJson(
                        subscriptionSalesChannelsUrl
                    );

                const channels =
                    Array.isArray(
                        result.data
                    )
                        ? result.data
                        : [];

                subscriptionSalesChannel.innerHTML =
                    '';

                appendSelectOption(
                    subscriptionSalesChannel,
                    '',
                    trans(
                        'selectSalesChannel',
                        'Select sales channel'
                    )
                );

                channels.forEach(
                    function(channel) {
                        appendSelectOption(
                            subscriptionSalesChannel,
                            channel.id,
                            channel.name
                        );
                    }
                );

                subscriptionSalesChannel.disabled =
                    false;

            } catch (error) {
                console.error(
                    'Sales Channels Error:',
                    error
                );

                subscriptionSalesChannel.innerHTML =
                    '';

                appendSelectOption(
                    subscriptionSalesChannel,
                    '',
                    trans(
                        'salesChannelsUnavailable',
                        'Sales channels unavailable'
                    )
                );

                subscriptionSalesChannel.disabled =
                    true;
            }
        }

        /*
        |--------------------------------------------------------------------------
        | Load Payment Methods
        |--------------------------------------------------------------------------
        */

        async function loadPaymentMethods() {
            if (
                !subscriptionPaymentMethod
            ) {
                return;
            }

            subscriptionPaymentMethod.disabled =
                true;

            subscriptionPaymentMethod.innerHTML =
                '';

            appendSelectOption(
                subscriptionPaymentMethod,
                '',
                trans(
                    'loadingPaymentMethods',
                    'Loading payment methods...'
                )
            );

            if (
                !subscriptionPaymentMethodsUrl
            ) {
                subscriptionPaymentMethod.innerHTML =
                    '';

                appendSelectOption(
                    subscriptionPaymentMethod,
                    '',
                    trans(
                        'paymentMethodsUnavailable',
                        'Payment methods unavailable'
                    )
                );

                return;
            }

            try {
                const result =
                    await getJson(
                        subscriptionPaymentMethodsUrl
                    );

                availablePaymentMethods =
                    Array.isArray(
                        result.data
                    )
                        ? result.data
                        : [];

                subscriptionPaymentMethod.innerHTML =
                    '';

                appendSelectOption(
                    subscriptionPaymentMethod,
                    '',
                    trans(
                        'selectPaymentMethod',
                        'Select payment method'
                    )
                );

                availablePaymentMethods.forEach(
                    function(paymentMethod) {
                        appendSelectOption(
                            subscriptionPaymentMethod,
                            paymentMethod.id,
                            paymentMethod.name
                        );
                    }
                );

                subscriptionPaymentMethod.disabled =
                    availablePaymentMethods.length ===
                    0;

            } catch (error) {
                console.error(
                    'Payment Methods Error:',
                    error
                );

                subscriptionPaymentMethod.innerHTML =
                    '';

                appendSelectOption(
                    subscriptionPaymentMethod,
                    '',
                    trans(
                        'paymentMethodsUnavailable',
                        'Payment methods unavailable'
                    )
                );

                subscriptionPaymentMethod.disabled =
                    true;
            }
        }

        /*
        |--------------------------------------------------------------------------
        | Load Financial Accounts
        |--------------------------------------------------------------------------
        */

        async function loadFinancialAccounts() {
            if (
                !subscriptionFinancialAccount
            ) {
                return;
            }

            subscriptionFinancialAccount.disabled =
                true;

            subscriptionFinancialAccount.innerHTML =
                '';

            appendSelectOption(
                subscriptionFinancialAccount,
                '',
                trans(
                    'loadingFinancialAccounts',
                    'Loading financial accounts...'
                )
            );

            if (
                !subscriptionFinancialAccountsUrl
            ) {
                subscriptionFinancialAccount.innerHTML =
                    '';

                appendSelectOption(
                    subscriptionFinancialAccount,
                    '',
                    trans(
                        'financialAccountsUnavailable',
                        'Financial accounts unavailable'
                    )
                );

                return;
            }

            try {
                const result =
                    await getJson(
                        subscriptionFinancialAccountsUrl
                    );

                const accounts =
                    Array.isArray(
                        result.data
                    )
                        ? result.data
                        : [];

                subscriptionFinancialAccount.innerHTML =
                    '';

                appendSelectOption(
                    subscriptionFinancialAccount,
                    '',
                    trans(
                        'selectFinancialAccount',
                        'Select financial account'
                    )
                );

                accounts.forEach(
                    function(account) {
                        let label =
                            account.name ||
                            '';

                        if (
                            account.code
                        ) {
                            label +=
                                ' — ' +
                                account.code;
                        }

                        appendSelectOption(
                            subscriptionFinancialAccount,
                            account.id,
                            label
                        );
                    }
                );

                subscriptionFinancialAccount.disabled =
                    accounts.length ===
                    0;

            } catch (error) {
                console.error(
                    'Financial Accounts Error:',
                    error
                );

                subscriptionFinancialAccount.innerHTML =
                    '';

                appendSelectOption(
                    subscriptionFinancialAccount,
                    '',
                    trans(
                        'financialAccountsUnavailable',
                        'Financial accounts unavailable'
                    )
                );

                subscriptionFinancialAccount.disabled =
                    true;
            }
        }

        /*
        |--------------------------------------------------------------------------
        | Plan Change
        |--------------------------------------------------------------------------
        */

        subscriptionPlan?.addEventListener(
            'change',
            function() {
                clearFieldError(
                    'plan_id'
                );

                updateDiscountSuffix();

                updateSubscriptionSummary(
                    true
                );
            }
        );


        /*
        |--------------------------------------------------------------------------
        | Contract Template Change
        |--------------------------------------------------------------------------
        */

        subscriptionContractTemplate?.addEventListener(
            'change',
            function() {

                clearFieldError(
                    'contract_template_id'
                );

                updateSubscriptionContractReview();
            }
        );

        /*
        |--------------------------------------------------------------------------
        | Start Date
        |--------------------------------------------------------------------------
        */

        subscriptionStartDate?.addEventListener(
            'change',
            function() {
                clearFieldError(
                    'start_date'
                );

                updateSubscriptionSummary();
            }
        );

        /*
        |--------------------------------------------------------------------------
        | Sales Channel
        |--------------------------------------------------------------------------
        */

        subscriptionSalesChannel?.addEventListener(
            'change',
            function() {
                clearFieldError(
                    'sales_channel_id'
                );
            }
        );

        /*
        |--------------------------------------------------------------------------
        | Discount Type
        |--------------------------------------------------------------------------
        */

        subscriptionDiscountType?.addEventListener(
            'change',
            function() {
                clearFieldError(
                    'discount_type'
                );

                clearFieldError(
                    'discount_value'
                );

                updateDiscountSuffix();

                updateSubscriptionSummary(
                    true
                );
            }
        );

        /*
        |--------------------------------------------------------------------------
        | Discount Value
        |--------------------------------------------------------------------------
        */

        subscriptionDiscountValue?.addEventListener(
            'input',
            function() {
                let value =
                    Number(
                        this.value ||
                        0
                    );

                if (
                    value <
                    0
                ) {
                    value =
                        0;

                    this.value =
                        '0';
                }

                if (
                    subscriptionDiscountType?.value ===
                    'percentage' &&
                    value >
                    100
                ) {
                    value =
                        100;

                    this.value =
                        '100';
                }

                clearFieldError(
                    'discount_value'
                );

                updateSubscriptionSummary(
                    true
                );
            }
        );

        /*
        |--------------------------------------------------------------------------
        | Payment Method
        |--------------------------------------------------------------------------
        */

        subscriptionPaymentMethod?.addEventListener(
            'change',
            function() {
                clearFieldError(
                    'payment_method_id'
                );

                updatePaymentReference();

                updateSubscriptionSummary();
            }
        );

        /*
        |--------------------------------------------------------------------------
        | Financial Account
        |--------------------------------------------------------------------------
        */

        subscriptionFinancialAccount?.addEventListener(
            'change',
            function() {
                clearFieldError(
                    'financial_account_id'
                );

                updateSubscriptionSummary();
            }
        );

        /*
        |--------------------------------------------------------------------------
        | Payment Amount
        |--------------------------------------------------------------------------
        */

        subscriptionPaymentAmount?.addEventListener(
            'input',
            function() {
                paymentAmountEditedByUser = true;
                let amount =
                    Number(
                        this.value ||
                        0
                    );

                if (
                    amount <
                    0
                ) {
                    amount =
                        0;

                    this.value =
                        '0';
                }

                clearFieldError(
                    'payment_amount'
                );

                updatePaymentReference();

                updateSubscriptionSummary();
            }
        );

        /*
        |--------------------------------------------------------------------------
        | Payment Reference
        |--------------------------------------------------------------------------
        */

        subscriptionPaymentReference?.addEventListener(
            'input',
            function() {
                clearFieldError(
                    'payment_reference_number'
                );
            }
        );

        /*
        |--------------------------------------------------------------------------
        | Selected Plan
        |--------------------------------------------------------------------------
        */

        function getSelectedPlan() {
            if (
                !subscriptionPlan
            ) {
                return null;
            }

            const planId =
                String(
                    subscriptionPlan.value ||
                    ''
                );

            return (
                availablePlans.find(
                    function(plan) {
                        return (
                            String(
                                plan.id
                            ) ===
                            planId
                        );
                    }
                ) ||
                null
            );
        }

        /*
        |--------------------------------------------------------------------------
        | Selected Payment Method
        |--------------------------------------------------------------------------
        */

        function getSelectedPaymentMethod() {
            if (
                !subscriptionPaymentMethod
            ) {
                return null;
            }

            const paymentMethodId =
                String(
                    subscriptionPaymentMethod.value ||
                    ''
                );

            return (
                availablePaymentMethods.find(
                    function(paymentMethod) {
                        return (
                            String(
                                paymentMethod.id
                            ) ===
                            paymentMethodId
                        );
                    }
                ) ||
                null
            );
        }

        /*
        |--------------------------------------------------------------------------
        | Payment Method Reference
        |--------------------------------------------------------------------------
        */

        function paymentMethodRequiresReference(
            paymentMethod
        ) {
            if (
                !paymentMethod
            ) {
                return false;
            }

            return (
                paymentMethod.requires_reference ===
                true ||
                Number(
                    paymentMethod.requires_reference
                ) ===
                1
            );
        }

        /*
        |--------------------------------------------------------------------------
        | Calculate Prices
        |--------------------------------------------------------------------------
        */

        function calculateSubscriptionPrices() {
            const plan =
                getSelectedPlan();

            if (
                !plan
            ) {
                return {
                    basePrice:
                        0,

                    discountAmount:
                        0,

                    finalPrice:
                        0,

                    currency:
                        'EGP',
                };
            }

            const basePrice =
                roundMoney(
                    Math.max(
                        0,
                        Number(
                            plan.price
                        ) ||
                        0
                    )
                );

            let discountValue =
                Math.max(
                    0,
                    Number(
                        subscriptionDiscountValue?.value ||
                        0
                    ) ||
                    0
                );

            let discountAmount =
                0;

            if (
                subscriptionDiscountType?.value ===
                'percentage'
            ) {
                discountValue =
                    Math.min(
                        discountValue,
                        100
                    );

                discountAmount =
                    basePrice *
                    (
                        discountValue /
                        100
                    );

            } else {
                discountAmount =
                    Math.min(
                        discountValue,
                        basePrice
                    );
            }

            discountAmount =
                roundMoney(
                    discountAmount
                );

            const finalPrice =
                roundMoney(
                    Math.max(
                        0,
                        basePrice -
                        discountAmount
                    )
                );

            return {
                basePrice:
                basePrice,

                discountAmount:
                discountAmount,

                finalPrice:
                finalPrice,

                currency:
                    plan.currency ||
                    'EGP',
            };
        }

        /*
        |--------------------------------------------------------------------------
        | Discount Suffix
        |--------------------------------------------------------------------------
        */

        function updateDiscountSuffix() {
            if (
                !subscriptionDiscountSuffix
            ) {
                return;
            }

            if (
                subscriptionDiscountType?.value ===
                'percentage'
            ) {
                subscriptionDiscountSuffix.textContent =
                    '%';

                return;
            }

            const plan =
                getSelectedPlan();

            subscriptionDiscountSuffix.textContent =
                plan?.currency ||
                'EGP';
        }

        /*
        |--------------------------------------------------------------------------
        | Payment Reference
        |--------------------------------------------------------------------------
        */

        function updatePaymentReference() {
            if (
                !subscriptionPaymentReferenceGroup ||
                !subscriptionPaymentReference
            ) {
                return;
            }

            const paymentMethod =
                getSelectedPaymentMethod();

            const paymentAmount =
                Number(
                    subscriptionPaymentAmount?.value ||
                    0
                );

            const requiresReference =
                paymentAmount >
                0 &&
                paymentMethodRequiresReference(
                    paymentMethod
                );

            subscriptionPaymentReferenceGroup.hidden =
                !requiresReference;

            subscriptionPaymentReference.required =
                requiresReference;

            if (
                !requiresReference
            ) {
                subscriptionPaymentReference.value =
                    '';

                clearFieldError(
                    'payment_reference_number'
                );
            }
        }


        /*
        |--------------------------------------------------------------------------
        | Update Contract Review
        |--------------------------------------------------------------------------
        */

        /**
         * Update the selected subscription contract review.
         *
         * @return {void}
         */
        function updateSubscriptionContractReview() {

            if (
                !subscriptionContractTemplate ||
                !subscriptionContractReview ||
                !subscriptionContractEmpty
            ) {
                return;
            }

            const selectedOption =
                subscriptionContractTemplate.options[
                    subscriptionContractTemplate.selectedIndex
                    ];

            /*
            |--------------------------------------------------------------------------
            | No Contract Selected
            |--------------------------------------------------------------------------
            */

            if (
                !selectedOption ||
                !selectedOption.value
            ) {

                subscriptionContractReview.hidden =
                    true;

                subscriptionContractEmpty.hidden =
                    false;

                if (subscriptionContractName) {
                    subscriptionContractName.textContent =
                        '-';
                }

                if (subscriptionContractVersion) {
                    subscriptionContractVersion.textContent =
                        '-';
                }

                if (subscriptionContractMemberSignature) {
                    subscriptionContractMemberSignature.textContent =
                        '-';
                }

                if (subscriptionContractStaffSignature) {
                    subscriptionContractStaffSignature.textContent =
                        '-';
                }

                if (subscriptionContractPreviewButton) {
                    subscriptionContractPreviewButton.disabled =
                        true;
                }

                return;
            }

            /*
            |--------------------------------------------------------------------------
            | Contract Selected
            |--------------------------------------------------------------------------
            */

            subscriptionContractEmpty.hidden =
                true;

            subscriptionContractReview.hidden =
                false;

            if (subscriptionContractName) {

                subscriptionContractName.textContent =
                    selectedOption.dataset.contractName ||
                    selectedOption.textContent.trim();
            }

            if (subscriptionContractVersion) {

                subscriptionContractVersion.textContent =
                    `v${selectedOption.dataset.contractVersion || '1'}`;
            }

            if (subscriptionContractMemberSignature) {

                subscriptionContractMemberSignature.textContent =
                    selectedOption.dataset.memberSignatureText ||
                    (
                        selectedOption.dataset.memberSignature === '1'
                            ? 'Yes'
                            : 'No'
                    );
            }

            if (subscriptionContractStaffSignature) {

                subscriptionContractStaffSignature.textContent =
                    selectedOption.dataset.staffSignatureText ||
                    (
                        selectedOption.dataset.staffSignature === '1'
                            ? 'Yes'
                            : 'No'
                    );
            }

            if (subscriptionContractPreviewButton) {
                subscriptionContractPreviewButton.disabled =
                    false;
            }
        }


        /*
        |--------------------------------------------------------------------------
        | Update Subscription Summary
        |--------------------------------------------------------------------------
        */

        function updateSubscriptionSummary(
            syncPaymentAmount = false
        ) {
            const plan =
                getSelectedPlan();

            const prices =
                calculateSubscriptionPrices();

            currentFinalPrice =
                prices.finalPrice;

            updateSubscriptionContractReview();

            /*
            |--------------------------------------------------------------------------
            | Plan Preview
            |--------------------------------------------------------------------------
            */

            updateSubscriptionPlanPreview(
                plan,
                prices
            );

            /*
            |--------------------------------------------------------------------------
            | Currency
            |--------------------------------------------------------------------------
            */

            if (
                subscriptionPaymentCurrency
            ) {
                subscriptionPaymentCurrency.textContent =
                    prices.currency;
            }

            /*
            |--------------------------------------------------------------------------
            | Sync Payment Amount
            |--------------------------------------------------------------------------
            */

            if (syncPaymentAmount && subscriptionPaymentAmount && !paymentAmountEditedByUser) {
                subscriptionPaymentAmount.value = prices.finalPrice.toFixed(2);
            }

            /*
            |--------------------------------------------------------------------------
            | Member
            |--------------------------------------------------------------------------
            */

            setText(
                summaryMember,
                getSelectedMemberText()
            );

            /*
            |--------------------------------------------------------------------------
            | Payment Method
            |--------------------------------------------------------------------------
            */

            setText(
                summaryPaymentMethod,
                getSelectedOptionText(
                    subscriptionPaymentMethod
                )
            );

            /*
            |--------------------------------------------------------------------------
            | Financial Account
            |--------------------------------------------------------------------------
            */

            setText(
                summaryFinancialAccount,
                getSelectedOptionText(
                    subscriptionFinancialAccount
                )
            );

            /*
            |--------------------------------------------------------------------------
            | No Plan
            |--------------------------------------------------------------------------
            */

            if (
                !plan
            ) {
                setText(
                    summaryPlan,
                    '-'
                );

                setText(
                    summaryDuration,
                    '-'
                );

                setText(
                    summaryStartDate,
                    subscriptionStartDate?.value ||
                    '-'
                );

                setText(
                    summaryEndDate,
                    '-'
                );

                setText(
                    summaryBasePrice,
                    '-'
                );

                setText(
                    summaryDiscount,
                    '-'
                );

                setText(
                    summaryFinalPrice,
                    '-'
                );

                setText(
                    summaryPaymentAmount,
                    '-'
                );

                setText(
                    summaryRemainingAmount,
                    '-'
                );

                setText(
                    financialBasePrice,
                    '--'
                );

                setText(
                    financialDiscount,
                    '--'
                );

                setText(
                    financialFinalPrice,
                    '--'
                );

                setText(
                    subscriptionPaymentRemainingAmount,
                    '--'
                );

                updateRemainingAmountState(
                    0,
                    false
                );

                renderDebtCard(0, prices.currency, false);

                if (subscriptionReviewDebtRow) {
                    subscriptionReviewDebtRow.hidden = true;
                }

                updatePaymentReference();

                return;
            }

            /*
            |--------------------------------------------------------------------------
            | Dates
            |--------------------------------------------------------------------------
            */

            const startDate =
                subscriptionStartDate?.value ||
                '';

            const endDate =
                calculateSubscriptionEndDate(
                    startDate,
                    plan.duration_value,
                    plan.duration_unit
                );

            /*
            |--------------------------------------------------------------------------
            | Payment Amount
            |--------------------------------------------------------------------------
            */

            const paymentAmount =
                roundMoney(
                    Math.max(
                        0,
                        Number(
                            subscriptionPaymentAmount?.value ||
                            0
                        ) ||
                        0
                    )
                );

            /*
            |--------------------------------------------------------------------------
            | Remaining Amount
            |--------------------------------------------------------------------------
            */

            const remainingAmount =
                roundMoney(
                    Math.max(
                        0,
                        prices.finalPrice -
                        paymentAmount
                    )
                );

            /*
            |--------------------------------------------------------------------------
            | Formatted Values
            |--------------------------------------------------------------------------
            */

            const formattedBasePrice =
                formatMoney(
                    prices.basePrice,
                    prices.currency
                );

            const formattedDiscount =
                prices.discountAmount >
                0
                    ? '- ' +
                    formatMoney(
                        prices.discountAmount,
                        prices.currency
                    )
                    : formatMoney(
                        0,
                        prices.currency
                    );

            const formattedFinalPrice =
                formatMoney(
                    prices.finalPrice,
                    prices.currency
                );

            const formattedPaymentAmount =
                formatMoney(
                    paymentAmount,
                    prices.currency
                );

            const formattedRemainingAmount =
                formatMoney(
                    remainingAmount,
                    prices.currency
                );

            /*
            |--------------------------------------------------------------------------
            | Subscription Review
            |--------------------------------------------------------------------------
            */

            setText(
                summaryPlan,
                plan.name ||
                '-'
            );

            setText(
                summaryDuration,
                formatDuration(
                    plan.duration_value,
                    plan.duration_unit
                )
            );

            setText(
                summaryStartDate,
                startDate ||
                '-'
            );

            setText(
                summaryEndDate,
                endDate ||
                '-'
            );

            /*
            |--------------------------------------------------------------------------
            | Financial Summary
            |--------------------------------------------------------------------------
            */

            setText(
                summaryBasePrice,
                formattedBasePrice
            );

            setText(
                summaryDiscount,
                formattedDiscount
            );

            setText(
                summaryFinalPrice,
                formattedFinalPrice
            );

            setText(
                financialBasePrice,
                formattedBasePrice
            );

            setText(
                financialDiscount,
                formattedDiscount
            );

            setText(
                financialFinalPrice,
                formattedFinalPrice
            );

            /*
            |--------------------------------------------------------------------------
            | Payment Summary
            |--------------------------------------------------------------------------
            */

            setText(
                summaryPaymentAmount,
                formattedPaymentAmount
            );

            setText(
                summaryRemainingAmount,
                formattedRemainingAmount
            );

            setText(
                subscriptionPaymentRemainingAmount,
                formattedRemainingAmount
            );

            updateRemainingAmountState(
                remainingAmount,
                true
            );

            renderDebtCard(remainingAmount, prices.currency, true);

            if (subscriptionReviewDebtRow) {
                subscriptionReviewDebtRow.hidden = remainingAmount <= 0.005;
            }

            updatePaymentReference();
        }

        /*
        |--------------------------------------------------------------------------
        | Plan Preview
        |--------------------------------------------------------------------------
        */

        function updateSubscriptionPlanPreview(
            plan,
            prices
        ) {
            if (
                !plan
            ) {
                setText(
                    planPreviewDuration,
                    '--'
                );

                setText(
                    planPreviewBasePrice,
                    '--'
                );

                setText(
                    planPreviewDiscount,
                    '--'
                );

                setText(
                    planPreviewFinalPrice,
                    '--'
                );

                return;
            }

            setText(
                planPreviewDuration,
                formatDuration(
                    plan.duration_value,
                    plan.duration_unit
                )
            );

            setText(
                planPreviewBasePrice,
                formatMoney(
                    prices.basePrice,
                    prices.currency
                )
            );

            setText(
                planPreviewDiscount,
                prices.discountAmount >
                0
                    ? '- ' +
                    formatMoney(
                        prices.discountAmount,
                        prices.currency
                    )
                    : formatMoney(
                        0,
                        prices.currency
                    )
            );

            setText(
                planPreviewFinalPrice,
                formatMoney(
                    prices.finalPrice,
                    prices.currency
                )
            );
        }

        /*
        |--------------------------------------------------------------------------
        | Remaining Amount State
        |--------------------------------------------------------------------------
        */

        function updateRemainingAmountState(
            remainingAmount,
            hasPlan
        ) {
            const elements = [
                subscriptionPaymentRemainingAmount,
                summaryRemainingAmount,
            ];

            elements.forEach(
                function(element) {
                    if (
                        !element
                    ) {
                        return;
                    }

                    element.classList.remove(
                        'is-success',
                        'is-warning'
                    );

                    if (
                        !hasPlan
                    ) {
                        return;
                    }

                    element.classList.add(
                        remainingAmount >
                        0
                            ? 'is-warning'
                            : 'is-success'
                    );
                }
            );
        }

        /*
        |--------------------------------------------------------------------------
        | Selected Member Text
        |--------------------------------------------------------------------------
        */

        function getSelectedMemberText() {
            if (
                !subscriptionMember
            ) {
                return (
                    subscriptionConfig.memberName ||
                    '-'
                );
            }

            if (
                typeof window.jQuery !==
                'undefined' &&
                typeof window.jQuery.fn.select2 !==
                'undefined'
            ) {
                const selected =
                    window.jQuery(
                        subscriptionMember
                    ).select2(
                        'data'
                    );

                if (
                    selected &&
                    selected.length
                ) {
                    return (
                        selected[0].name ||
                        selected[0].text ||
                        '-'
                    );
                }
            }

            return getSelectedOptionText(
                subscriptionMember
            );
        }

        /*
        |--------------------------------------------------------------------------
        | Wizard Validation Fields
        |--------------------------------------------------------------------------
        */

        function getSubscriptionStepFields(
            step
        ) {
            const fields = {
                1: [
                    'member_id',
                    'plan_id',
                    'start_date',
                    'sales_channel_id',
                    'discount_type',
                    'discount_value',
                    'payment_method_id',
                    'financial_account_id',
                    'payment_amount',
                    'payment_reference_number',
                    'notes',
                ],
            };

            return (
                fields[step] ||
                []
            );
        }

        /*
        |--------------------------------------------------------------------------
        | Clear Step Errors
        |--------------------------------------------------------------------------
        */

        function clearSubscriptionStepErrors(
            step
        ) {
            getSubscriptionStepFields(
                step
            ).forEach(
                function(field) {
                    clearFieldError(
                        field
                    );
                }
            );
        }

        /*
        |--------------------------------------------------------------------------
        | Validate Wizard Step
        |--------------------------------------------------------------------------
        */

        function validateSubscriptionStep(
            step,
            focusOnError = true
        ) {
            clearSubscriptionStepErrors(
                step
            );

            let hasError =
                false;

            /*
            |--------------------------------------------------------------------------
            | Step 1 - Member + Plan
            |--------------------------------------------------------------------------
            */

            if (
                step ===
                1
            ) {
                const memberInput =
                    subscriptionForm.querySelector(
                        '[name="member_id"]'
                    );

                if (
                    !memberInput ||
                    !memberInput.value
                ) {
                    showFieldError(
                        'member_id',
                        trans(
                            'requiredMember',
                            'The member field is required.'
                        )
                    );

                    hasError =
                        true;
                }

                if (
                    !subscriptionPlan?.value
                ) {
                    showFieldError(
                        'plan_id',
                        trans(
                            'requiredPlan',
                            'The plan field is required.'
                        )
                    );

                    hasError =
                        true;
                }
            }

            /*
            |--------------------------------------------------------------------------
            | Step 1 - Subscription + Pricing + Payment
            |--------------------------------------------------------------------------
            */

            if (
                step ===
                1
            ) {
                if (
                    !subscriptionStartDate?.value
                ) {
                    showFieldError(
                        'start_date',
                        trans(
                            'requiredStartDate',
                            'The start date field is required.'
                        )
                    );

                    hasError =
                        true;
                }

                /*
                |--------------------------------------------------------------------------
                | Discount
                |--------------------------------------------------------------------------
                */

                const discountValue =
                    Number(
                        subscriptionDiscountValue?.value ||
                        0
                    );

                if (
                    discountValue <
                    0
                ) {
                    showFieldError(
                        'discount_value',
                        trans(
                            'minDiscount',
                            'Discount must be at least 0.'
                        )
                    );

                    hasError =
                        true;
                }

                if (
                    subscriptionDiscountType?.value ===
                    'percentage' &&
                    discountValue >
                    100
                ) {
                    showFieldError(
                        'discount_value',
                        trans(
                            'discountPercentageCannotExceed100',
                            'Discount percentage cannot exceed 100.'
                        )
                    );

                    hasError =
                        true;
                }

                /*
                |--------------------------------------------------------------------------
                | Payment
                |--------------------------------------------------------------------------
                */

                const paymentAmount =
                    Number(
                        subscriptionPaymentAmount?.value ||
                        0
                    );

                if (
                    paymentAmount <
                    0
                ) {
                    showFieldError(
                        'payment_amount',
                        trans(
                            'minPaymentAmount',
                            'Payment amount must be at least 0.'
                        )
                    );

                    hasError =
                        true;
                }

                if (
                    paymentAmount >
                    currentFinalPrice
                ) {
                    showFieldError(
                        'payment_amount',
                        trans(
                            'paymentAmountCannotExceedFinalPrice',
                            'Payment amount cannot exceed final price.'
                        )
                    );

                    hasError =
                        true;
                }

                if (
                    paymentAmount >
                    0
                ) {
                    if (
                        !subscriptionPaymentMethod?.value
                    ) {
                        showFieldError(
                            'payment_method_id',
                            trans(
                                'requiredPaymentMethod',
                                'The payment method field is required.'
                            )
                        );

                        hasError =
                            true;
                    }

                    if (
                        !subscriptionFinancialAccount?.value
                    ) {
                        showFieldError(
                            'financial_account_id',
                            trans(
                                'requiredFinancialAccount',
                                'The financial account field is required.'
                            )
                        );

                        hasError =
                            true;
                    }

                    const paymentMethod =
                        getSelectedPaymentMethod();

                    if (
                        paymentMethodRequiresReference(
                            paymentMethod
                        ) &&
                        !subscriptionPaymentReference
                            ?.value
                            ?.trim()
                    ) {
                        showFieldError(
                            'payment_reference_number',
                            trans(
                                'requiredReferenceNumber',
                                'The reference number field is required.'
                            )
                        );

                        hasError =
                            true;
                    }
                }
            }

            /*
            |--------------------------------------------------------------------------
            | Focus
            |--------------------------------------------------------------------------
            */

            if (
                hasError &&
                focusOnError
            ) {
                focusFirstSubscriptionError(
                    step
                );
            }

            return !hasError;
        }

        /*
        |--------------------------------------------------------------------------
        | Next Step
        |--------------------------------------------------------------------------
        */

        subscriptionNextButtons.forEach(
            function(button) {
                button.addEventListener(
                    'click',
                    function() {
                        const targetStep =
                            Number(
                                this.dataset.subscriptionNext ||
                                1
                            );

                        const currentStep =
                            Math.max(
                                1,
                                targetStep -
                                1
                            );

                        updateSubscriptionSummary();

                        if (
                            !validateSubscriptionStep(
                                currentStep
                            )
                        ) {
                            return;
                        }

                        showSubscriptionStep(
                            targetStep
                        );
                    }
                );
            }
        );

        /*
        |--------------------------------------------------------------------------
        | Previous Step
        |--------------------------------------------------------------------------
        */

        subscriptionBackButtons.forEach(
            function(button) {
                button.addEventListener(
                    'click',
                    function() {
                        const targetStep =
                            Number(
                                this.dataset.subscriptionBack ||
                                1
                            );

                        showSubscriptionStep(
                            targetStep
                        );
                    }
                );
            }
        );

        /*
        |--------------------------------------------------------------------------
        | Show Wizard Step
        |--------------------------------------------------------------------------
        */

        function showSubscriptionStep(
            step,
            scrollToTop = true
        ) {
            const targetStep =
                Math.min(
                    maxSubscriptionStep,
                    Math.max(
                        1,
                        Number(
                            step
                        ) ||
                        1
                    )
                );

            currentSubscriptionStep =
                targetStep;

            /*
            |--------------------------------------------------------------------------
            | Panels
            |--------------------------------------------------------------------------
            */

            subscriptionStepPanels.forEach(
                function(panel) {
                    panel.hidden =
                        Number(
                            panel.dataset.subscriptionStep
                        ) !==
                        targetStep;
                }
            );

            /*
            |--------------------------------------------------------------------------
            | Indicators
            |--------------------------------------------------------------------------
            */

            subscriptionStepIndicators.forEach(
                function(indicator) {
                    const indicatorStep =
                        Number(
                            indicator.dataset.stepIndicator
                        );

                    indicator.classList.toggle(
                        'is-active',
                        indicatorStep ===
                        targetStep
                    );

                    indicator.classList.toggle(
                        'is-complete',
                        indicatorStep <
                        targetStep
                    );
                }
            );

            /*
            |--------------------------------------------------------------------------
            | Review
            |--------------------------------------------------------------------------
            */

            if (
                targetStep ===
                2
            ) {
                updateSubscriptionSummary();
            }

            /*
            |--------------------------------------------------------------------------
            | Scroll
            |--------------------------------------------------------------------------
            */

            if (
                !scrollToTop
            ) {
                return;
            }

            const stepper =
                document.querySelector(
                    '.subscription-stepper-card'
                );

            if (
                stepper
            ) {
                stepper.scrollIntoView({
                    behavior:
                        'smooth',

                    block:
                        'start',
                });

                return;
            }

            window.scrollTo({
                top:
                    0,

                behavior:
                    'smooth',
            });
        }

        /*
        |--------------------------------------------------------------------------
        | Submit
        |--------------------------------------------------------------------------
        */

        subscriptionForm.addEventListener(
            'submit',
            async function(event) {
                event.preventDefault();

                if (
                    subscriptionSubmitting
                ) {
                    return;
                }

                clearGlobalSubscriptionError();

                updateSubscriptionSummary();

                let invalidStep =
                    null;

                /*
                |--------------------------------------------------------------------------
                | Only Step 1 Contains Inputs
                |--------------------------------------------------------------------------
                */

                for (
                    let step =
                        1;
                    step <=
                    1;
                    step++
                ) {
                    if (
                        !validateSubscriptionStep(
                            step,
                            false
                        )
                    ) {
                        invalidStep =
                            step;

                        break;
                    }
                }

                if (
                    invalidStep
                ) {
                    showSubscriptionStep(
                        invalidStep
                    );

                    setTimeout(
                        function() {
                            focusFirstSubscriptionError(
                                invalidStep
                            );
                        },
                        180
                    );

                    return;
                }

                /*
                |--------------------------------------------------------------------------
                | Loading
                |--------------------------------------------------------------------------
                */

                setSubscriptionSubmitState(
                    true
                );

                try {
                    const response =
                        await fetch(
                            subscriptionForm.action,
                            {
                                method:
                                    'POST',

                                headers: {
                                    Accept:
                                        'application/json',

                                    'X-Requested-With':
                                        'XMLHttpRequest',
                                },

                                body:
                                    new FormData(
                                        subscriptionForm
                                    ),
                            }
                        );

                    const result =
                        await parseJsonResponse(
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
                        const validationErrors =
                            result.errors ||
                            {};

                        const financialPeriodMessages =
                            validationErrors
                                .financial_period_id;

                        if (
                            Array.isArray(
                                financialPeriodMessages
                            ) &&
                            financialPeriodMessages.length
                        ) {
                            blockSubscriptionForFinancialPeriod(
                                financialPeriodMessages[0] ||
                                result.message ||
                                trans(
                                    'financialPeriodRequired',
                                    'An open financial period is required.'
                                )
                            );

                            return;
                        }

                        handleValidationErrors(
                            validationErrors,
                            result.message ||
                            null
                        );

                        return;
                    }

                    /*
                    |--------------------------------------------------------------------------
                    | Error
                    |--------------------------------------------------------------------------
                    */

                    if (
                        !response.ok
                    ) {
                        throw new Error(
                            result?.message ||
                            trans(
                                'fieldProcess',
                                'Unable to process request.'
                            )
                        );
                    }

                    /*
                    |--------------------------------------------------------------------------
                    | Success
                    |--------------------------------------------------------------------------
                    */

                    showSubscriptionToast(
                        'success',
                        trans(
                            'responseSuccess',
                            'Success'
                        ),
                        result.message ||
                        subscriptionSuccessMessage
                    );

                    /*
                    |--------------------------------------------------------------------------
                    | Redirect
                    |--------------------------------------------------------------------------
                    */

                    const redirectUrl =
                        result?.data?.redirect_url ||
                        (
                            isRenewal
                                ? expiredSubscriptionsUrl
                                : subscriptionIndexUrl
                        );

                    if (
                        redirectUrl
                    ) {
                        setTimeout(
                            function() {
                                window.location.href =
                                    redirectUrl;
                            },
                            500
                        );
                    }

                } catch (error) {
                    console.error(
                        'Create Subscription Error:',
                        error
                    );

                    showSubscriptionToast(
                        'error',
                        trans(
                            'responseError',
                            'Error'
                        ),
                        error.message
                    );

                } finally {
                    setSubscriptionSubmitState(
                        false
                    );
                }
            }
        );

        /*
        |--------------------------------------------------------------------------
        | Submit State
        |--------------------------------------------------------------------------
        */

        function setSubscriptionSubmitState(
            loading
        ) {
            subscriptionSubmitting =
                loading;

            if (
                subscriptionSubmit
            ) {
                subscriptionSubmit.disabled =
                    loading;
            }

            if (
                subscriptionSubmitText
            ) {
                subscriptionSubmitText.textContent =
                    loading
                        ? trans(
                            'processing',
                            'Processing...'
                        )
                        : subscriptionSubmitDefaultText;
            }
        }

        /*
        |--------------------------------------------------------------------------
        | Server Validation Mapping
        |--------------------------------------------------------------------------
        */

        function getSubscriptionFieldStep(
            field
        ) {
            const fieldName =
                String(
                    field ||
                    ''
                ).split(
                    '.'
                )[0];

            const fieldSteps = {
                member_id:
                    1,

                plan_id:
                    1,

                start_date:
                    1,

                sales_channel_id:
                    1,

                discount_type:
                    1,

                discount_value:
                    1,

                payment_method_id:
                    1,

                financial_account_id:
                    1,

                payment_amount:
                    1,

                payment_reference_number:
                    1,

                notes:
                    1,
            };

            return (
                fieldSteps[fieldName] ||
                1
            );
        }

        /*
        |--------------------------------------------------------------------------
        | Handle Validation Errors
        |--------------------------------------------------------------------------
        */

        function handleValidationErrors(
            errors,
            fallbackMessage = null
        ) {
            clearAllFieldErrors();

            clearGlobalSubscriptionError();

            let firstErrorStep =
                null;

            const globalMessages =
                [];

            Object.entries(
                errors
            ).forEach(
                function([
                             field,
                             messages
                         ]) {
                    const fieldStep =
                        getSubscriptionFieldStep(
                            field
                        );

                    if (
                        firstErrorStep ===
                        null ||
                        fieldStep <
                        firstErrorStep
                    ) {
                        firstErrorStep =
                            fieldStep;
                    }

                    const message =
                        Array.isArray(
                            messages
                        )
                            ? messages[0]
                            : messages;

                    const displayed =
                        showFieldError(
                            field,
                            message
                        );

                    if (
                        !displayed &&
                        message
                    ) {
                        globalMessages.push(
                            message
                        );
                    }
                }
            );

            if (
                globalMessages.length ||
                fallbackMessage
            ) {
                showGlobalSubscriptionError(
                    globalMessages[0] ||
                    fallbackMessage
                );
            }

            const targetStep =
                firstErrorStep ||
                1;

            showSubscriptionStep(
                targetStep,
                false
            );

            setTimeout(
                function() {
                    focusFirstSubscriptionError(
                        targetStep
                    );
                },
                120
            );
        }

        /*
        |--------------------------------------------------------------------------
        | Field Error
        |--------------------------------------------------------------------------
        */

        function showFieldError(
            field,
            message
        ) {
            const error =
                subscriptionForm.querySelector(
                    `[data-error="${field}"]`
                );

            const input =
                subscriptionForm.querySelector(
                    `[name="${field}"]`
                );

            if (
                error
            ) {
                error.textContent =
                    message ||
                    '';
            }

            if (
                input
            ) {
                input.classList.add(
                    'is-invalid'
                );
            }

            return Boolean(
                error ||
                input
            );
        }

        /*
        |--------------------------------------------------------------------------
        | Clear Field Error
        |--------------------------------------------------------------------------
        */

        function clearFieldError(
            field
        ) {
            subscriptionForm
                .querySelectorAll(
                    `[data-error="${field}"]`
                )
                .forEach(
                    function(error) {
                        error.textContent =
                            '';
                    }
                );

            subscriptionForm
                .querySelectorAll(
                    `[name="${field}"]`
                )
                .forEach(
                    function(input) {
                        input.classList.remove(
                            'is-invalid'
                        );
                    }
                );
        }

        /*
        |--------------------------------------------------------------------------
        | Clear All Errors
        |--------------------------------------------------------------------------
        */

        function clearAllFieldErrors() {
            subscriptionForm
                .querySelectorAll(
                    '[data-error]'
                )
                .forEach(
                    function(error) {
                        error.textContent =
                            '';
                    }
                );

            subscriptionForm
                .querySelectorAll(
                    '.is-invalid'
                )
                .forEach(
                    function(input) {
                        input.classList.remove(
                            'is-invalid'
                        );
                    }
                );
        }

        /*
        |--------------------------------------------------------------------------
        | Clear Error On Change
        |--------------------------------------------------------------------------
        */

        subscriptionForm
            .querySelectorAll(
                'input, select, textarea'
            )
            .forEach(
                function(input) {
                    input.addEventListener(
                        'change',
                        function() {
                            if (
                                this.name
                            ) {
                                clearFieldError(
                                    this.name
                                );
                            }
                        }
                    );
                }
            );

        /*
        |--------------------------------------------------------------------------
        | Focus First Error
        |--------------------------------------------------------------------------
        */

        function focusFirstSubscriptionError(
            step = null
        ) {
            const container =
                step
                    ? subscriptionForm.querySelector(
                        `[data-subscription-step="${step}"]`
                    )
                    : subscriptionForm;

            const firstInvalid =
                container?.querySelector(
                    '.is-invalid'
                );

            if (
                !firstInvalid
            ) {
                return;
            }

            firstInvalid.scrollIntoView({
                behavior:
                    'smooth',

                block:
                    'center',
            });

            if (
                firstInvalid.id ===
                'member_subscription_member' &&
                typeof window.jQuery !==
                'undefined' &&
                typeof window.jQuery.fn.select2 !==
                'undefined'
            ) {
                window.jQuery(
                    firstInvalid
                ).select2(
                    'open'
                );

                return;
            }

            firstInvalid.focus?.();
        }

        /*
        |--------------------------------------------------------------------------
        | Global Error
        |--------------------------------------------------------------------------
        */

        function showGlobalSubscriptionError(
            message
        ) {
            if (
                !subscriptionGlobalError ||
                !subscriptionGlobalErrorMessage
            ) {
                return;
            }

            subscriptionGlobalErrorMessage.textContent =
                message ||
                trans(
                    'fieldProcess',
                    'Unable to process request.'
                );

            subscriptionGlobalError.hidden =
                false;

            subscriptionGlobalError.scrollIntoView({
                behavior:
                    'smooth',

                block:
                    'center',
            });
        }

        /*
        |--------------------------------------------------------------------------
        | Clear Global Error
        |--------------------------------------------------------------------------
        */

        function clearGlobalSubscriptionError() {
            if (
                !subscriptionGlobalError ||
                !subscriptionGlobalErrorMessage
            ) {
                return;
            }

            if (
                !hasOpenFinancialPeriod
            ) {
                return;
            }

            subscriptionGlobalError.hidden =
                true;

            subscriptionGlobalErrorMessage.textContent =
                '';
        }

        /*
        |--------------------------------------------------------------------------
        | Financial Period Guard
        |--------------------------------------------------------------------------
        */

        function blockSubscriptionForFinancialPeriod(
            message
        ) {
            if (
                subscriptionFieldset
            ) {
                subscriptionFieldset.disabled =
                    true;
            }

            if (
                subscriptionSubmit
            ) {
                subscriptionSubmit.disabled =
                    true;
            }

            showGlobalSubscriptionError(
                message ||
                trans(
                    'financialPeriodRequired',
                    'An open financial period is required.'
                )
            );
        }

        /*
        |--------------------------------------------------------------------------
        | Get JSON
        |--------------------------------------------------------------------------
        */

        async function getJson(
            url
        ) {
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
                    }
                );

            return parseJsonResponse(
                response,
                true
            );
        }

        /*
        |--------------------------------------------------------------------------
        | Parse JSON Response
        |--------------------------------------------------------------------------
        */

        async function parseJsonResponse(
            response,
            throwOnError = false
        ) {
            let result =
                null;

            try {
                result =
                    await response.json();

            } catch (error) {
                throw new Error(
                    trans(
                        'invalidServerResponse',
                        'Invalid server response.'
                    )
                );
            }

            if (
                throwOnError &&
                !response.ok
            ) {
                throw new Error(
                    result?.message ||
                    trans(
                        'fieldProcess',
                        'Unable to process request.'
                    )
                );
            }

            return result;
        }

        /*
        |--------------------------------------------------------------------------
        | Append Select Option
        |--------------------------------------------------------------------------
        */

        function appendSelectOption(
            select,
            value,
            text
        ) {
            if (
                !select
            ) {
                return;
            }

            const option =
                document.createElement(
                    'option'
                );

            option.value =
                value ??
                '';

            option.textContent =
                text ??
                '';

            select.appendChild(
                option
            );
        }

        /*
        |--------------------------------------------------------------------------
        | Selected Option Text
        |--------------------------------------------------------------------------
        */

        function getSelectedOptionText(
            select
        ) {
            if (
                !select ||
                !select.value
            ) {
                return '-';
            }

            return (
                select.options[
                    select.selectedIndex
                    ]?.textContent?.trim() ||
                '-'
            );
        }

        /*
        |--------------------------------------------------------------------------
        | Set Text
        |--------------------------------------------------------------------------
        */

        function setText(
            element,
            value
        ) {
            if (
                element
            ) {
                element.textContent =
                    value;
            }
        }

        /*
        |--------------------------------------------------------------------------
        | Normalize Duration Unit
        |--------------------------------------------------------------------------
        */

        function normalizeDurationUnit(
            durationUnit
        ) {
            const unit =
                String(
                    durationUnit ??
                    ''
                )
                    .trim()
                    .toLowerCase();

            const units = {
                1:
                    'day',

                2:
                    'week',

                3:
                    'month',

                4:
                    'year',

                day:
                    'day',

                days:
                    'day',

                week:
                    'week',

                weeks:
                    'week',

                month:
                    'month',

                months:
                    'month',

                year:
                    'year',

                years:
                    'year',
            };

            return (
                units[unit] ||
                null
            );
        }

        /*
        |--------------------------------------------------------------------------
        | Calculate End Date
        |--------------------------------------------------------------------------
        */

        function calculateSubscriptionEndDate(
            startDate,
            durationValue,
            durationUnit
        ) {
            if (
                !startDate
            ) {
                return '-';
            }

            const duration =
                Number(
                    durationValue
                );

            if (
                !duration ||
                duration <=
                0
            ) {
                return '-';
            }

            const parts =
                startDate.split(
                    '-'
                );

            if (
                parts.length !==
                3
            ) {
                return '-';
            }

            const date =
                new Date(
                    Number(
                        parts[0]
                    ),
                    Number(
                        parts[1]
                    ) -
                    1,
                    Number(
                        parts[2]
                    )
                );

            if (
                Number.isNaN(
                    date.getTime()
                )
            ) {
                return '-';
            }

            const unit =
                normalizeDurationUnit(
                    durationUnit
                );

            if (
                unit ===
                'day'
            ) {
                date.setDate(
                    date.getDate() +
                    duration
                );

            } else if (
                unit ===
                'week'
            ) {
                date.setDate(
                    date.getDate() +
                    (
                        duration *
                        7
                    )
                );

            } else if (
                unit ===
                'month'
            ) {
                addMonthsSafely(
                    date,
                    duration
                );

            } else if (
                unit ===
                'year'
            ) {
                addYearsSafely(
                    date,
                    duration
                );

            } else {
                return '-';
            }

            /*
            |--------------------------------------------------------------------------
            | Inclusive End Date
            |--------------------------------------------------------------------------
            */

            date.setDate(
                date.getDate() -
                1
            );

            return formatDate(
                date
            );
        }

        /*
        |--------------------------------------------------------------------------
        | Add Months Safely
        |--------------------------------------------------------------------------
        */

        function addMonthsSafely(
            date,
            months
        ) {
            const originalDay =
                date.getDate();

            date.setDate(
                1
            );

            date.setMonth(
                date.getMonth() +
                months
            );

            const lastDay =
                new Date(
                    date.getFullYear(),
                    date.getMonth() +
                    1,
                    0
                ).getDate();

            date.setDate(
                Math.min(
                    originalDay,
                    lastDay
                )
            );
        }

        /*
        |--------------------------------------------------------------------------
        | Add Years Safely
        |--------------------------------------------------------------------------
        */

        function addYearsSafely(
            date,
            years
        ) {
            const originalMonth =
                date.getMonth();

            const originalDay =
                date.getDate();

            date.setDate(
                1
            );

            date.setFullYear(
                date.getFullYear() +
                years
            );

            date.setMonth(
                originalMonth
            );

            const lastDay =
                new Date(
                    date.getFullYear(),
                    originalMonth +
                    1,
                    0
                ).getDate();

            date.setDate(
                Math.min(
                    originalDay,
                    lastDay
                )
            );
        }

        /*
        |--------------------------------------------------------------------------
        | Format Duration
        |--------------------------------------------------------------------------
        */

        function formatDuration(
            value,
            unit
        ) {
            const normalizedUnit =
                normalizeDurationUnit(
                    unit
                );

            if (
                !value ||
                !normalizedUnit
            ) {
                return '-';
            }

            const labels = {
                day:
                    trans(
                        'days',
                        'Days'
                    ),

                week:
                    trans(
                        'weeks',
                        'Weeks'
                    ),

                month:
                    trans(
                        'months',
                        'Months'
                    ),

                year:
                    trans(
                        'years',
                        'Years'
                    ),
            };

            return (
                value +
                ' ' +
                (
                    labels[
                        normalizedUnit
                        ] ||
                    normalizedUnit
                )
            );
        }

        /*
        |--------------------------------------------------------------------------
        | Format Date
        |--------------------------------------------------------------------------
        */

        function formatDate(
            date
        ) {
            const year =
                date.getFullYear();

            const month =
                String(
                    date.getMonth() +
                    1
                ).padStart(
                    2,
                    '0'
                );

            const day =
                String(
                    date.getDate()
                ).padStart(
                    2,
                    '0'
                );

            return (
                year +
                '-' +
                month +
                '-' +
                day
            );
        }

        /*
        |--------------------------------------------------------------------------
        | Round Money
        |--------------------------------------------------------------------------
        */

        function roundMoney(
            value
        ) {
            return (
                Math.round(
                    (
                        Number(
                            value
                        ) +
                        Number.EPSILON
                    ) *
                    100
                ) /
                100
            );
        }

        /*
        |--------------------------------------------------------------------------
        | Format Money
        |--------------------------------------------------------------------------
        */

        function formatMoney(
            value,
            currency
        ) {
            return (
                Number(
                    value ||
                    0
                ).toFixed(
                    2
                ) +
                ' ' +
                (
                    currency ||
                    'EGP'
                )
            );
        }

        /*
        |--------------------------------------------------------------------------
        | Toast
        |--------------------------------------------------------------------------
        */

        function showSubscriptionToast(
            type,
            title,
            message
        ) {
            if (
                typeof window.showAppToast ===
                'function'
            ) {
                window.showAppToast(
                    type,
                    title,
                    message
                );

                return;
            }

            if (
                message
            ) {
                window.alert(
                    message
                );
            }
        }

        /*
        |--------------------------------------------------------------------------
        | Initialize
        |--------------------------------------------------------------------------
        */

        if (
            !hasOpenFinancialPeriod
        ) {
            blockSubscriptionForFinancialPeriod(
                trans(
                    'financialPeriodRequired',
                    'An open financial period is required.'
                )
            );

            return;
        }

        initializeMemberSelect();

        loadSubscriptionOptions();

        updateDiscountSuffix();

        updateSubscriptionContractReview();

        updateSubscriptionSummary();

        showSubscriptionStep(
            currentSubscriptionStep,
            false
        );
    }

    /*
    |--------------------------------------------------------------------------
    | Document Ready
    |--------------------------------------------------------------------------
    */

    if (
        document.readyState ===
        'loading'
    ) {
        document.addEventListener(
            'DOMContentLoaded',
            initializeSubscriptionForm,
            {
                once:
                    true,
            }
        );

    } else {
        initializeSubscriptionForm();
    }

})();
