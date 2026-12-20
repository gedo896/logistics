document.addEventListener('DOMContentLoaded', () => {
    const config = window.ptScheduleConfig;

    if (!config) {
        return;
    }

    const calendarElement = document.getElementById(
        'pt_schedule_calendar'
    );

    const trainerSelect = document.getElementById(
        'trainer_employee_id'
    );

    if (!calendarElement) {
        return;
    }


    /*
    |--------------------------------------------------------------------------
    | Calendar
    |--------------------------------------------------------------------------
    */

    const calendar = new FullCalendar.Calendar(
        calendarElement,
        {
            locale: config.locale,

            direction: config.direction,

            initialView: 'timeGridWeek',

            firstDay: 6,

            nowIndicator: true,

            allDaySlot: false,

            slotMinTime: '06:00:00',

            slotMaxTime: '24:00:00',

            slotDuration: '00:30:00',

            slotLabelInterval: '01:00:00',

            height: 'auto',

            expandRows: true,

            stickyHeaderDates: true,

            dayMaxEvents: true,

            eventDisplay: 'block',

            headerToolbar: {
                start: 'prev,next today',
                center: 'title',
                end: 'dayGridMonth,timeGridWeek,timeGridDay',
            },

            buttonText: {
                today: config.todayText,
                month: config.monthText,
                week: config.weekText,
                day: config.dayText,
            },


            /*
            |--------------------------------------------------------------------------
            | Events
            |--------------------------------------------------------------------------
            */

            events(info, successCallback, failureCallback) {
                const url = new URL(
                    config.eventsUrl,
                    window.location.origin
                );

                url.searchParams.set(
                    'start',
                    info.startStr
                );

                url.searchParams.set(
                    'end',
                    info.endStr
                );

                if (trainerSelect?.value) {
                    url.searchParams.set(
                        'trainer_employee_id',
                        trainerSelect.value
                    );
                }

                fetch(
                    url.toString(),
                    {
                        headers: {
                            Accept: 'application/json',
                        },
                    }
                )
                    .then((response) => {
                        if (!response.ok) {
                            throw new Error(
                                'Failed to load PT schedule events.'
                            );
                        }

                        return response.json();
                    })
                    .then(successCallback)
                    .catch(failureCallback);
            },


            /*
            |--------------------------------------------------------------------------
            | Event Content
            |--------------------------------------------------------------------------
            */

            eventContent(info) {
                const properties =
                    info.event.extendedProps;

                const wrapper =
                    document.createElement('div');

                wrapper.className =
                    'pt-calendar-event-content';


                const member =
                    document.createElement('strong');

                member.className =
                    'pt-calendar-event-member';

                member.textContent =
                    properties.member_name || '—';


                const trainer =
                    document.createElement('span');

                trainer.className =
                    'pt-calendar-event-trainer';

                trainer.textContent =
                    properties.trainer_name || '—';


                wrapper.appendChild(member);
                wrapper.appendChild(trainer);

                return {
                    domNodes: [
                        wrapper,
                    ],
                };
            },


            /*
            |--------------------------------------------------------------------------
            | Date Click
            |--------------------------------------------------------------------------
            */

            dateClick(info) {
                const date = new Date(
                    info.date
                );

                const year =
                    date.getFullYear();

                const month =
                    String(
                        date.getMonth() + 1
                    ).padStart(2, '0');

                const day =
                    String(
                        date.getDate()
                    ).padStart(2, '0');

                const hours =
                    String(
                        date.getHours()
                    ).padStart(2, '0');

                const minutes =
                    String(
                        date.getMinutes()
                    ).padStart(2, '0');

                const url = new URL(
                    config.createUrl,
                    window.location.origin
                );

                url.searchParams.set(
                    'session_date',
                    `${year}-${month}-${day}`
                );

                url.searchParams.set(
                    'start_time',
                    `${hours}:${minutes}`
                );

                if (trainerSelect?.value) {
                    url.searchParams.set(
                        'trainer_employee_id',
                        trainerSelect.value
                    );
                }

                window.location.href =
                    url.toString();
            },


            /*
            |--------------------------------------------------------------------------
            | Event Click
            |--------------------------------------------------------------------------
            */

            eventClick(info) {
                info.jsEvent.preventDefault();

                if (info.event.url) {
                    window.location.href =
                        info.event.url;
                }
            },
        }
    );


    /*
    |--------------------------------------------------------------------------
    | Trainer Filter
    |--------------------------------------------------------------------------
    */

    if (trainerSelect) {
        trainerSelect.addEventListener(
            'change',
            () => {
                calendar.refetchEvents();
            }
        );
    }


    /*
    |--------------------------------------------------------------------------
    | Initial State
    |--------------------------------------------------------------------------
    */

    calendar.render();
});
