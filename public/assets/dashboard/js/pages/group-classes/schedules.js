document.addEventListener('DOMContentLoaded', function() {
    const scheduleRows =
        document.getElementById('schedule_rows');

    const scheduleRowTemplate =
        document.getElementById('schedule_row_template');

    const addScheduleRowButton =
        document.getElementById('add_schedule_row');


    if (
        !scheduleRows ||
        !scheduleRowTemplate ||
        !addScheduleRowButton
    ) {
        return;
    }


    let nextScheduleIndex =
        Array.from(
            scheduleRows.querySelectorAll(
                '[data-schedule-row]'
            )
        ).reduce(
            function(maxIndex, row) {
                const index =
                    Number(
                        row.dataset.scheduleIndex
                    );

                return Math.max(
                    maxIndex,
                    Number.isNaN(index) ?
                        -1 :
                        index
                );
            },
            -1
        ) + 1;


    function getScheduleRows() {
        return Array.from(
            scheduleRows.querySelectorAll(
                '[data-schedule-row]'
            )
        );
    }


    function updateRemoveButtons() {
        const rows =
            getScheduleRows();

        rows.forEach(
            function(row) {
                const removeButton =
                    row.querySelector(
                        '[data-remove-schedule-row]'
                    );

                if (!removeButton) {
                    return;
                }

                removeButton.disabled =
                    rows.length <= 1;
            }
        );
    }


    function updateAvailableDays() {
        const selects =
            Array.from(
                scheduleRows.querySelectorAll(
                    '.schedule-day-select'
                )
            );

        const selectedDays =
            selects
                .map(
                    function(select) {
                        return select.value;
                    }
                )
                .filter(
                    function(value) {
                        return value !== '';
                    }
                );

        selects.forEach(
            function(select) {
                Array.from(
                    select.options
                ).forEach(
                    function(option) {
                        if (!option.value) {
                            return;
                        }

                        option.disabled =
                            option.value !== select.value &&
                            selectedDays.includes(
                                option.value
                            );
                    }
                );
            }
        );
    }


    function updateAddButton() {
        const rows =
            getScheduleRows();

        const dayOptions =
            scheduleRowTemplate.content.querySelectorAll(
                '.schedule-day-select option:not([value=""])'
            );

        addScheduleRowButton.disabled =
            rows.length >= dayOptions.length;
    }


    function updateScheduleRows() {
        updateRemoveButtons();
        updateAvailableDays();
        updateAddButton();
    }


    function addScheduleRow() {
        const html =
            scheduleRowTemplate.innerHTML.replaceAll(
                '__INDEX__',
                nextScheduleIndex
            );

        const wrapper =
            document.createElement('div');

        wrapper.innerHTML =
            html.trim();

        const row =
            wrapper.firstElementChild;

        if (!row) {
            return;
        }

        scheduleRows.appendChild(
            row
        );

        nextScheduleIndex++;

        updateScheduleRows();
    }


    addScheduleRowButton.addEventListener(
        'click',
        function() {
            addScheduleRow();
        }
    );


    scheduleRows.addEventListener(
        'change',
        function(event) {
            if (
                event.target.classList.contains(
                    'schedule-day-select'
                )
            ) {
                updateAvailableDays();
            }
        }
    );


    scheduleRows.addEventListener(
        'click',
        function(event) {
            const removeButton =
                event.target.closest(
                    '[data-remove-schedule-row]'
                );

            if (!removeButton) {
                return;
            }

            const rows =
                getScheduleRows();

            if (rows.length <= 1) {
                return;
            }

            const row =
                removeButton.closest(
                    '[data-schedule-row]'
                );

            if (!row) {
                return;
            }

            row.remove();

            updateScheduleRows();
        }
    );


    updateScheduleRows();
});
