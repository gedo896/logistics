/*
|--------------------------------------------------------------------------
| Member Profile Tabs - Payments
|--------------------------------------------------------------------------
|
| Responsibilities:
| - Payments table
| - Payment row rendering
| - Payment quick details modal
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


    /*
    |--------------------------------------------------------------------------
    | Actions
    |--------------------------------------------------------------------------
    */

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


    /*
    |--------------------------------------------------------------------------
    | Row
    |--------------------------------------------------------------------------
    */

    /**
     * Render payment row.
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
    | Details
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
            }`
                .trim();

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
     * Open payment details.
     *
     * @param {object} item
     */
    function openPaymentDetailsModal(
        item
    ) {
        tabs.openDetailsModal(
            trans(
                'paymentDetails',
                'Payment Details'
            ),
            renderPaymentDetails(
                item
            )
        );
    }


    /*
    |--------------------------------------------------------------------------
    | Content Click
    |--------------------------------------------------------------------------
    */

    /**
     * Handle payment table click.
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
                '[data-member-payment-details]'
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
    }


    /*
    |--------------------------------------------------------------------------
    | Register
    |--------------------------------------------------------------------------
    */

    tabs.registerTab(
        'payments',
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

            renderRow:
            renderPaymentRow,

            onContentClick:
            handleContentClick,
        }
    );
})();
