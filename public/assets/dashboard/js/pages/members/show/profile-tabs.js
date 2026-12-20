/*
|--------------------------------------------------------------------------
| Member Profile Tabs
|--------------------------------------------------------------------------
|
| Responsibilities:
| - Tab navigation
| - AJAX loading
| - In-memory cache
| - Cursor pagination
| - Infinite scroll
| - Table rendering
| - Subscription consumption modal
| - Subscription entitlement usage history modal
| - Payment quick details modal
| - Measurement quick details modal
| - Subscription page navigation
| - Refresh measurements after body composition creation
|
|--------------------------------------------------------------------------
*/

document.addEventListener('DOMContentLoaded', function () {
    'use strict';

    const memberShow = window.memberShow || {};

    const config = memberShow.getConfig
        ? memberShow.getConfig()
        : (
            window.memberShowConfig ||
            {}
        );

    const translations =
        config.translations || {};

    const escapeHtml =
        memberShow.escapeHtml ||
        function (value) {
            if (
                value === null ||
                value === undefined
            ) {
                return '';
            }

            const element =
                document.createElement('div');

            element.textContent =
                String(value);

            return element.innerHTML;
        };


    /**
     * Get translated text.
     *
     * @param {string} key
     * @param {string} fallback
     *
     * @returns {string}
     */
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

    const overviewPanel =
        document.getElementById(
            'member_tab_overview'
        );

    const ajaxPanel =
        document.getElementById(
            'member_tab_ajax'
        );

    const content =
        document.getElementById(
            'member_tab_content'
        );

    const loading =
        document.getElementById(
            'member_tab_loading'
        );

    const loadMoreTrigger =
        document.getElementById(
            'member_tab_load_more_trigger'
        );

    const detailsModal =
        document.getElementById(
            'member_details_modal'
        );

    const detailsModalTitle =
        document.getElementById(
            'member_details_modal_title'
        );

    const detailsModalBody =
        document.getElementById(
            'member_details_modal_body'
        );

    if (
        !tabsContainer ||
        !overviewPanel ||
        !ajaxPanel ||
        !content ||
        !loading ||
        !loadMoreTrigger
    ) {
        return;
    }

    const tabs =
        Array.from(
            tabsContainer.querySelectorAll(
                '[data-member-tab]:not([disabled])'
            )
        );


    /*
    |--------------------------------------------------------------------------
    | Table Definitions
    |--------------------------------------------------------------------------
    */

    const tableDefinitions = {
        subscriptions: {
            columns: [
                {
                    label: '#',
                    className:
                        'table-cell-center',
                },
                {
                    label:
                        trans(
                            'subscriptionNumber',
                            'Subscription Number'
                        ),
                },
                {
                    label:
                        trans(
                            'membershipPlan',
                            'Membership Plan'
                        ),
                },
                {
                    label:
                        trans(
                            'startDate',
                            'Start Date'
                        ),
                },
                {
                    label:
                        trans(
                            'endDate',
                            'End Date'
                        ),
                },
                {
                    label:
                        trans(
                            'status',
                            'Status'
                        ),
                    className:
                        'table-cell-center',
                },
                {
                    label:
                        trans(
                            'amount',
                            'Amount'
                        ),
                },
                {
                    label:
                        trans(
                            'actions',
                            'Actions'
                        ),
                    className:
                        'table-cell-center',
                },
            ],
        },

        attendance: {
            columns: [
                {
                    label: '#',
                    className:
                        'table-cell-center',
                },
                {
                    label:
                        trans(
                            'date',
                            'Date'
                        ),
                },
                {
                    label:
                        trans(
                            'checkIn',
                            'Check In'
                        ),
                },
                {
                    label:
                        trans(
                            'checkOut',
                            'Check Out'
                        ),
                },
                {
                    label:
                        trans(
                            'duration',
                            'Duration'
                        ),
                },
                {
                    label:
                        trans(
                            'branch',
                            'Branch'
                        ),
                },
                {
                    label:
                        trans(
                            'status',
                            'Status'
                        ),
                    className:
                        'table-cell-center',
                },
            ],
        },

        payments: {
            columns: [
                {
                    label: '#',
                    className:
                        'table-cell-center',
                },
                {
                    label:
                        trans(
                            'paymentNumber',
                            'Payment Number'
                        ),
                },
                {
                    label:
                        trans(
                            'date',
                            'Date'
                        ),
                },
                {
                    label:
                        trans(
                            'paymentMethod',
                            'Payment Method'
                        ),
                },
                {
                    label:
                        trans(
                            'reference',
                            'Reference'
                        ),
                },
                {
                    label:
                        trans(
                            'status',
                            'Status'
                        ),
                    className:
                        'table-cell-center',
                },
                {
                    label:
                        trans(
                            'amount',
                            'Amount'
                        ),
                },
                {
                    label:
                        trans(
                            'actions',
                            'Actions'
                        ),
                    className:
                        'table-cell-center',
                },
            ],
        },

        measurements: {
            columns: [
                {
                    label: '#',
                    className:
                        'table-cell-center',
                },
                {
                    label:
                        trans(
                            'measurementDate',
                            'Measurement Date'
                        ),
                },
                {
                    label:
                        trans(
                            'measurementSource',
                            'Source'
                        ),
                },
                {
                    label:
                        trans(
                            'weight',
                            'Weight'
                        ),
                },
                {
                    label:
                        trans(
                            'bmi',
                            'BMI'
                        ),
                },
                {
                    label:
                        trans(
                            'bodyFatPercentage',
                            'Body Fat'
                        ),
                },
                {
                    label:
                        trans(
                            'skeletalMuscleMass',
                            'Skeletal Muscle'
                        ),
                },
                {
                    label:
                        trans(
                            'bodyWaterPercentage',
                            'Body Water'
                        ),
                },
                {
                    label:
                        trans(
                            'score',
                            'Score'
                        ),
                },
                {
                    label:
                        trans(
                            'actions',
                            'Actions'
                        ),
                    className:
                        'table-cell-center',
                },
            ],
        },
    };


    /*
    |--------------------------------------------------------------------------
    | State
    |--------------------------------------------------------------------------
    */

    const states =
        new Map();

    let activeTab =
        'overview';

    let usageHistoryController =
        null;

    let usageHistoryRequestId =
        0;


    /**
     * Get tab state.
     *
     * @param {string} tabName
     * @param {string|null} url
     *
     * @returns {object}
     */
    function getState(
        tabName,
        url = null
    ) {
        if (
            !states.has(
                tabName
            )
        ) {
            states.set(
                tabName,
                {
                    url: url,
                    initialized: false,
                    html: '',
                    items: [],
                    rowCount: 0,
                    nextCursor: null,
                    hasMore: false,
                    loading: false,
                    requestId: 0,
                    controller: null,
                }
            );
        }

        const state =
            states.get(
                tabName
            );

        if (url) {
            state.url =
                url;
        }

        return state;
    }


    /*
    |--------------------------------------------------------------------------
    | Navigation
    |--------------------------------------------------------------------------
    */

    /**
     * Set active member tab.
     *
     * @param {string} tabName
     */
    function setActiveTab(
        tabName
    ) {
        tabs.forEach(
            function (tab) {
                const isActive =
                    tab.dataset
                        .memberTab ===
                    tabName;

                tab.classList.toggle(
                    'active',
                    isActive
                );

                tab.setAttribute(
                    'aria-selected',
                    isActive
                        ? 'true'
                        : 'false'
                );
            }
        );
    }


    /**
     * Update location hash.
     *
     * @param {string} tabName
     */
    function updateHash(
        tabName
    ) {
        const url =
            new URL(
                window.location.href
            );

        if (
            tabName ===
            'overview'
        ) {
            url.hash =
                '';
        } else {
            url.hash =
                tabName;
        }

        window.history.replaceState(
            null,
            '',
            url
        );
    }


    /*
    |--------------------------------------------------------------------------
    | Loading
    |--------------------------------------------------------------------------
    */

    function refreshLoading() {
        if (
            activeTab ===
            'overview'
        ) {
            loading.hidden =
                true;

            return;
        }

        const state =
            states.get(
                activeTab
            );

        loading.hidden =
            !state?.loading;
    }


    /*
    |--------------------------------------------------------------------------
    | Request
    |--------------------------------------------------------------------------
    */

    /**
     * Build cursor request URL.
     *
     * @param {string} url
     * @param {string|null} cursor
     *
     * @returns {string}
     */
    function buildRequestUrl(
        url,
        cursor = null
    ) {
        const requestUrl =
            new URL(
                url,
                window.location.origin
            );

        if (cursor) {
            requestUrl.searchParams.set(
                'cursor',
                cursor
            );
        } else {
            requestUrl.searchParams.delete(
                'cursor'
            );
        }

        return requestUrl.toString();
    }


    /**
     * Build page-based request URL.
     *
     * @param {string} url
     * @param {number} page
     *
     * @returns {string}
     */
    function buildPageRequestUrl(
        url,
        page = 1
    ) {
        const requestUrl =
            new URL(
                url,
                window.location.origin
            );

        requestUrl.searchParams.set(
            'page',
            String(page)
        );

        return requestUrl.toString();
    }


    /**
     * Fetch JSON data.
     *
     * @param {string} url
     * @param {AbortSignal} signal
     *
     * @returns {Promise<object>}
     */
    async function fetchJson(
        url,
        signal
    ) {
        const response =
            await fetch(
                url,
                {
                    method:
                        'GET',

                    headers: {
                        'Accept':
                            'application/json',

                        'X-Requested-With':
                            'XMLHttpRequest',
                    },

                    signal:
                    signal,
                }
            );

        let result =
            null;

        try {
            result =
                await response.json();
        } catch (error) {
            throw new Error(
                'Invalid server response.'
            );
        }

        if (!response.ok) {
            throw new Error(
                result?.message ||
                `Request failed: ${response.status}`
            );
        }

        if (!result.success) {
            throw new Error(
                result.message ||
                'Unable to load data.'
            );
        }

        return result;
    }


    /**
     * Fetch profile tab data.
     *
     * @param {string} url
     * @param {string|null} cursor
     * @param {AbortSignal} signal
     *
     * @returns {Promise<object>}
     */
    function fetchTabData(
        url,
        cursor,
        signal
    ) {
        return fetchJson(
            buildRequestUrl(
                url,
                cursor
            ),
            signal
        );
    }


    /**
     * Fetch entitlement usage history.
     *
     * @param {string} url
     * @param {number} page
     * @param {AbortSignal} signal
     *
     * @returns {Promise<object>}
     */
    function fetchUsageHistoryData(
        url,
        page,
        signal
    ) {
        return fetchJson(
            buildPageRequestUrl(
                url,
                page
            ),
            signal
        );
    }


    /**
     * Abort tab request.
     *
     * @param {object|null} state
     */
    function abortStateRequest(
        state
    ) {
        if (!state) {
            return;
        }

        if (state.controller) {
            state.controller.abort();
        }

        state.controller =
            null;

        state.loading =
            false;

        state.requestId++;
    }


    /**
     * Abort usage history request.
     */
    function abortUsageHistoryRequest() {
        if (usageHistoryController) {
            usageHistoryController.abort();
        }

        usageHistoryController =
            null;

        usageHistoryRequestId++;
    }


    /*
    |--------------------------------------------------------------------------
    | Status
    |--------------------------------------------------------------------------
    */

    /**
     * Get status label.
     *
     * @param {*} status
     *
     * @returns {string}
     */
    function getStatusLabel(
        status
    ) {
        if (!status) {
            return '-';
        }

        if (
            typeof status ===
            'object'
        ) {
            return (
                status.label ||
                status.value ||
                '-'
            );
        }

        return status;
    }


    /**
     * Render status badge.
     *
     * @param {*} status
     *
     * @returns {string}
     */
    function renderStatusBadge(
        status
    ) {
        if (!status) {
            return '-';
        }

        return `
            <span class="kt-badge kt-badge-sm kt-badge-outline">
                ${escapeHtml(
            getStatusLabel(
                status
            )
        )}
            </span>
        `;
    }


    /*
    |--------------------------------------------------------------------------
    | Actions
    |--------------------------------------------------------------------------
    */

    /**
     * Render subscription row actions.
     *
     * @param {object} item
     * @param {number} itemIndex
     *
     * @returns {string}
     */
    function renderSubscriptionActions(
        item,
        itemIndex
    ) {
        return `
            <div class="table-actions">

                ${
            item?.show_url
                ? `
                            <a
                                href="${escapeHtml(
                    item.show_url
                )}"
                                class="table-action table-action-view"
                                title="${escapeHtml(
                    trans(
                        'view',
                        'View'
                    )
                )}"
                            >
                                <i class="ki-filled ki-eye"></i>
                            </a>
                        `
                : ''
        }

                <button
                    type="button"
                    class="kt-btn app-btn app-btn-outline-primary"
                    data-member-subscription-consumption
                    data-index="${itemIndex}"
                    title="${escapeHtml(
            trans(
                'subscriptionConsumption',
                'Consumption'
            )
        )}"
                >
                    <i class="ki-filled ki-chart-line-up"></i>

                    <span>
                        ${escapeHtml(
            trans(
                'subscriptionConsumption',
                'Consumption'
            )
        )}
                    </span>
                </button>

            </div>
        `;
    }


    /**
     * Render payment details action.
     *
     * @param {number} itemIndex
     *
     * @returns {string}
     */
    function renderPaymentDetailsAction(
        itemIndex
    ) {
        return `
            <div class="table-actions">
                <button
                    type="button"
                    class="table-action table-action-view"
                    data-member-payment-details
                    data-index="${itemIndex}"
                    title="${escapeHtml(
            trans(
                'view',
                'View'
            )
        )}"
                >
                    <i class="ki-filled ki-eye"></i>
                </button>
            </div>
        `;
    }


    /**
     * Render measurement details action.
     *
     * @param {number} itemIndex
     *
     * @returns {string}
     */
    function renderMeasurementDetailsAction(
        itemIndex
    ) {
        return `
            <div class="table-actions">
                <button
                    type="button"
                    class="table-action table-action-view"
                    data-member-measurement-details
                    data-index="${itemIndex}"
                    title="${escapeHtml(
            trans(
                'view',
                'View'
            )
        )}"
                >
                    <i class="ki-filled ki-eye"></i>
                </button>
            </div>
        `;
    }


    /*
    |--------------------------------------------------------------------------
    | Measurement Helpers
    |--------------------------------------------------------------------------
    */

    /**
     * Render measurement value.
     *
     * @param {*} value
     * @param {string} unit
     *
     * @returns {string}
     */
    function renderMeasurementValue(
        value,
        unit = ''
    ) {
        if (
            value === null ||
            value === undefined ||
            value === ''
        ) {
            return '-';
        }

        return `
            <span dir="ltr">
                ${escapeHtml(
            value
        )}
                ${
            unit
                ? escapeHtml(
                    unit
                )
                : ''
        }
            </span>
        `;
    }


    /**
     * Format measurement detail value.
     *
     * @param {*} value
     * @param {string} unit
     *
     * @returns {string}
     */
    function formatMeasurementDetailValue(
        value,
        unit = ''
    ) {
        if (
            value === null ||
            value === undefined ||
            value === ''
        ) {
            return '-';
        }

        return unit
            ? `${value} ${unit}`
            : String(value);
    }


    /*
    |--------------------------------------------------------------------------
    | Subscription Entitlements
    |--------------------------------------------------------------------------
    */

    /**
     * Calculate entitlement usage percentage.
     *
     * @param {object} entitlement
     *
     * @returns {number}
     */
    function calculateEntitlementPercentage(
        entitlement
    ) {
        if (
            entitlement?.is_unlimited
        ) {
            return 0;
        }

        const limit =
            Number(
                entitlement?.usage_limit ??
                0
            );

        const used =
            Number(
                entitlement?.used_count ??
                0
            );

        if (limit <= 0) {
            return 0;
        }

        return Math.min(
            100,
            Math.max(
                0,
                Math.round(
                    (
                        used /
                        limit
                    ) * 100
                )
            )
        );
    }


    /**
     * Render one subscription entitlement.
     *
     * @param {object} entitlement
     *
     * @returns {string}
     */
    function renderSubscriptionEntitlement(
        entitlement
    ) {
        const serviceName =
            entitlement?.service?.name ||
            '-';

        const usedCount =
            Number(
                entitlement?.used_count ??
                0
            );

        const usageLimit =
            entitlement?.usage_limit;

        const remainingCount =
            entitlement?.remaining_count;

        const isUnlimited =
            Boolean(
                entitlement?.is_unlimited
            );

        const percentage =
            calculateEntitlementPercentage(
                entitlement
            );

        const usageSummary =
            isUnlimited
                ? `
                    <div class="flex items-center gap-2 flex-wrap">

                        <span class="kt-badge kt-badge-sm kt-badge-outline kt-badge-primary">
                            ${escapeHtml(
                    trans(
                        'usedQuantity',
                        'Used'
                    )
                )}:
                            ${escapeHtml(
                    usedCount
                )}
                        </span>

                        <span class="kt-badge kt-badge-sm kt-badge-outline kt-badge-success">
                            ${escapeHtml(
                    trans(
                        'unlimitedUsage',
                        'Unlimited'
                    )
                )}
                        </span>

                    </div>
                `
                : `
                    <div class="flex items-center gap-2 flex-wrap">

                        <span
                            class="kt-badge kt-badge-sm kt-badge-outline ${
                    entitlement?.is_exhausted
                        ? 'kt-badge-danger'
                        : 'kt-badge-primary'
                }"
                        >
                            ${escapeHtml(
                    trans(
                        'usedQuantity',
                        'Used'
                    )
                )}:

                            ${escapeHtml(
                    usedCount
                )}

                            /

                            ${escapeHtml(
                    usageLimit ??
                    0
                )}
                        </span>

                        <span class="kt-badge kt-badge-sm kt-badge-outline">
                            ${escapeHtml(
                    trans(
                        'remainingQuantity',
                        'Remaining'
                    )
                )}:

                            ${escapeHtml(
                    remainingCount ??
                    0
                )}
                        </span>

                    </div>
                `;

        const progress =
            !isUnlimited
                ? `
                    <div
                        class="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden"
                        aria-hidden="true"
                    >
                        <div
                            class="h-full bg-primary rounded-full"
                            style="width: ${percentage}%"
                        ></div>
                    </div>
                `
                : '';

        const historyButton =
            entitlement?.usage_history_url
                ? `
                    <button
                        type="button"
                        class="kt-btn kt-btn-sm kt-btn-light"
                        data-member-entitlement-history
                        data-url="${escapeHtml(
                    entitlement.usage_history_url
                )}"
                        data-service-name="${escapeHtml(
                    serviceName
                )}"
                    >
                        <i class="ki-filled ki-time"></i>

                        ${escapeHtml(
                    trans(
                        'viewUsageHistory',
                        'View Usage History'
                    )
                )}
                    </button>
                `
                : '';

        return `
            <div
                class="flex flex-col gap-2 py-3 border-b border-gray-200 last:border-b-0"
            >

                <div
                    class="flex items-center justify-between gap-3 flex-wrap"
                >

                    <strong class="text-sm">
                        ${escapeHtml(
            serviceName
        )}
                    </strong>

                    ${historyButton}

                </div>

                ${usageSummary}

                ${progress}

            </div>
        `;
    }


    /**
     * Render subscription entitlement summary.
     *
     * @param {object[]} entitlements
     *
     * @returns {string}
     */
    function renderSubscriptionEntitlements(
        entitlements
    ) {
        if (
            !Array.isArray(
                entitlements
            ) ||
            entitlements.length ===
            0
        ) {
            return `
                <div class="table-empty">
                    ${escapeHtml(
                trans(
                    'noDataFound',
                    'No data found.'
                )
            )}
                </div>
            `;
        }

        return `
            <div class="min-w-[260px]">
                ${entitlements
            .map(
                renderSubscriptionEntitlement
            )
            .join('')}
            </div>
        `;
    }


    /**
     * Render subscription consumption modal content.
     *
     * @param {object} subscription
     *
     * @returns {string}
     */
    function renderSubscriptionConsumption(
        subscription
    ) {
        const entitlements =
            Array.isArray(
                subscription?.entitlements
            )
                ? subscription.entitlements
                : [];

        return `
            <div class="flex flex-col gap-5">

                <div class="app-member-details-grid">

                    ${renderDetailItem(
            trans(
                'subscriptionNumber',
                'Subscription Number'
            ),
            subscription?.subscription_number
        )}

                    ${renderDetailItem(
            trans(
                'membershipPlan',
                'Membership Plan'
            ),
            subscription?.plan_name
        )}

                    ${renderDetailItem(
            trans(
                'startDate',
                'Start Date'
            ),
            subscription?.start_date,
            {
                ltr:
                    true,
            }
        )}

                    ${renderDetailItem(
            trans(
                'endDate',
                'End Date'
            ),
            subscription?.end_date,
            {
                ltr:
                    true,
            }
        )}

                    ${renderDetailItem(
            trans(
                'status',
                'Status'
            ),
            getStatusLabel(
                subscription?.status
            )
        )}

                </div>


                <div>

                    <div
                        class="flex items-center gap-2 mb-3"
                    >
                        <i
                            class="ki-filled ki-chart-line-up text-primary"
                        ></i>

                        <strong>
                            ${escapeHtml(
            trans(
                'subscriptionConsumption',
                'Consumption'
            )
        )}
                        </strong>
                    </div>

                    ${renderSubscriptionEntitlements(
            entitlements
        )}

                </div>

            </div>
        `;
    }


    /**
     * Open subscription consumption modal.
     *
     * @param {object} subscription
     */
    function openSubscriptionConsumptionModal(
        subscription
    ) {
        if (
            !detailsModal ||
            !detailsModalTitle ||
            !detailsModalBody
        ) {
            return;
        }

        abortUsageHistoryRequest();

        detailsModalTitle.textContent =
            trans(
                'subscriptionConsumption',
                'Consumption'
            );

        detailsModalBody.innerHTML =
            renderSubscriptionConsumption(
                subscription
            );

        detailsModal.hidden =
            false;

        document.body.classList.add(
            'app-modal-open'
        );
    }


    /*
    |--------------------------------------------------------------------------
    | Subscription Row
    |--------------------------------------------------------------------------
    */

    /**
     * Render subscription table row.
     *
     * @param {object} item
     * @param {number} index
     * @param {number} itemIndex
     *
     * @returns {string}
     */
    function renderSubscriptionRow(
        item,
        index,
        itemIndex
    ) {
        return `
            <tr>

                <td class="table-cell-center">
                    ${index}
                </td>

                <td>
                    ${escapeHtml(
            item.subscription_number ||
            '-'
        )}
                </td>

                <td>
                    ${escapeHtml(
            item.plan_name ||
            '-'
        )}
                </td>

                <td dir="ltr">
                    ${escapeHtml(
            item.start_date ||
            '-'
        )}
                </td>

                <td dir="ltr">
                    ${escapeHtml(
            item.end_date ||
            '-'
        )}
                </td>

                <td class="table-cell-center">
                    ${renderStatusBadge(
            item.status
        )}
                </td>

                <td dir="ltr">
                    ${escapeHtml(
            item.final_price ??
            '0.00'
        )}

                    ${escapeHtml(
            item.currency ||
            ''
        )}
                </td>

                <td class="table-cell-center">
                    ${renderSubscriptionActions(
            item,
            itemIndex
        )}
                </td>

            </tr>
        `;
    }


    /*
    |--------------------------------------------------------------------------
    | Attendance Row
    |--------------------------------------------------------------------------
    */

    /**
     * Render attendance table row.
     *
     * @param {object} item
     * @param {number} index
     *
     * @returns {string}
     */
    function renderAttendanceRow(
        item,
        index
    ) {
        return `
            <tr>

                <td class="table-cell-center">
                    ${index}
                </td>

                <td dir="ltr">
                    ${escapeHtml(
            item.date ||
            '-'
        )}
                </td>

                <td dir="ltr">
                    ${escapeHtml(
            item.check_in ||
            '-'
        )}
                </td>

                <td dir="ltr">
                    ${escapeHtml(
            item.check_out ||
            '-'
        )}
                </td>

                <td>
                    ${escapeHtml(
            item.duration_minutes ??
            0
        )}

                    ${escapeHtml(
            trans(
                'minutes',
                'min'
            )
        )}
                </td>

                <td>
                    ${escapeHtml(
            item.branch ||
            '-'
        )}
                </td>

                <td class="table-cell-center">
                    ${renderStatusBadge(
            item.status
        )}
                </td>

            </tr>
        `;
    }


    /*
    |--------------------------------------------------------------------------
    | Payment Row
    |--------------------------------------------------------------------------
    */

    /**
     * Render payment table row.
     *
     * @param {object} item
     * @param {number} index
     * @param {number} itemIndex
     *
     * @returns {string}
     */
    function renderPaymentRow(
        item,
        index,
        itemIndex
    ) {
        return `
            <tr>

                <td class="table-cell-center">
                    ${index}
                </td>

                <td>
                    ${escapeHtml(
            item.payment_number ||
            '-'
        )}
                </td>

                <td dir="ltr">
                    ${escapeHtml(
            item.paid_at ||
            '-'
        )}
                </td>

                <td>
                    ${escapeHtml(
            item.payment_method ||
            '-'
        )}
                </td>

                <td>
                    ${escapeHtml(
            item.reference_number ||
            '-'
        )}
                </td>

                <td class="table-cell-center">
                    ${renderStatusBadge(
            item.status
        )}
                </td>

                <td dir="ltr">
                    ${escapeHtml(
            item.amount ??
            '0.00'
        )}

                    ${escapeHtml(
            item.currency ||
            ''
        )}
                </td>

                <td class="table-cell-center">
                    ${renderPaymentDetailsAction(
            itemIndex
        )}
                </td>

            </tr>
        `;
    }


    /*
    |--------------------------------------------------------------------------
    | Measurement Row
    |--------------------------------------------------------------------------
    */

    /**
     * Render measurement table row.
     *
     * @param {object} item
     * @param {number} index
     * @param {number} itemIndex
     *
     * @returns {string}
     */
    function renderMeasurementRow(
        item,
        index,
        itemIndex
    ) {
        return `
            <tr>

                <td class="table-cell-center">
                    ${index}
                </td>

                <td dir="ltr">
                    ${escapeHtml(
            item.measured_at ||
            '-'
        )}
                </td>

                <td>
                    ${escapeHtml(
            item.source?.label ||
            '-'
        )}
                </td>

                <td>
                    ${renderMeasurementValue(
            item.basic?.weight_kg,
            'kg'
        )}
                </td>

                <td>
                    ${renderMeasurementValue(
            item.basic?.bmi
        )}
                </td>

                <td>
                    ${renderMeasurementValue(
            item.fat
                ?.body_fat_percentage,
            '%'
        )}
                </td>

                <td>
                    ${renderMeasurementValue(
            item.muscle
                ?.skeletal_muscle_mass_kg,
            'kg'
        )}
                </td>

                <td>
                    ${renderMeasurementValue(
            item.water
                ?.body_water_percentage,
            '%'
        )}
                </td>

                <td>
                    ${renderMeasurementValue(
            item.metabolic?.score
        )}
                </td>

                <td class="table-cell-center">
                    ${renderMeasurementDetailsAction(
            itemIndex
        )}
                </td>

            </tr>
        `;
    }


    /*
    |--------------------------------------------------------------------------
    | Row Renderers
    |--------------------------------------------------------------------------
    */

    const rowRenderers = {
        subscriptions:
        renderSubscriptionRow,

        attendance:
        renderAttendanceRow,

        payments:
        renderPaymentRow,

        measurements:
        renderMeasurementRow,
    };


    /**
     * Render rows.
     *
     * @param {string} tabName
     * @param {object[]} items
     * @param {number} startIndex
     * @param {number} itemOffset
     *
     * @returns {string}
     */
    function renderRows(
        tabName,
        items,
        startIndex = 1,
        itemOffset = 0
    ) {
        const renderer =
            rowRenderers[
                tabName
                ];

        if (
            !renderer ||
            !Array.isArray(
                items
            )
        ) {
            return '';
        }

        return items
            .map(
                function (
                    item,
                    index
                ) {
                    return renderer(
                        item,
                        startIndex +
                        index,
                        itemOffset +
                        index
                    );
                }
            )
            .join('');
    }


    /*
    |--------------------------------------------------------------------------
    | Empty
    |--------------------------------------------------------------------------
    */

    /**
     * Render empty table state.
     *
     * @param {number} columnCount
     *
     * @returns {string}
     */
    function renderEmptyState(
        columnCount
    ) {
        return `
            <tr data-empty-row>
                <td
                    colspan="${columnCount}"
                    class="table-empty"
                >
                    ${escapeHtml(
            trans(
                'noDataFound',
                'No data found.'
            )
        )}
                </td>
            </tr>
        `;
    }


    /*
    |--------------------------------------------------------------------------
    | Table
    |--------------------------------------------------------------------------
    */

    /**
     * Render profile tab table.
     *
     * @param {string} tabName
     * @param {object[]} items
     *
     * @returns {string}
     */
    function renderTable(
        tabName,
        items
    ) {
        const definition =
            tableDefinitions[
                tabName
                ];

        if (!definition) {
            return '';
        }

        const headers =
            definition.columns
                .map(
                    function (
                        column
                    ) {
                        return `
                            <th
                                class="${escapeHtml(
                            column.className ||
                            ''
                        )}"
                            >
                                ${escapeHtml(
                            column.label
                        )}
                            </th>
                        `;
                    }
                )
                .join('');

        const rows =
            renderRows(
                tabName,
                items
            );

        return `
            <div
                class="app-member-tab-table-card"
                data-member-table="${escapeHtml(
            tabName
        )}"
            >

                <div
                    class="app-member-tab-table-responsive"
                >

                    <table class="app-table">

                        <thead>
                            <tr>
                                ${headers}
                            </tr>
                        </thead>

                        <tbody data-member-table-body>
                            ${
            rows ||
            renderEmptyState(
                definition
                    .columns
                    .length
            )
        }
                        </tbody>

                    </table>

                </div>

            </div>
        `;
    }


    /*
    |--------------------------------------------------------------------------
    | Details Helpers
    |--------------------------------------------------------------------------
    */

    /**
     * Render one details modal item.
     *
     * @param {string} label
     * @param {*} value
     * @param {object} options
     *
     * @returns {string}
     */
    function renderDetailItem(
        label,
        value,
        options = {}
    ) {
        const direction =
            options.ltr
                ? 'dir="ltr"'
                : '';

        const displayValue =
            value === null ||
            value === undefined ||
            value === ''
                ? '-'
                : value;

        return `
            <div class="app-member-detail-item">

                <span class="app-member-detail-label">
                    ${escapeHtml(
            label
        )}
                </span>

                <span
                    class="app-member-detail-value"
                    ${direction}
                >
                    ${escapeHtml(
            displayValue
        )}
                </span>

            </div>
        `;
    }


    /*
    |--------------------------------------------------------------------------
    | Payment Details
    |--------------------------------------------------------------------------
    */

    /**
     * Render payment details.
     *
     * @param {object} item
     *
     * @returns {string}
     */
    function renderPaymentDetails(
        item
    ) {
        const amount =
            `${
                item.amount ??
                '0.00'
            } ${
                item.currency ??
                ''
            }`.trim();

        return `
            <div class="app-member-details-grid">

                ${renderDetailItem(
            trans(
                'paymentNumber',
                'Payment Number'
            ),
            item.payment_number
        )}

                ${renderDetailItem(
            trans(
                'date',
                'Date'
            ),
            item.paid_at,
            {
                ltr:
                    true,
            }
        )}

                ${renderDetailItem(
            trans(
                'paymentMethod',
                'Payment Method'
            ),
            item.payment_method
        )}

                ${renderDetailItem(
            trans(
                'reference',
                'Reference'
            ),
            item.reference_number
        )}

                ${renderDetailItem(
            trans(
                'status',
                'Status'
            ),
            getStatusLabel(
                item.status
            )
        )}

                ${renderDetailItem(
            trans(
                'amount',
                'Amount'
            ),
            amount,
            {
                ltr:
                    true,
            }
        )}

            </div>
        `;
    }


    /**
     * Open payment details modal.
     *
     * @param {object} item
     */
    function openPaymentDetailsModal(
        item
    ) {
        if (
            !detailsModal ||
            !detailsModalTitle ||
            !detailsModalBody
        ) {
            return;
        }

        abortUsageHistoryRequest();

        detailsModalTitle.textContent =
            trans(
                'paymentDetails',
                'Payment Details'
            );

        detailsModalBody.innerHTML =
            renderPaymentDetails(
                item
            );

        detailsModal.hidden =
            false;

        document.body.classList.add(
            'app-modal-open'
        );
    }


    /*
    |--------------------------------------------------------------------------
    | Measurement Details
    |--------------------------------------------------------------------------
    */

    /**
     * Render measurement details.
     *
     * @param {object} item
     *
     * @returns {string}
     */
    function renderMeasurementDetails(
        item
    ) {
        return `
            <div class="app-member-details-grid">

                ${renderDetailItem(
            trans(
                'measurementDate',
                'Measurement Date'
            ),
            item.measured_at,
            {
                ltr:
                    true,
            }
        )}

                ${renderDetailItem(
            trans(
                'measurementSource',
                'Source'
            ),
            item.source?.label
        )}

                ${renderDetailItem(
            trans(
                'height',
                'Height'
            ),
            formatMeasurementDetailValue(
                item.basic?.height_cm,
                'cm'
            ),
            {
                ltr:
                    true,
            }
        )}

                ${renderDetailItem(
            trans(
                'weight',
                'Weight'
            ),
            formatMeasurementDetailValue(
                item.basic?.weight_kg,
                'kg'
            ),
            {
                ltr:
                    true,
            }
        )}

                ${renderDetailItem(
            trans(
                'bmi',
                'BMI'
            ),
            item.basic?.bmi,
            {
                ltr:
                    true,
            }
        )}

                ${renderDetailItem(
            trans(
                'bodyFatPercentage',
                'Body Fat'
            ),
            formatMeasurementDetailValue(
                item.fat
                    ?.body_fat_percentage,
                '%'
            ),
            {
                ltr:
                    true,
            }
        )}

                ${renderDetailItem(
            trans(
                'bodyFatMass',
                'Body Fat Mass'
            ),
            formatMeasurementDetailValue(
                item.fat
                    ?.body_fat_mass_kg,
                'kg'
            ),
            {
                ltr:
                    true,
            }
        )}

                ${renderDetailItem(
            trans(
                'visceralFatLevel',
                'Visceral Fat'
            ),
            item.fat
                ?.visceral_fat_level,
            {
                ltr:
                    true,
            }
        )}

                ${renderDetailItem(
            trans(
                'skeletalMuscleMass',
                'Skeletal Muscle Mass'
            ),
            formatMeasurementDetailValue(
                item.muscle
                    ?.skeletal_muscle_mass_kg,
                'kg'
            ),
            {
                ltr:
                    true,
            }
        )}

                ${renderDetailItem(
            trans(
                'skeletalMusclePercentage',
                'Skeletal Muscle'
            ),
            formatMeasurementDetailValue(
                item.muscle
                    ?.skeletal_muscle_percentage,
                '%'
            ),
            {
                ltr:
                    true,
            }
        )}

                ${renderDetailItem(
            trans(
                'muscleMass',
                'Muscle Mass'
            ),
            formatMeasurementDetailValue(
                item.muscle
                    ?.muscle_mass_kg,
                'kg'
            ),
            {
                ltr:
                    true,
            }
        )}

                ${renderDetailItem(
            trans(
                'fatFreeMass',
                'Fat-Free Mass'
            ),
            formatMeasurementDetailValue(
                item.muscle
                    ?.fat_free_mass_kg,
                'kg'
            ),
            {
                ltr:
                    true,
            }
        )}

                ${renderDetailItem(
            trans(
                'bodyWaterPercentage',
                'Body Water'
            ),
            formatMeasurementDetailValue(
                item.water
                    ?.body_water_percentage,
                '%'
            ),
            {
                ltr:
                    true,
            }
        )}

                ${renderDetailItem(
            trans(
                'bodyWaterMass',
                'Body Water Mass'
            ),
            formatMeasurementDetailValue(
                item.water
                    ?.body_water_mass_kg,
                'kg'
            ),
            {
                ltr:
                    true,
            }
        )}

                ${renderDetailItem(
            trans(
                'boneMass',
                'Bone Mass'
            ),
            formatMeasurementDetailValue(
                item.bone
                    ?.bone_mass_kg,
                'kg'
            ),
            {
                ltr:
                    true,
            }
        )}

                ${renderDetailItem(
            trans(
                'bmr',
                'BMR'
            ),
            formatMeasurementDetailValue(
                item.metabolic
                    ?.bmr_kcal,
                'kcal'
            ),
            {
                ltr:
                    true,
            }
        )}

                ${renderDetailItem(
            trans(
                'recommendedDailyCalories',
                'Recommended Daily Calories'
            ),
            formatMeasurementDetailValue(
                item.metabolic
                    ?.recommended_daily_calories,
                'kcal'
            ),
            {
                ltr:
                    true,
            }
        )}

                ${renderDetailItem(
            trans(
                'bodyAge',
                'Body Age'
            ),
            item.metabolic
                ?.body_age,
            {
                ltr:
                    true,
            }
        )}

                ${renderDetailItem(
            trans(
                'score',
                'Score'
            ),
            item.metabolic
                ?.score,
            {
                ltr:
                    true,
            }
        )}

                ${renderDetailItem(
            trans(
                'notes',
                'Notes'
            ),
            item.notes
        )}

            </div>
        `;
    }


    /**
     * Open measurement details modal.
     *
     * @param {object} item
     */
    function openMeasurementDetailsModal(
        item
    ) {
        if (
            !detailsModal ||
            !detailsModalTitle ||
            !detailsModalBody
        ) {
            return;
        }

        abortUsageHistoryRequest();

        detailsModalTitle.textContent =
            trans(
                'measurementDetails',
                'Measurement Details'
            );

        detailsModalBody.innerHTML =
            renderMeasurementDetails(
                item
            );

        detailsModal.hidden =
            false;

        document.body.classList.add(
            'app-modal-open'
        );
    }


    /*
    |--------------------------------------------------------------------------
    | Entitlement Usage History
    |--------------------------------------------------------------------------
    */

    /**
     * Render usage type badge.
     *
     * @param {object} usage
     *
     * @returns {string}
     */
    function renderUsageTypeBadge(
        usage
    ) {
        const label =
            usage?.usage_type?.label ||
            '-';

        const badgeClass =
            usage?.is_reversal
                ? 'kt-badge-danger'
                : 'kt-badge-primary';

        return `
            <span
                class="kt-badge kt-badge-sm kt-badge-outline ${badgeClass}"
            >
                ${escapeHtml(
            label
        )}
            </span>
        `;
    }


    /**
     * Render usage source.
     *
     * @param {object} usage
     *
     * @returns {string}
     */
    function renderUsageSource(
        usage
    ) {
        if (
            usage?.source?.type
        ) {
            return escapeHtml(
                usage.source.type
            );
        }

        if (
            usage?.attendance_session_id
        ) {
            return escapeHtml(
                trans(
                    'attendance',
                    'Attendance'
                )
            );
        }

        return '-';
    }


    /**
     * Render entitlement usage history table.
     *
     * @param {object[]} items
     *
     * @returns {string}
     */
    function renderUsageHistoryTable(
        items
    ) {
        if (
            !Array.isArray(
                items
            ) ||
            items.length ===
            0
        ) {
            return `
                <div class="table-empty">
                    ${escapeHtml(
                trans(
                    'noUsageHistory',
                    'No usage history found.'
                )
            )}
                </div>
            `;
        }

        const rows =
            items
                .map(
                    function (
                        usage,
                        index
                    ) {
                        const branchName =
                            usage?.branch?.name ||
                            '-';

                        return `
                            <tr>

                                <td class="table-cell-center">
                                    ${index + 1}
                                </td>

                                <td dir="ltr">
                                    ${escapeHtml(
                            usage.used_at ||
                            '-'
                        )}
                                </td>

                                <td class="table-cell-center">
                                    ${renderUsageTypeBadge(
                            usage
                        )}
                                </td>

                                <td class="table-cell-center">
                                    ${escapeHtml(
                            usage.quantity ??
                            0
                        )}
                                </td>

                                <td>
                                    ${renderUsageSource(
                            usage
                        )}
                                </td>

                                <td>
                                    ${escapeHtml(
                            branchName
                        )}
                                </td>

                                <td>
                                    ${escapeHtml(
                            usage.notes ||
                            '-'
                        )}
                                </td>

                            </tr>
                        `;
                    }
                )
                .join('');

        return `
            <div class="app-member-tab-table-card">

                <div
                    class="app-member-tab-table-responsive"
                >

                    <table class="app-table">

                        <thead>

                            <tr>

                                <th class="table-cell-center">
                                    #
                                </th>

                                <th>
                                    ${escapeHtml(
            trans(
                'usageDate',
                'Usage Date'
            )
        )}
                                </th>

                                <th class="table-cell-center">
                                    ${escapeHtml(
            trans(
                'usageType',
                'Usage Type'
            )
        )}
                                </th>

                                <th class="table-cell-center">
                                    ${escapeHtml(
            trans(
                'usageQuantity',
                'Quantity'
            )
        )}
                                </th>

                                <th>
                                    ${escapeHtml(
            trans(
                'usageSource',
                'Source'
            )
        )}
                                </th>

                                <th>
                                    ${escapeHtml(
            trans(
                'branch',
                'Branch'
            )
        )}
                                </th>

                                <th>
                                    ${escapeHtml(
            trans(
                'usageNotes',
                'Notes'
            )
        )}
                                </th>

                            </tr>

                        </thead>

                        <tbody>
                            ${rows}
                        </tbody>

                    </table>

                </div>

            </div>
        `;
    }


    /**
     * Render usage history pagination.
     *
     * @param {object} pagination
     * @param {string} url
     * @param {string} serviceName
     *
     * @returns {string}
     */
    function renderUsageHistoryPagination(
        pagination,
        url,
        serviceName
    ) {
        const currentPage =
            Number(
                pagination?.current_page ??
                1
            );

        const lastPage =
            Number(
                pagination?.last_page ??
                1
            );

        if (lastPage <= 1) {
            return '';
        }

        const previousDisabled =
            currentPage <= 1;

        const nextDisabled =
            currentPage >= lastPage;

        return `
            <div
                class="flex items-center justify-between gap-3 mt-4 flex-wrap"
            >

                <button
                    type="button"
                    class="kt-btn kt-btn-sm kt-btn-light"
                    data-member-usage-history-page
                    data-url="${escapeHtml(
            url
        )}"
                    data-service-name="${escapeHtml(
            serviceName
        )}"
                    data-page="${currentPage - 1}"
                    ${
            previousDisabled
                ? 'disabled'
                : ''
        }
                >
                    <i class="ki-filled ki-left"></i>
                </button>

                <span
                    class="text-sm text-muted-foreground"
                >
                    ${escapeHtml(
            currentPage
        )}

                    /

                    ${escapeHtml(
            lastPage
        )}
                </span>

                <button
                    type="button"
                    class="kt-btn kt-btn-sm kt-btn-light"
                    data-member-usage-history-page
                    data-url="${escapeHtml(
            url
        )}"
                    data-service-name="${escapeHtml(
            serviceName
        )}"
                    data-page="${currentPage + 1}"
                    ${
            nextDisabled
                ? 'disabled'
                : ''
        }
                >
                    <i class="ki-filled ki-right"></i>
                </button>

            </div>
        `;
    }


    /**
     * Render usage history loading state.
     *
     * @returns {string}
     */
    function renderUsageHistoryLoading() {
        return `
            <div class="app-member-tab-loading">

                <span
                    class="app-member-tab-spinner"
                ></span>

                <span>
                    ${escapeHtml(
            trans(
                'loading',
                'Loading'
            )
        )}
                </span>

            </div>
        `;
    }


    /**
     * Load entitlement usage history.
     *
     * @param {string} url
     * @param {string} serviceName
     * @param {number} page
     */
    async function loadUsageHistory(
        url,
        serviceName,
        page = 1
    ) {
        if (
            !detailsModal ||
            !detailsModalTitle ||
            !detailsModalBody ||
            !url
        ) {
            return;
        }

        abortUsageHistoryRequest();

        const requestId =
            ++usageHistoryRequestId;

        const controller =
            new AbortController();

        usageHistoryController =
            controller;

        detailsModalTitle.textContent =
            `${serviceName} — ${trans(
                'usageHistory',
                'Usage History'
            )}`;

        detailsModalBody.innerHTML =
            renderUsageHistoryLoading();

        detailsModal.hidden =
            false;

        document.body.classList.add(
            'app-modal-open'
        );

        try {
            const result =
                await fetchUsageHistoryData(
                    url,
                    page,
                    controller.signal
                );

            if (
                requestId !==
                usageHistoryRequestId
            ) {
                return;
            }

            const items =
                Array.isArray(
                    result.data
                )
                    ? result.data
                    : [];

            detailsModalBody.innerHTML = `
                ${renderUsageHistoryTable(
                items
            )}

                ${renderUsageHistoryPagination(
                result.pagination,
                url,
                serviceName
            )}
            `;
        } catch (error) {
            if (
                error.name ===
                'AbortError'
            ) {
                return;
            }

            console.error(
                'Subscription entitlement usage history error:',
                error
            );

            if (
                requestId !==
                usageHistoryRequestId
            ) {
                return;
            }

            detailsModalBody.innerHTML = `
                <div class="table-empty">
                    ${escapeHtml(
                error.message ||
                trans(
                    'unableToLoadData',
                    'Unable to load data.'
                )
            )}
                </div>
            `;
        } finally {
            if (
                requestId ===
                usageHistoryRequestId
            ) {
                usageHistoryController =
                    null;
            }
        }
    }


    /*
    |--------------------------------------------------------------------------
    | Close Details Modal
    |--------------------------------------------------------------------------
    */

    /**
     * Close generic details modal.
     */
    function closeDetailsModal() {
        if (!detailsModal) {
            return;
        }

        abortUsageHistoryRequest();

        detailsModal.hidden =
            true;

        if (detailsModalTitle) {
            detailsModalTitle.textContent =
                '';
        }

        if (detailsModalBody) {
            detailsModalBody.innerHTML =
                '';
        }

        document.body.classList.remove(
            'app-modal-open'
        );
    }


    /*
    |--------------------------------------------------------------------------
    | Content Actions
    |--------------------------------------------------------------------------
    */

    content.addEventListener(
        'click',
        function (event) {
            /*
            |--------------------------------------------------------------------------
            | Subscription Consumption
            |--------------------------------------------------------------------------
            */

            const consumptionButton =
                event.target.closest(
                    '[data-member-subscription-consumption]'
                );

            if (consumptionButton) {
                const itemIndex =
                    Number(
                        consumptionButton
                            .dataset
                            .index
                    );

                if (
                    !Number.isInteger(
                        itemIndex
                    )
                ) {
                    return;
                }

                const state =
                    states.get(
                        'subscriptions'
                    );

                const subscription =
                    state?.items?.[
                        itemIndex
                        ];

                if (!subscription) {
                    return;
                }

                openSubscriptionConsumptionModal(
                    subscription
                );

                return;
            }


            /*
            |--------------------------------------------------------------------------
            | Payment Details
            |--------------------------------------------------------------------------
            */

            const paymentButton =
                event.target.closest(
                    '[data-member-payment-details]'
                );

            if (paymentButton) {
                const itemIndex =
                    Number(
                        paymentButton
                            .dataset
                            .index
                    );

                if (
                    !Number.isInteger(
                        itemIndex
                    )
                ) {
                    return;
                }

                const state =
                    states.get(
                        'payments'
                    );

                const item =
                    state?.items?.[
                        itemIndex
                        ];

                if (!item) {
                    return;
                }

                openPaymentDetailsModal(
                    item
                );

                return;
            }


            /*
            |--------------------------------------------------------------------------
            | Measurement Details
            |--------------------------------------------------------------------------
            */

            const measurementButton =
                event.target.closest(
                    '[data-member-measurement-details]'
                );

            if (!measurementButton) {
                return;
            }

            const itemIndex =
                Number(
                    measurementButton
                        .dataset
                        .index
                );

            if (
                !Number.isInteger(
                    itemIndex
                )
            ) {
                return;
            }

            const state =
                states.get(
                    'measurements'
                );

            const item =
                state?.items?.[
                    itemIndex
                    ];

            if (!item) {
                return;
            }

            openMeasurementDetailsModal(
                item
            );
        }
    );


    /*
    |--------------------------------------------------------------------------
    | Modal Events
    |--------------------------------------------------------------------------
    */

    detailsModal?.addEventListener(
        'click',
        function (event) {
            /*
            |--------------------------------------------------------------------------
            | Entitlement History
            |--------------------------------------------------------------------------
            */

            const entitlementHistoryButton =
                event.target.closest(
                    '[data-member-entitlement-history]'
                );

            if (entitlementHistoryButton) {
                const url =
                    entitlementHistoryButton
                        .dataset
                        .url;

                const serviceName =
                    entitlementHistoryButton
                        .dataset
                        .serviceName ||
                    trans(
                        'subscriptionConsumption',
                        'Consumption'
                    );

                if (!url) {
                    return;
                }

                loadUsageHistory(
                    url,
                    serviceName,
                    1
                );

                return;
            }


            /*
            |--------------------------------------------------------------------------
            | Usage History Pagination
            |--------------------------------------------------------------------------
            */

            const usagePageButton =
                event.target.closest(
                    '[data-member-usage-history-page]'
                );

            if (
                usagePageButton &&
                !usagePageButton.disabled
            ) {
                const page =
                    Number(
                        usagePageButton
                            .dataset
                            .page
                    );

                const url =
                    usagePageButton
                        .dataset
                        .url;

                const serviceName =
                    usagePageButton
                        .dataset
                        .serviceName ||
                    trans(
                        'subscriptionConsumption',
                        'Consumption'
                    );

                if (
                    !Number.isInteger(
                        page
                    ) ||
                    page < 1 ||
                    !url
                ) {
                    return;
                }

                loadUsageHistory(
                    url,
                    serviceName,
                    page
                );

                return;
            }


            /*
            |--------------------------------------------------------------------------
            | Close Modal
            |--------------------------------------------------------------------------
            */

            const closeButton =
                event.target.closest(
                    '[data-member-details-close]'
                );

            if (!closeButton) {
                return;
            }

            closeDetailsModal();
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

            if (
                !detailsModal ||
                detailsModal.hidden
            ) {
                return;
            }

            closeDetailsModal();
        }
    );


    /*
    |--------------------------------------------------------------------------
    | Cache
    |--------------------------------------------------------------------------
    */

    /**
     * Save current tab HTML.
     *
     * @param {string} tabName
     */
    function saveTabHtml(
        tabName
    ) {
        const state =
            states.get(
                tabName
            );

        if (!state) {
            return;
        }

        state.html =
            content.innerHTML;
    }


    /**
     * Invalidate tab cache.
     *
     * @param {string} tabName
     */
    function invalidateTabState(
        tabName
    ) {
        const state =
            states.get(
                tabName
            );

        if (!state) {
            return;
        }

        abortStateRequest(
            state
        );

        state.initialized =
            false;

        state.html =
            '';

        state.items =
            [];

        state.rowCount =
            0;

        state.nextCursor =
            null;

        state.hasMore =
            false;
    }


    /*
    |--------------------------------------------------------------------------
    | Overview
    |--------------------------------------------------------------------------
    */

    /**
     * Show overview tab.
     *
     * @param {boolean} updateUrl
     */
    function showOverview(
        updateUrl = true
    ) {
        if (
            activeTab !==
            'overview'
        ) {
            saveTabHtml(
                activeTab
            );

            abortStateRequest(
                states.get(
                    activeTab
                )
            );
        }

        activeTab =
            'overview';

        setActiveTab(
            'overview'
        );

        overviewPanel.hidden =
            false;

        ajaxPanel.hidden =
            true;

        if (updateUrl) {
            updateHash(
                'overview'
            );
        }

        refreshLoading();
    }


    /**
     * Show AJAX panel.
     */
    function showAjaxPanel() {
        overviewPanel.hidden =
            true;

        ajaxPanel.hidden =
            false;
    }


    /*
    |--------------------------------------------------------------------------
    | Error
    |--------------------------------------------------------------------------
    */

    /**
     * Render tab error.
     *
     * @param {string} message
     */
    function renderError(
        message
    ) {
        content.innerHTML = `
            <div class="app-member-tab-table-card">
                <div class="table-empty">
                    ${escapeHtml(
            message ||
            trans(
                'unableToLoadData',
                'Unable to load data.'
            )
        )}
                </div>
            </div>
        `;
    }


    /*
    |--------------------------------------------------------------------------
    | Initial Load
    |--------------------------------------------------------------------------
    */

    /**
     * Load first tab page.
     *
     * @param {string} tabName
     * @param {string} url
     * @param {boolean} updateUrl
     */
    async function loadInitialTab(
        tabName,
        url,
        updateUrl = true
    ) {
        if (
            activeTab !==
            'overview' &&
            activeTab !==
            tabName
        ) {
            saveTabHtml(
                activeTab
            );

            abortStateRequest(
                states.get(
                    activeTab
                )
            );
        }

        activeTab =
            tabName;

        setActiveTab(
            tabName
        );

        showAjaxPanel();

        if (updateUrl) {
            updateHash(
                tabName
            );
        }

        const state =
            getState(
                tabName,
                url
            );

        /*
        |--------------------------------------------------------------------------
        | Cached
        |--------------------------------------------------------------------------
        */

        if (
            state.initialized
        ) {
            content.innerHTML =
                state.html;

            refreshLoading();

            return;
        }

        /*
        |--------------------------------------------------------------------------
        | Request
        |--------------------------------------------------------------------------
        */

        abortStateRequest(
            state
        );

        content.innerHTML =
            '';

        state.loading =
            true;

        const requestId =
            ++state.requestId;

        const controller =
            new AbortController();

        state.controller =
            controller;

        refreshLoading();

        try {
            const result =
                await fetchTabData(
                    state.url,
                    null,
                    controller.signal
                );

            if (
                requestId !==
                state.requestId
            ) {
                return;
            }

            const items =
                Array.isArray(
                    result.data
                )
                    ? result.data
                    : [];

            state.items =
                items;

            state.rowCount =
                items.length;

            state.nextCursor =
                result.pagination
                    ?.next_cursor ??
                null;

            state.hasMore =
                Boolean(
                    result.pagination
                        ?.has_more
                );

            state.initialized =
                true;

            state.html =
                renderTable(
                    tabName,
                    items
                );

            if (
                activeTab ===
                tabName
            ) {
                content.innerHTML =
                    state.html;
            }
        } catch (error) {
            if (
                error.name ===
                'AbortError'
            ) {
                return;
            }

            console.error(
                'Member profile tab error:',
                error
            );

            if (
                activeTab ===
                tabName
            ) {
                renderError(
                    error.message
                );
            }
        } finally {
            if (
                requestId ===
                state.requestId
            ) {
                state.loading =
                    false;

                state.controller =
                    null;
            }

            refreshLoading();
        }
    }


    /*
    |--------------------------------------------------------------------------
    | Load More
    |--------------------------------------------------------------------------
    */

    /**
     * Load next cursor page.
     */
    async function loadMore() {
        if (
            activeTab ===
            'overview'
        ) {
            return;
        }

        const tabName =
            activeTab;

        const state =
            states.get(
                tabName
            );

        if (
            !state ||
            !state.initialized ||
            state.loading ||
            !state.hasMore ||
            !state.nextCursor ||
            !state.url
        ) {
            return;
        }

        const cursor =
            state.nextCursor;

        abortStateRequest(
            state
        );

        state.loading =
            true;

        const requestId =
            ++state.requestId;

        const controller =
            new AbortController();

        state.controller =
            controller;

        refreshLoading();

        try {
            const result =
                await fetchTabData(
                    state.url,
                    cursor,
                    controller.signal
                );

            if (
                requestId !==
                state.requestId
            ) {
                return;
            }

            const items =
                Array.isArray(
                    result.data
                )
                    ? result.data
                    : [];

            state.nextCursor =
                result.pagination
                    ?.next_cursor ??
                null;

            state.hasMore =
                Boolean(
                    result.pagination
                        ?.has_more
                );

            const oldRowCount =
                state.rowCount;

            const rows =
                renderRows(
                    tabName,
                    items,
                    oldRowCount + 1,
                    oldRowCount
                );

            state.items.push(
                ...items
            );

            state.rowCount +=
                items.length;

            if (
                activeTab ===
                tabName &&
                rows
            ) {
                const tableBody =
                    content.querySelector(
                        '[data-member-table-body]'
                    );

                if (tableBody) {
                    const emptyRow =
                        tableBody.querySelector(
                            '[data-empty-row]'
                        );

                    emptyRow?.remove();

                    tableBody.insertAdjacentHTML(
                        'beforeend',
                        rows
                    );

                    state.html =
                        content.innerHTML;
                }
            }
        } catch (error) {
            if (
                error.name ===
                'AbortError'
            ) {
                return;
            }

            console.error(
                'Member profile pagination error:',
                error
            );
        } finally {
            if (
                requestId ===
                state.requestId
            ) {
                state.loading =
                    false;

                state.controller =
                    null;
            }

            refreshLoading();
        }
    }


    /*
    |--------------------------------------------------------------------------
    | Body Composition Created Event
    |--------------------------------------------------------------------------
    */

    document.addEventListener(
        'member:body-composition-created',
        function () {
            const measurementsTab =
                tabs.find(
                    function (tab) {
                        return (
                            tab.dataset
                                .memberTab ===
                            'measurements'
                        );
                    }
                );

            if (!measurementsTab) {
                return;
            }

            const url =
                measurementsTab
                    .dataset
                    .url;

            if (!url) {
                return;
            }

            getState(
                'measurements',
                url
            );

            invalidateTabState(
                'measurements'
            );

            if (
                activeTab !==
                'measurements'
            ) {
                return;
            }

            loadInitialTab(
                'measurements',
                url,
                false
            );
        }
    );


    /*
    |--------------------------------------------------------------------------
    | Tab Click
    |--------------------------------------------------------------------------
    */

    tabs.forEach(
        function (tab) {
            tab.addEventListener(
                'click',
                function (event) {
                    event.preventDefault();

                    const tabName =
                        this.dataset
                            .memberTab;

                    if (!tabName) {
                        return;
                    }

                    if (
                        tabName ===
                        activeTab
                    ) {
                        return;
                    }

                    if (
                        tabName ===
                        'overview'
                    ) {
                        showOverview();

                        return;
                    }

                    const url =
                        this.dataset
                            .url;

                    if (!url) {
                        console.error(
                            `Missing data-url for member tab: ${tabName}`
                        );

                        return;
                    }

                    loadInitialTab(
                        tabName,
                        url
                    );
                }
            );
        }
    );


    /*
    |--------------------------------------------------------------------------
    | Infinite Scroll
    |--------------------------------------------------------------------------
    */

    const observer =
        new IntersectionObserver(
            function (entries) {
                const entry =
                    entries[0];

                if (
                    !entry ||
                    !entry.isIntersecting
                ) {
                    return;
                }

                loadMore();
            },
            {
                root:
                    null,

                rootMargin:
                    '300px 0px',

                threshold:
                    0,
            }
        );

    observer.observe(
        loadMoreTrigger
    );


    /*
    |--------------------------------------------------------------------------
    | Initial Hash
    |--------------------------------------------------------------------------
    */

    /**
     * Open tab from location hash.
     */
    function openInitialTabFromHash() {
        const tabName =
            window.location.hash
                .replace(
                    '#',
                    ''
                )
                .trim();

        if (
            !tabName ||
            tabName ===
            'overview'
        ) {
            return;
        }

        const tab =
            tabs.find(
                function (
                    currentTab
                ) {
                    return (
                        currentTab
                            .dataset
                            .memberTab ===
                        tabName
                    );
                }
            );

        if (!tab) {
            return;
        }

        const url =
            tab.dataset
                .url;

        if (!url) {
            return;
        }

        loadInitialTab(
            tabName,
            url,
            false
        );
    }

    openInitialTabFromHash();
});
