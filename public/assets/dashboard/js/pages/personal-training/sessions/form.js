document.addEventListener('DOMContentLoaded', () => {
    const config = window.ptSessionFormConfig;

    if (!config) {
        return;
    }

    const clientSelect = $('#member_pt_package_id');

    const trainerSelect = document.getElementById(
        'trainer_id'
    );

    const durationInput = document.getElementById(
        'duration_minutes'
    );


    /*
    |--------------------------------------------------------------------------
    | PT Client Result
    |--------------------------------------------------------------------------
    */

    const formatClientResult = (client) => {
        if (client.loading) {
            return client.text;
        }

        if (!client.id) {
            return client.text;
        }

        const wrapper = document.createElement('div');

        wrapper.className = 'app-member-option';


        /*
        |--------------------------------------------------------------------------
        | Member Name
        |--------------------------------------------------------------------------
        */

        const name = document.createElement('div');

        name.className = 'app-member-option-name';

        name.textContent =
            client.member_name
            || client.text
            || '';

        wrapper.appendChild(name);


        /*
        |--------------------------------------------------------------------------
        | Meta
        |--------------------------------------------------------------------------
        */

        const metaParts = [];

        if (client.member_code) {
            metaParts.push(
                client.member_code
            );
        }

        if (client.mobile) {
            metaParts.push(
                client.mobile
            );
        }

        if (client.package_name) {
            metaParts.push(
                client.package_name
            );
        }

        if (metaParts.length > 0) {
            const meta = document.createElement('div');

            meta.className =
                'app-member-option-meta';

            meta.textContent =
                metaParts.join(' • ');

            wrapper.appendChild(meta);
        }

        return wrapper;
    };


    /*
    |--------------------------------------------------------------------------
    | PT Client Selection
    |--------------------------------------------------------------------------
    */

    const formatClientSelection = (client) => {
        if (!client.id) {
            return client.text
                || config.clientPlaceholder;
        }


        /*
        |--------------------------------------------------------------------------
        | Ajax Result
        |--------------------------------------------------------------------------
        */

        if (
            client.member_name
            &&
            client.member_code
        ) {
            return `${client.member_name} — ${client.member_code}`;
        }


        /*
        |--------------------------------------------------------------------------
        | Preloaded Option
        |--------------------------------------------------------------------------
        */

        if (client.element) {
            const option = client.element;

            const memberName =
                option.dataset.memberName;

            const memberCode =
                option.dataset.memberCode;

            if (
                memberName
                &&
                memberCode
            ) {
                return `${memberName} — ${memberCode}`;
            }
        }

        return client.text || '';
    };


    /*
    |--------------------------------------------------------------------------
    | Initialize PT Client Select2
    |--------------------------------------------------------------------------
    */

    const initializeClientSelect = () => {
        if (!clientSelect.length) {
            return;
        }

        clientSelect.select2({
            width: '100%',

            dir: config.direction,

            placeholder:
            config.clientPlaceholder,

            allowClear: true,

            minimumInputLength: 0,

            selectionCssClass:
                'app-member-select2-selection',

            dropdownCssClass:
                'app-member-select2-dropdown',

            ajax: {
                url: config.clientOptionsUrl,

                dataType: 'json',

                delay: 300,

                data(params) {
                    return {
                        q: params.term || '',
                        page: params.page || 1,
                        per_page: 20,
                    };
                },

                processResults(data) {
                    return {
                        results:
                            data.results || [],

                        pagination: {
                            more:
                                data.pagination?.more
                                || false,
                        },
                    };
                },

                cache: true,
            },

            templateResult:
            formatClientResult,

            templateSelection:
            formatClientSelection,
        });


        /*
        |--------------------------------------------------------------------------
        | Search Placeholder
        |--------------------------------------------------------------------------
        */

        clientSelect.on(
            'select2:open',
            () => {
                const searchInput =
                    document.querySelector(
                        '.app-member-select2-dropdown .select2-search__field'
                    );

                if (searchInput) {
                    searchInput.placeholder =
                        config.clientSearchPlaceholder
                        || '';
                }
            }
        );
    };


    /*
    |--------------------------------------------------------------------------
    | Set Trainer
    |--------------------------------------------------------------------------
    */

    const setTrainer = (
        trainerId,
        preserveExisting = false
    ) => {
        if (!trainerSelect) {
            return;
        }

        if (
            preserveExisting
            &&
            trainerSelect.value
        ) {
            return;
        }

        trainerSelect.value =
            trainerId
                ? String(trainerId)
                : '';

        trainerSelect.dispatchEvent(
            new Event('change')
        );
    };


    /*
    |--------------------------------------------------------------------------
    | Set Duration
    |--------------------------------------------------------------------------
    */

    const setDuration = (
        durationMinutes,
        preserveExisting = false
    ) => {
        if (!durationInput) {
            return;
        }

        if (
            preserveExisting
            &&
            durationInput.value
        ) {
            return;
        }

        durationInput.value =
            durationMinutes
                ? String(durationMinutes)
                : '';
    };


    /*
    |--------------------------------------------------------------------------
    | Apply Subscription Data
    |--------------------------------------------------------------------------
    */

    const applySubscriptionData = (
        subscription,
        preserveExisting = false
    ) => {
        if (!subscription) {
            return;
        }


        /*
        |--------------------------------------------------------------------------
        | Trainer
        |--------------------------------------------------------------------------
        */

        const trainerId =
            subscription.trainer_id
            || subscription.element?.dataset.trainerId
            || null;

        setTrainer(
            trainerId,
            preserveExisting
        );


        /*
        |--------------------------------------------------------------------------
        | Duration
        |--------------------------------------------------------------------------
        */

        const durationMinutes =
            subscription.session_duration_minutes
            || subscription.element?.dataset.duration
            || null;

        setDuration(
            durationMinutes,
            preserveExisting
        );
    };


    /*
    |--------------------------------------------------------------------------
    | PT Client Selected
    |--------------------------------------------------------------------------
    */

    if (clientSelect.length) {
        clientSelect.on(
            'select2:select',
            (event) => {
                /*
                 * A newly selected subscription should replace
                 * trainer and duration with its package defaults.
                 */
                applySubscriptionData(
                    event.params.data,
                    false
                );
            }
        );


        /*
        |--------------------------------------------------------------------------
        | PT Client Cleared
        |--------------------------------------------------------------------------
        */

        clientSelect.on(
            'select2:clear',
            () => {
                setTrainer(
                    null,
                    false
                );

                setDuration(
                    null,
                    false
                );
            }
        );
    }


    /*
    |--------------------------------------------------------------------------
    | Initial Subscription
    |--------------------------------------------------------------------------
    */

    const applyInitialSubscription = () => {
        if (!clientSelect.length) {
            return;
        }

        const selectedOption =
            clientSelect.find(
                'option:selected'
            )[0];

        if (
            !selectedOption
            ||
            !selectedOption.value
        ) {
            return;
        }

        /*
         * Preserve old trainer/duration values after validation errors.
         * If they are empty, package defaults will be applied.
         */
        applySubscriptionData(
            {
                element: selectedOption,
            },
            true
        );
    };


    /*
    |--------------------------------------------------------------------------
    | Initial State
    |--------------------------------------------------------------------------
    */

    initializeClientSelect();

    applyInitialSubscription();
});
