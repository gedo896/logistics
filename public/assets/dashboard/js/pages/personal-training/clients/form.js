document.addEventListener('DOMContentLoaded', () => {
    const config = window.ptClientFormConfig;

    if (!config) {
        return;
    }

    const memberSelect = $('#member_id');

    const packageSelect =
        document.getElementById('pt_package_id');

    const startDateInput =
        document.getElementById('start_date');

    const packagePreview =
        document.getElementById('pt_package_preview');

    const calculatedEndDate =
        document.getElementById('calculated_end_date');


    /*
    |--------------------------------------------------------------------------
    | Member Result Template
    |--------------------------------------------------------------------------
    */

    const formatMemberResult = (member) => {
        if (member.loading) {
            return member.text;
        }

        if (!member.id) {
            return member.text;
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
            member.name
            || member.text
            || '';

        wrapper.appendChild(name);


        /*
        |--------------------------------------------------------------------------
        | Member Meta
        |--------------------------------------------------------------------------
        */

        const metaParts = [];

        if (member.member_code) {
            metaParts.push(
                member.member_code
            );
        }

        if (member.mobile) {
            metaParts.push(
                member.mobile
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
    | Member Selection Template
    |--------------------------------------------------------------------------
    */

    const formatMemberSelection = (member) => {
        if (!member.id) {
            return member.text
                || config.memberPlaceholder;
        }

        if (
            member.name
            &&
            member.member_code
        ) {
            return `${member.name} — ${member.member_code}`;
        }

        return member.text
            || member.name
            || '';
    };


    /*
    |--------------------------------------------------------------------------
    | Initialize Member Select2
    |--------------------------------------------------------------------------
    */

    const initializeMemberSelect = () => {
        if (!memberSelect.length) {
            return;
        }

        memberSelect.select2({
            width: '100%',

            direction: config.direction,

            placeholder:
            config.memberPlaceholder,

            allowClear: true,

            minimumInputLength: 0,

            selectionCssClass:
                'app-member-select2-selection',

            dropdownCssClass:
                'app-member-select2-dropdown',

            ajax: {
                url: config.memberOptionsUrl,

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
            formatMemberResult,

            templateSelection:
            formatMemberSelection,
        });


        /*
        |--------------------------------------------------------------------------
        | Search Placeholder
        |--------------------------------------------------------------------------
        */

        memberSelect.on(
            'select2:open',
            () => {
                const searchInput =
                    document.querySelector(
                        '.app-member-select2-dropdown .select2-search__field'
                    );

                if (searchInput) {
                    searchInput.placeholder =
                        config.memberSearchPlaceholder
                        || '';
                }
            }
        );
    };


    /*
    |--------------------------------------------------------------------------
    | Calculate Package End Date
    |--------------------------------------------------------------------------
    */

    const updateEndDate = () => {
        if (
            !packageSelect
            ||
            !startDateInput
            ||
            !calculatedEndDate
        ) {
            return;
        }

        const selectedOption =
            packageSelect.options[
                packageSelect.selectedIndex
                ];

        if (
            !selectedOption
            ||
            !selectedOption.value
            ||
            !startDateInput.value
        ) {
            calculatedEndDate.value = '—';

            return;
        }

        const validityDays = Number(
            selectedOption.dataset.validity
            || 0
        );

        if (
            !Number.isFinite(validityDays)
            ||
            validityDays < 1
        ) {
            calculatedEndDate.value = '—';

            return;
        }

        const dateParts =
            startDateInput.value
                .split('-')
                .map(Number);

        if (
            dateParts.length !== 3
            ||
            dateParts.some(
                (part) => !Number.isFinite(part)
            )
        ) {
            calculatedEndDate.value = '—';

            return;
        }

        const [
            year,
            month,
            day,
        ] = dateParts;

        const date = new Date(
            year,
            month - 1,
            day
        );

        /*
         * Start date counts as day one.
         *
         * Example:
         * start date     = 2026-09-01
         * validity days  = 30
         * end date       = 2026-09-30
         */
        date.setDate(
            date.getDate()
            + validityDays
            - 1
        );

        const resultYear =
            date.getFullYear();

        const resultMonth =
            String(
                date.getMonth() + 1
            ).padStart(
                2,
                '0'
            );

        const resultDay =
            String(
                date.getDate()
            ).padStart(
                2,
                '0'
            );

        calculatedEndDate.value =
            `${resultYear}-${resultMonth}-${resultDay}`;
    };


    /*
    |--------------------------------------------------------------------------
    | Package Preview
    |--------------------------------------------------------------------------
    */

    const updatePackagePreview = () => {
        if (
            !packageSelect
            ||
            !packagePreview
        ) {
            return;
        }

        const selectedOption =
            packageSelect.options[
                packageSelect.selectedIndex
                ];

        if (
            !selectedOption
            ||
            !selectedOption.value
        ) {
            packagePreview.classList.add(
                'hidden'
            );

            if (calculatedEndDate) {
                calculatedEndDate.value = '—';
            }

            return;
        }

        const sessionsElement =
            document.getElementById(
                'package_preview_sessions'
            );

        const durationElement =
            document.getElementById(
                'package_preview_duration'
            );

        const validityElement =
            document.getElementById(
                'package_preview_validity'
            );

        const priceElement =
            document.getElementById(
                'package_preview_price'
            );

        const currencyElement =
            document.getElementById(
                'package_preview_currency'
            );


        /*
        |--------------------------------------------------------------------------
        | Sessions
        |--------------------------------------------------------------------------
        */

        if (sessionsElement) {
            sessionsElement.textContent =
                selectedOption.dataset.sessions
                || '—';
        }


        /*
        |--------------------------------------------------------------------------
        | Duration
        |--------------------------------------------------------------------------
        */

        if (durationElement) {
            durationElement.textContent =
                selectedOption.dataset.duration
                || '—';
        }


        /*
        |--------------------------------------------------------------------------
        | Validity
        |--------------------------------------------------------------------------
        */

        if (validityElement) {
            validityElement.textContent =
                selectedOption.dataset.validity
                || '—';
        }


        /*
        |--------------------------------------------------------------------------
        | Price
        |--------------------------------------------------------------------------
        */

        if (priceElement) {
            priceElement.textContent =
                selectedOption.dataset.price
                || '—';
        }

        if (currencyElement) {
            currencyElement.textContent =
                selectedOption.dataset.currency
                || '';
        }


        /*
        |--------------------------------------------------------------------------
        | Show Preview
        |--------------------------------------------------------------------------
        */

        packagePreview.classList.remove(
            'hidden'
        );

        updateEndDate();
    };


    /*
    |--------------------------------------------------------------------------
    | Events
    |--------------------------------------------------------------------------
    */

    if (packageSelect) {
        packageSelect.addEventListener(
            'change',
            updatePackagePreview
        );
    }

    if (startDateInput) {
        startDateInput.addEventListener(
            'change',
            updateEndDate
        );
    }


    /*
    |--------------------------------------------------------------------------
    | Initial State
    |--------------------------------------------------------------------------
    */

    initializeMemberSelect();

    updatePackagePreview();
});
