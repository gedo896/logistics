document.addEventListener('DOMContentLoaded', function () {

    const typeSelect = document.getElementById('trainer_type');
    const employeeSection = document.getElementById('trainer_employee_section');
    const existingEmployeeSection = document.getElementById(
        'trainer_existing_employee_section'
    );

    const employeeSelect = document.getElementById('trainer_employee_id');

    const createEmployeeCheckbox = document.getElementById(
        'trainer_create_employee'
    );

    const newEmployeeSection = document.getElementById(
        'trainer_new_employee_section'
    );

    const newEmployeeFields = newEmployeeSection
        ? newEmployeeSection.querySelectorAll(
            'input, select, textarea'
        )
        : [];

    const nameInput = document.getElementById('trainer_name');
    const phoneInput = document.getElementById('trainer_phone');

    const branchCheckboxes = document.querySelectorAll(
        '.trainer-branch-checkbox'
    );

    const primaryBranchSelect = document.getElementById(
        'trainer_primary_branch'
    );

    if (!typeSelect) {
        return;
    }


    /*
    |--------------------------------------------------------------------------
    | New Employee
    |--------------------------------------------------------------------------
    */

    function updateNewEmployee() {

        if (!createEmployeeCheckbox) {
            return;
        }

        const createEmployee = createEmployeeCheckbox.checked;

        if (existingEmployeeSection) {
            existingEmployeeSection.hidden = createEmployee;
        }

        if (employeeSelect) {
            employeeSelect.disabled = createEmployee;
            employeeSelect.required = !createEmployee;

            if (createEmployee) {
                employeeSelect.value = '';
            }
        }

        if (newEmployeeSection) {
            newEmployeeSection.hidden = !createEmployee;
        }

        newEmployeeFields.forEach(function (field) {
            field.disabled = !createEmployee;
        });
    }


    /*
    |--------------------------------------------------------------------------
    | Trainer Type
    |--------------------------------------------------------------------------
    */

    function updateTrainerType() {

        const internalType = '1';

        const isInternal = typeSelect.value === internalType;

        if (employeeSection) {
            employeeSection.style.display = isInternal
                ? ''
                : 'none';
        }

        if (!isInternal) {

            if (employeeSelect) {
                employeeSelect.disabled = true;
                employeeSelect.required = false;
                employeeSelect.value = '';
            }

            if (createEmployeeCheckbox) {
                createEmployeeCheckbox.checked = false;
                createEmployeeCheckbox.disabled = true;
            }

            if (existingEmployeeSection) {
                existingEmployeeSection.hidden = false;
            }

            if (newEmployeeSection) {
                newEmployeeSection.hidden = true;
            }

            newEmployeeFields.forEach(function (field) {
                field.disabled = true;
            });

            return;
        }

        if (createEmployeeCheckbox) {
            createEmployeeCheckbox.disabled = false;
        }

        updateNewEmployee();
    }


    /*
    |--------------------------------------------------------------------------
    | Employee Information
    |--------------------------------------------------------------------------
    */

    function fillEmployeeInformation() {

        if (!employeeSelect) {
            return;
        }

        const option = employeeSelect.options[
            employeeSelect.selectedIndex
            ];

        if (!option || !option.value) {
            return;
        }

        const employeeName = option.dataset.name || '';
        const employeePhone = option.dataset.phone || '';

        if (nameInput && nameInput.value.trim() === '') {
            nameInput.value = employeeName;
        }

        if (phoneInput && phoneInput.value.trim() === '') {
            phoneInput.value = employeePhone;
        }
    }


    /*
    |--------------------------------------------------------------------------
    | Primary Branch
    |--------------------------------------------------------------------------
    */

    function updatePrimaryBranchOptions() {

        if (!primaryBranchSelect) {
            return;
        }

        const selectedBranchIds = Array.from(branchCheckboxes)
            .filter(function (checkbox) {
                return checkbox.checked;
            })
            .map(function (checkbox) {
                return checkbox.value;
            });

        Array.from(primaryBranchSelect.options)
            .forEach(function (option) {

                if (!option.value) {
                    option.hidden = false;

                    return;
                }

                option.hidden = !selectedBranchIds.includes(
                    option.value
                );
            });

        if (
            primaryBranchSelect.value
            &&
            !selectedBranchIds.includes(primaryBranchSelect.value)
        ) {
            primaryBranchSelect.value = '';
        }
    }


    /*
    |--------------------------------------------------------------------------
    | Events
    |--------------------------------------------------------------------------
    */

    typeSelect.addEventListener(
        'change',
        updateTrainerType
    );

    if (employeeSelect) {
        employeeSelect.addEventListener(
            'change',
            fillEmployeeInformation
        );
    }

    if (createEmployeeCheckbox) {
        createEmployeeCheckbox.addEventListener(
            'change',
            updateNewEmployee
        );
    }

    branchCheckboxes.forEach(function (checkbox) {
        checkbox.addEventListener(
            'change',
            updatePrimaryBranchOptions
        );
    });


    /*
    |--------------------------------------------------------------------------
    | Initial State
    |--------------------------------------------------------------------------
    */

    updateTrainerType();
    updatePrimaryBranchOptions();
});
