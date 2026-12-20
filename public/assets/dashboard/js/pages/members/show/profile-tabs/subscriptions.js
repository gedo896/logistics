/*
|--------------------------------------------------------------------------
| Member Profile Tabs - Subscriptions
|--------------------------------------------------------------------------
|
| Responsibilities:
| - Membership subscriptions table
| - Subscription row actions
| - Subscription consumption modal
| - Entitlement usage summary
| - Entitlement usage history
| - Usage history pagination
|
|--------------------------------------------------------------------------
*/

(function () {
    'use strict';

    const tabs =
        window.MemberProfileTabs;

    if (!tabs) {
        return;
    }

    const trans =
        tabs.trans;

    const escapeHtml =
        tabs.escapeHtml;

    const renderStatusBadge =
        tabs.renderStatusBadge;

    const getStatusLabel =
        tabs.getStatusLabel;

    const renderDetailItem =
        tabs.renderDetailItem;

    let usageHistoryController =
        null;

    let usageHistoryRequestId =
        0;


    /*
    |--------------------------------------------------------------------------
    | Actions
    |--------------------------------------------------------------------------
    */

    /**
     * Render subscription actions.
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


    /*
    |--------------------------------------------------------------------------
    | Subscription Row
    |--------------------------------------------------------------------------
    */

    /**
     * Render subscription row.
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
    | Entitlement Helpers
    |--------------------------------------------------------------------------
    */

    /**
     * Calculate entitlement percentage.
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
     * Render one entitlement.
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
                            class="
                                kt-badge
                                kt-badge-sm
                                kt-badge-outline
                                ${
                    entitlement?.is_exhausted
                        ? 'kt-badge-danger'
                        : 'kt-badge-primary'
                }
                            "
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
                    entitlement
                        .usage_history_url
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
                class="
                    flex
                    flex-col
                    gap-2
                    py-3
                    border-b
                    border-gray-200
                    last:border-b-0
                "
            >

                <div
                    class="
                        flex
                        items-center
                        justify-between
                        gap-3
                        flex-wrap
                    "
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
     * Render entitlements.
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


    /*
    |--------------------------------------------------------------------------
    | Consumption
    |--------------------------------------------------------------------------
    */

    /**
     * Render subscription consumption.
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
            subscription
                ?.subscription_number
        )}

                    ${renderDetailItem(
            trans(
                'membershipPlan',
                'Membership Plan'
            ),
            subscription
                ?.plan_name
        )}

                    ${renderDetailItem(
            trans(
                'startDate',
                'Start Date'
            ),
            subscription
                ?.start_date,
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
            subscription
                ?.end_date,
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
                subscription
                    ?.status
            )
        )}

                </div>


                <div>

                    <div class="flex items-center gap-2 mb-3">

                        <i class="ki-filled ki-chart-line-up text-primary"></i>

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
        abortUsageHistoryRequest();

        tabs.openDetailsModal(
            trans(
                'subscriptionConsumption',
                'Consumption'
            ),
            renderSubscriptionConsumption(
                subscription
            )
        );
    }


    /*
    |--------------------------------------------------------------------------
    | Usage History Request
    |--------------------------------------------------------------------------
    */

    /**
     * Abort usage history request.
     */
    function abortUsageHistoryRequest() {
        if (
            usageHistoryController
        ) {
            usageHistoryController
                .abort();
        }

        usageHistoryController =
            null;

        usageHistoryRequestId++;
    }


    /**
     * Fetch usage history.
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
        return tabs.fetchJson(
            tabs.buildPageRequestUrl(
                url,
                page
            ),
            signal
        );
    }


    /*
    |--------------------------------------------------------------------------
    | Usage History Rendering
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
                class="
                    kt-badge
                    kt-badge-sm
                    kt-badge-outline
                    ${badgeClass}
                "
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
            usage
                ?.attendance_session_id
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
     * Render usage history table.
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
                            usage
                                ?.branch
                                ?.name ||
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

                <div class="app-member-tab-table-responsive">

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
                pagination
                    ?.current_page ??
                1
            );

        const lastPage =
            Number(
                pagination
                    ?.last_page ??
                1
            );

        if (
            lastPage <= 1
        ) {
            return '';
        }

        const previousDisabled =
            currentPage <= 1;

        const nextDisabled =
            currentPage >=
            lastPage;

        return `
            <div
                class="
                    flex
                    items-center
                    justify-between
                    gap-3
                    mt-4
                    flex-wrap
                "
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

                <span class="text-sm text-muted-foreground">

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
     * Render loading.
     *
     * @returns {string}
     */
    function renderUsageHistoryLoading() {
        return `
            <div class="app-member-tab-loading">

                <span class="app-member-tab-spinner"></span>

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
     * Load usage history.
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
        if (!url) {
            return;
        }

        abortUsageHistoryRequest();

        const requestId =
            ++usageHistoryRequestId;

        const controller =
            new AbortController();

        usageHistoryController =
            controller;

        tabs.openDetailsModal(
            `${serviceName} — ${trans(
                'usageHistory',
                'Usage History'
            )}`,
            renderUsageHistoryLoading()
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

            const modal =
                tabs.getDetailsModal();

            if (!modal.body) {
                return;
            }

            modal.body.innerHTML = `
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

            const modal =
                tabs.getDetailsModal();

            if (!modal.body) {
                return;
            }

            modal.body.innerHTML = `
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
    | Content Click
    |--------------------------------------------------------------------------
    */

    /**
     * Handle subscription tab click.
     *
     * @param {MouseEvent} event
     * @param {object} state
     */
    function handleContentClick(
        event,
        state
    ) {
        const button =
            event.target.closest(
                '[data-member-subscription-consumption]'
            );

        if (!button) {
            return;
        }

        const itemIndex =
            Number(
                button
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
    }


    /*
    |--------------------------------------------------------------------------
    | Modal Click
    |--------------------------------------------------------------------------
    */

    /**
     * Handle subscription modal actions.
     *
     * @param {MouseEvent} event
     */
    function handleModalClick(
        event
    ) {
        const modal =
            tabs.getDetailsModal()
                .modal;

        if (
            !modal ||
            !modal.contains(
                event.target
            )
        ) {
            return;
        }

        const historyButton =
            event.target.closest(
                '[data-member-entitlement-history]'
            );

        if (historyButton) {
            const url =
                historyButton
                    .dataset
                    .url;

            const serviceName =
                historyButton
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

        const pageButton =
            event.target.closest(
                '[data-member-usage-history-page]'
            );

        if (
            !pageButton ||
            pageButton.disabled
        ) {
            return;
        }

        const page =
            Number(
                pageButton
                    .dataset
                    .page
            );

        const url =
            pageButton
                .dataset
                .url;

        const serviceName =
            pageButton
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
    }


    /*
    |--------------------------------------------------------------------------
    | Register
    |--------------------------------------------------------------------------
    */

    tabs.registerTab(
        'subscriptions',
        {
            columns: [
                {
                    label:
                        '#',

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

            renderRow:
            renderSubscriptionRow,

            onContentClick:
            handleContentClick,
        }
    );


    /*
    |--------------------------------------------------------------------------
    | Global Events
    |--------------------------------------------------------------------------
    */

    document.addEventListener(
        'click',
        handleModalClick
    );

    document.addEventListener(
        'member:details-modal-closing',
        abortUsageHistoryRequest
    );
})();
