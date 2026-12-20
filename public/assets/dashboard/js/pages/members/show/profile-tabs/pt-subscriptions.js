/*
|--------------------------------------------------------------------------
| Member Profile Tabs - PT Subscriptions
|--------------------------------------------------------------------------
|
| Responsibilities:
| - PT subscriptions table
| - PT subscription row rendering
| - PT details action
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


    /*
    |--------------------------------------------------------------------------
    | Actions
    |--------------------------------------------------------------------------
    */

    /**
     * Render PT subscription actions.
     *
     * @param {object} item
     *
     * @returns {string}
     */
    function renderPtSubscriptionActions(
        item
    ) {
        if (!item?.show_url) {
            return '-';
        }

        return `
            <div class="table-actions">

                <a
                    href="${escapeHtml(
            item.show_url
        )}"
                    class="table-action table-action-view"
                    title="${escapeHtml(
            trans(
                'viewPtSubscriptionDetails',
                'View PT Subscription Details'
            )
        )}"
                >
                    <i class="ki-filled ki-eye"></i>
                </a>

            </div>
        `;
    }


    /*
    |--------------------------------------------------------------------------
    | Row
    |--------------------------------------------------------------------------
    */

    /**
     * Render PT subscription row.
     *
     * @param {object} item
     * @param {number} index
     *
     * @returns {string}
     */
    function renderPtSubscriptionRow(
        item,
        index
    ) {
        const sessionsCount =
            item.sessions_count ??
            item.total_sessions ??
            0;

        const durationValue =
            item.session_duration_minutes ??
            item.session_duration ??
            null;

        const duration =
            durationValue === null ||
            durationValue === undefined ||
            durationValue === ''
                ? '-'
                : `${durationValue} ${trans(
                    'minutes',
                    'min'
                )}`;

        const amount =
            item.final_price ??
            item.price ??
            item.amount ??
            '0.00';

        return `
            <tr>

                <td class="table-cell-center">
                    ${index}
                </td>

                <td>
                    ${escapeHtml(
            item.package_name ||
            item.name ||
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
                    ${escapeHtml(
            sessionsCount
        )}
                </td>

                <td class="table-cell-center">
                    ${escapeHtml(
            duration
        )}
                </td>

                <td class="table-cell-center">
                    ${renderStatusBadge(
            item.status
        )}
                </td>

                <td dir="ltr">
                    ${escapeHtml(
            amount
        )}

                    ${escapeHtml(
            item.currency ||
            ''
        )}
                </td>

                <td class="table-cell-center">
                    ${renderPtSubscriptionActions(
            item
        )}
                </td>

            </tr>
        `;
    }


    /*
    |--------------------------------------------------------------------------
    | Register
    |--------------------------------------------------------------------------
    */

    tabs.registerTab(
        'pt-subscriptions',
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
                            'ptPackage',
                            'PT Package'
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
                            'totalSessions',
                            'Total Sessions'
                        ),

                    className:
                        'table-cell-center',
                },
                {
                    label:
                        trans(
                            'sessionDuration',
                            'Session Duration'
                        ),

                    className:
                        'table-cell-center',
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
            renderPtSubscriptionRow,
        }
    );
})();
