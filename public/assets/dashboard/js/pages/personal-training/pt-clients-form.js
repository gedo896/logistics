document.addEventListener('DOMContentLoaded', () => {
    const config = window.ptClientFormConfig;

    if (!config) {
        return;
    }

    const branchSelect = document.getElementById('branch_id');
    const memberSelect = $('#member_id');
    const trainerSelect = document.getElementById('primary_trainer_employee_id');

    const packageSelect = document.getElementById('pt_package_id');
    const packagePreview = document.getElementById('pt-package-preview');

    const startDateInput = document.getElementById('start_date');
    const expectedEndDateInput = document.getElementById('expected_end_date');


    /*
    |--------------------------------------------------------------------------
    | Member Select2
    |--------------------------------------------------------------------------
    */

    const initMemberSelect = () => {
        if (memberSelect.hasClass('select2-hidden-accessible')) {
            memberSelect.select2('destroy');
        }

        memberSelect.empty();

        memberSelect.select2({
            width: '100%',
            placeholder: memberSelect.data('placeholder') || '',
            allowClear: true,
            minimumInputLength: 0,

            ajax: {
                url: config.memberOptionsUrl,
                dataType: 'json',
                delay: 300,

                data(params) {
                    return {
                        q: params.term || '',
                        page: params.page || 1,
                        branch_id: branchSelect.value,
                    };
                },

                processResults(data) {
                    return {
                        results: data.results || [],
                        pagination: {
                            more: data.pagination?.more || false,
                        },
                    };
                },
            },
        });
    };


    /*
    |--------------------------------------------------------------------------
    | Trainers
    |--------------------------------------------------------------------------
    */

    const loadTrainers = async (selectedTrainerId = null) => {
        trainerSelect.innerHTML = '';

        const emptyOption = document.createElement('option');

        emptyOption.value = '';
        emptyOption.textContent = '';

        trainerSelect.appendChild(emptyOption);

        if (!branchSelect.value) {
            return;
        }

        const url = new URL(
            config.trainerOptionsUrl,
            window.location.origin
        );

        url.searchParams.set(
            'branch_id',
            branchSelect.value
        );

        try {
            trainerSelect.disabled = true;

            const response = await fetch(url.toString(), {
                headers: {
                    'Accept': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                },
            });

            if (!response.ok) {
                throw new Error('Unable to load trainers.');
            }

            const data = await response.json();

            (data.results || []).forEach((trainer) => {
                const option = document.createElement('option');

                option.value = trainer.id;

                option.textContent = trainer.employee_code
                    ? `${trainer.name} — ${trainer.employee_code}`
                    : trainer.name;

                if (
                    selectedTrainerId
                    &&
                    String(selectedTrainerId) === String(trainer.id)
                ) {
                    option.selected = true;
                }

                trainerSelect.appendChild(option);
            });
        } catch (error) {
            console.error(error);
        } finally {
            trainerSelect.disabled = false;
        }
    };


    /*
    |--------------------------------------------------------------------------
    | Package Preview
    |--------------------------------------------------------------------------
    */

    const updatePackagePreview = () => {
        const option = packageSelect.options[
            packageSelect.selectedIndex
            ];

        if (!option || !option.value) {
            packagePreview.classList.add('hidden');
            expectedEndDateInput.value = '-';

            return;
        }

        document.getElementById('package-sessions').textContent =
            option.dataset.sessions || '-';

        document.getElementById('package-duration').textContent =
            option.dataset.duration || '-';

        document.getElementById('package-validity').textContent =
            option.dataset.validity || '-';

        document.getElementById('package-price').textContent =
            option.dataset.price || '-';

        document.getElementById('package-currency').textContent =
            option.dataset.currency || '';

        packagePreview.classList.remove('hidden');

        updateExpectedEndDate();
    };


    /*
    |--------------------------------------------------------------------------
    | Expected End Date
    |--------------------------------------------------------------------------
    */

    const updateExpectedEndDate = () => {
        const option = packageSelect.options[
            packageSelect.selectedIndex
            ];

        if (
            !option
            ||
            !option.value
            ||
            !startDateInput.value
        ) {
            expectedEndDateInput.value = '-';

            return;
        }

        const validityDays = Number(
            option.dataset.validity || 0
        );

        if (validityDays < 1) {
            expectedEndDateInput.value = '-';

            return;
        }

        const date = new Date(
            `${startDateInput.value}T00:00:00`
        );

        date.setDate(
            date.getDate() + validityDays - 1
        );

        const year = date.getFullYear();

        const month = String(
            date.getMonth() + 1
        ).padStart(2, '0');

        const day = String(
            date.getDate()
        ).padStart(2, '0');

        expectedEndDateInput.value =
            `${year}-${month}-${day}`;
    };


    /*
    |--------------------------------------------------------------------------
    | Events
    |--------------------------------------------------------------------------
    */

    branchSelect.addEventListener('change', () => {
        memberSelect.val(null).trigger('change');

        initMemberSelect();

        loadTrainers();
    });

    packageSelect.addEventListener(
        'change',
        updatePackagePreview
    );

    startDateInput.addEventListener(
        'change',
        updateExpectedEndDate
    );


    /*
    |--------------------------------------------------------------------------
    | Initial State
    |--------------------------------------------------------------------------
    */

    initMemberSelect();

    loadTrainers(
        config.oldTrainerId
    );

    updatePackagePreview();
});
