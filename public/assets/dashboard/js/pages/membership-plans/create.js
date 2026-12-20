document.addEventListener('DOMContentLoaded', function () {
    const config = window.membershipPlanCreateConfig || {};
    const translations = config.translations || {};

    function trans(key, fallback = '') {
        return translations[key] || fallback;
    }

    /*
    |--------------------------------------------------------------------------
    | Entitlements
    |--------------------------------------------------------------------------
    */

    const entitlementsContainer =
        document.getElementById('plan_entitlements');

    const addServiceButton =
        document.getElementById('add_service_btn');

    const serviceOptionsTemplate =
        document.getElementById('service_options_template');

    let entitlementIndex = 0;

    if (entitlementsContainer) {
        const indexes = Array.from(
            entitlementsContainer.querySelectorAll('[data-entitlement-row]')
        ).map(function (row) {
            const input = row.querySelector('[data-entitlement-sort]');

            if (!input) {
                return -1;
            }

            const match = input.name.match(/^entitlements\[(\d+)]/);

            return match ? Number(match[1]) : -1;
        });

        entitlementIndex = indexes.length
            ? Math.max(...indexes) + 1
            : 0;
    }

    function serviceTemplate(index) {
        const options = serviceOptionsTemplate
            ? serviceOptionsTemplate.innerHTML
            : '';

        return `
            <div class="plan-entitlement-row" data-entitlement-row>
                <div class="app-form-group">
                    <label class="app-form-label">
                        ${trans('service', 'Service')}
                        <span class="app-form-required">*</span>
                    </label>

                    <select
                        name="entitlements[${index}][service_id]"
                        class="app-form-control"
                        data-service-select
                        required
                    >
                        ${options}
                    </select>
                </div>

                <div class="app-form-group">
                    <label class="app-form-label">
                        ${trans('usageLimit', 'Usage Limit')}
                    </label>

                    <input
                        type="number"
                        name="entitlements[${index}][usage_limit]"
                        min="1"
                        class="app-form-control"
                        placeholder="${trans('numberOfSessions', 'Number of Sessions')}"
                        data-usage-limit
                        required
                    />
                </div>

                <div class="app-form-group">
                    <label class="app-form-label">
                        ${trans('accessType', 'Access Type')}
                    </label>

                    <div class="plan-entitlement-unlimited">
                        <div class="app-form-check">
                            <input
                                type="hidden"
                                name="entitlements[${index}][is_unlimited]"
                                value="0"
                            />

                            <input
                                type="checkbox"
                                id="entitlements_${index}"
                                name="entitlements[${index}][is_unlimited]"
                                value="1"
                                class="kt-checkbox"
                                data-unlimited-checkbox
                            />

                            <label for="entitlements_${index}">
                                ${trans('unlimited', 'Unlimited')}
                            </label>
                        </div>
                    </div>
                </div>

                <div class="app-form-group">
                    <input
                        type="hidden"
                        name="entitlements[${index}][sort_order]"
                        value="${index + 1}"
                        data-entitlement-sort
                    />

                    <button
                        type="button"
                        class="plan-row-remove"
                        data-remove-service
                        title="${trans('delete', 'Delete')}"
                    >
                        <i class="ki-filled ki-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }

    function updateUnlimitedState(row) {
        if (!row) {
            return;
        }

        const unlimitedCheckbox =
            row.querySelector('[data-unlimited-checkbox]');

        const usageLimit =
            row.querySelector('[data-usage-limit]');

        if (!unlimitedCheckbox || !usageLimit) {
            return;
        }

        if (unlimitedCheckbox.checked) {
            usageLimit.value = '';
            usageLimit.disabled = true;
            usageLimit.required = false;

            return;
        }

        usageLimit.disabled = false;
        usageLimit.required = true;
    }

    function updateServiceOptions() {
        if (!entitlementsContainer) {
            return;
        }

        const selects = Array.from(
            entitlementsContainer.querySelectorAll('[data-service-select]')
        );

        const selectedValues = selects
            .map(function (select) {
                return select.value;
            })
            .filter(function (value) {
                return value !== '';
            });

        selects.forEach(function (select) {
            Array.from(select.options).forEach(function (option) {
                if (option.value === '') {
                    return;
                }

                option.disabled =
                    selectedValues.includes(option.value) &&
                    select.value !== option.value;
            });
        });
    }

    function updateEntitlementSortOrder() {
        if (!entitlementsContainer) {
            return;
        }

        entitlementsContainer
            .querySelectorAll('[data-entitlement-row]')
            .forEach(function (row, index) {
                const sortOrder =
                    row.querySelector('[data-entitlement-sort]');

                if (sortOrder) {
                    sortOrder.value = index + 1;
                }
            });
    }

    if (entitlementsContainer) {
        entitlementsContainer
            .querySelectorAll('[data-entitlement-row]')
            .forEach(function (row) {
                updateUnlimitedState(row);
            });

        updateServiceOptions();
        updateEntitlementSortOrder();

        entitlementsContainer.addEventListener(
            'change',
            function (event) {
                const unlimitedCheckbox =
                    event.target.closest('[data-unlimited-checkbox]');

                if (unlimitedCheckbox) {
                    updateUnlimitedState(
                        unlimitedCheckbox.closest('[data-entitlement-row]')
                    );
                }

                if (event.target.matches('[data-service-select]')) {
                    updateServiceOptions();
                }
            }
        );

        entitlementsContainer.addEventListener(
            'click',
            function (event) {
                const removeButton =
                    event.target.closest('[data-remove-service]');

                if (!removeButton) {
                    return;
                }

                removeButton
                    .closest('[data-entitlement-row]')
                    ?.remove();

                updateServiceOptions();
                updateEntitlementSortOrder();
            }
        );
    }

    if (addServiceButton && entitlementsContainer) {
        addServiceButton.addEventListener('click', function () {
            entitlementsContainer.insertAdjacentHTML(
                'beforeend',
                serviceTemplate(entitlementIndex)
            );

            entitlementIndex++;

            updateServiceOptions();
            updateEntitlementSortOrder();
        });
    }

    /*
    |--------------------------------------------------------------------------
    | Branch Access
    |--------------------------------------------------------------------------
    */

    const allBranchesCheckbox =
        document.querySelector('[data-all-branches]');

    const branchCheckboxes =
        document.querySelectorAll('[data-branch-checkbox]');

    function updateBranchState() {
        if (!allBranchesCheckbox) {
            return;
        }

        branchCheckboxes.forEach(function (checkbox) {
            checkbox.disabled = allBranchesCheckbox.checked;
        });
    }

    if (allBranchesCheckbox) {
        allBranchesCheckbox.addEventListener(
            'change',
            updateBranchState
        );

        updateBranchState();
    }

    /*
    |--------------------------------------------------------------------------
    | Features
    |--------------------------------------------------------------------------
    */

    const featuresContainer =
        document.getElementById('plan_features');

    const addFeatureButton =
        document.getElementById('add_feature_btn');

    let featureIndex = 0;

    if (featuresContainer) {
        const indexes = Array.from(
            featuresContainer.querySelectorAll('[data-feature-row]')
        ).map(function (row) {
            const input = row.querySelector('[data-feature-sort]');

            if (!input) {
                return -1;
            }

            const match = input.name.match(/^features\[(\d+)]/);

            return match ? Number(match[1]) : -1;
        });

        featureIndex = indexes.length
            ? Math.max(...indexes) + 1
            : 0;
    }

    function featureTemplate(index) {
        return `
            <div class="plan-feature-row" data-feature-row>
                <div class="app-form-group">
                    <label class="app-form-label">
                        ${trans('feature', 'Feature')}
                    </label>

                    <input
                        type="text"
                        name="features[${index}][feature_key]"
                        class="app-form-control"
                        placeholder="${trans('enterFeatureName', 'Enter Feature Name')}"
                        maxlength="100"
                    />
                </div>

                <div class="app-form-group">
                    <label class="app-form-label">
                        ${trans('featureValueOptional', 'Feature Value')}
                    </label>

                    <input
                        type="text"
                        name="features[${index}][feature_value]"
                        class="app-form-control"
                        placeholder="${trans('featureValueExample', '')}"
                    />
                </div>

                <div class="app-form-group">
                    <input
                        type="hidden"
                        name="features[${index}][value_type]"
                        value="${config.featureValueType || ''}"
                    />

                    <input
                        type="hidden"
                        name="features[${index}][sort_order]"
                        value="${index + 1}"
                        data-feature-sort
                    />

                    <button
                        type="button"
                        class="plan-row-remove"
                        data-remove-feature
                        title="${trans('delete', 'Delete')}"
                    >
                        <i class="ki-filled ki-trash"></i>
                    </button>
                </div>
            </div>
        `;
    }

    function updateFeatureSortOrder() {
        if (!featuresContainer) {
            return;
        }

        featuresContainer
            .querySelectorAll('[data-feature-row]')
            .forEach(function (row, index) {
                const sortOrder =
                    row.querySelector('[data-feature-sort]');

                if (sortOrder) {
                    sortOrder.value = index + 1;
                }
            });
    }

    if (addFeatureButton && featuresContainer) {
        addFeatureButton.addEventListener('click', function () {
            featuresContainer.insertAdjacentHTML(
                'beforeend',
                featureTemplate(featureIndex)
            );

            featureIndex++;

            updateFeatureSortOrder();
        });

        featuresContainer.addEventListener(
            'click',
            function (event) {
                const removeButton =
                    event.target.closest('[data-remove-feature]');

                if (!removeButton) {
                    return;
                }

                removeButton
                    .closest('[data-feature-row]')
                    ?.remove();

                updateFeatureSortOrder();
            }
        );
    }
});
