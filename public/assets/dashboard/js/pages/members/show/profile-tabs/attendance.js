/*
|--------------------------------------------------------------------------
| Member Profile Tabs - Attendance
|--------------------------------------------------------------------------
|
| Responsibilities:
| - Attendance table
| - Attendance row rendering
| - Attendance activity / service
| - PT booking indicator
|
|--------------------------------------------------------------------------
*/

(function () {
    'use strict';

    const tabs = window.MemberProfileTabs;

    if (!tabs) {
        return;
    }

    const trans = tabs.trans;
    const escapeHtml = tabs.escapeHtml;
    const renderStatusBadge = tabs.renderStatusBadge;

    /*
    |--------------------------------------------------------------------------
    | Attendance Activity
    |--------------------------------------------------------------------------
    */

    function renderAttendanceActivity(item) {

        const serviceName = item.service_name ||
            item.service?.name ||
            item.activity_name ||
            null;

        const isPtBooking = Boolean(
            item.is_pt_booking ??
            item.pt_session_id ??
            item.pt_session
        );

        if (!serviceName) {
            return `
                <span class="text-secondary-foreground">
                    —
                </span>
            `;
        }

        return `
            <div class="flex flex-col gap-1">

                <span class="font-medium text-foreground">
                    ${escapeHtml(serviceName)}
                </span>

                ${isPtBooking ? `
                    <span class="kt-badge kt-badge-outline kt-badge-primary w-fit">
                        ${escapeHtml(
            trans(
                'personalTrainingBooking',
                'PT Booking'
            )
        )}
                    </span>
                ` : ''}

            </div>
        `;
    }

    /*
    |--------------------------------------------------------------------------
    | Render Attendance Row
    |--------------------------------------------------------------------------
    */

    /**
     * @param {object} item
     * @param {number} index
     * @returns {string}
     */
    function renderAttendanceRow(item, index) {

        return `
            <tr>

                <td class="table-cell-center">
                    ${index}
                </td>

                <td dir="ltr">
                    ${escapeHtml(item.date || '-')}
                </td>

                <!-- Activity / Service -->
                <td>
                    ${renderAttendanceActivity(item)}
                </td>

                <td dir="ltr">
                    ${escapeHtml(item.check_in || '-')}
                </td>

                <td dir="ltr">
                    ${escapeHtml(item.check_out || '-')}
                </td>

                <td>
                    ${escapeHtml(item.duration_minutes ?? 0)}
                    ${escapeHtml(trans('minutes', 'min'))}
                </td>

                <td>
                    ${escapeHtml(item.branch || '-')}
                </td>

                <td class="table-cell-center">
                    ${renderStatusBadge(item.status)}
                </td>

            </tr>
        `;
    }

    /*
    |--------------------------------------------------------------------------
    | Register Attendance Tab
    |--------------------------------------------------------------------------
    */

    tabs.registerTab('attendance', {

        columns: [
            {
                label: '#',
                className: 'table-cell-center',
            },
            {
                label: trans('date', 'Date'),
            },
            {
                label: trans(
                    'attendanceService',
                    'Activity / Service'
                ),
            },
            {
                label: trans('checkIn', 'Check In'),
            },
            {
                label: trans('checkOut', 'Check Out'),
            },
            {
                label: trans('duration', 'Duration'),
            },
            {
                label: trans('branch', 'Branch'),
            },
            {
                label: trans('status', 'Status'),
                className: 'table-cell-center',
            },
        ],

        renderRow: renderAttendanceRow,
    });

})();
