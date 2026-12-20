/*
|--------------------------------------------------------------------------
| Employee Form
|--------------------------------------------------------------------------
*/

document.addEventListener('DOMContentLoaded', function() {

    /*
    |--------------------------------------------------------------------------
    | Configuration
    |--------------------------------------------------------------------------
    */

    const config =
        window.employeeFormConfig
        ?? {};

    const specificScopeValue =
        String(
            config.specificBranchAccessScope
            ?? ''
        );


    /*
    |--------------------------------------------------------------------------
    | Employee Work Branches
    |--------------------------------------------------------------------------
    */

    document
        .querySelectorAll(
            '[data-employee-branch]'
        )
        .forEach(function(checkbox) {

            const updateState =
                function() {

                    checkbox
                        .closest(
                            '.employee-branch-option'
                        )
                        ?.classList.toggle(
                        'is-selected',
                        checkbox.checked
                    );
                };

            checkbox.addEventListener(
                'change',
                updateState
            );

            updateState();
        });


    /*
    |--------------------------------------------------------------------------
    | System Account Elements
    |--------------------------------------------------------------------------
    */

    const systemAccessCheckbox =
        document.getElementById(
            'has_system_access'
        );

    const systemAccountFields =
        document.getElementById(
            'system_account_fields'
        );

    const systemAccessCard =
        document.getElementById(
            'system_access_toggle_card'
        );

    const branchAccessScope =
        document.getElementById(
            'branch_access_scope'
        );

    const accountBranchesContainer =
        document.getElementById(
            'account_branches_container'
        );


    /*
    |--------------------------------------------------------------------------
    | System Access
    |--------------------------------------------------------------------------
    */

    function updateSystemAccess() {

        if (
            !systemAccessCheckbox
            || !systemAccountFields
        ) {
            return;
        }

        const enabled =
            systemAccessCheckbox.checked;

        systemAccountFields.classList.toggle(
            'hidden',
            !enabled
        );

        systemAccessCard?.classList.toggle(
            'is-selected',
            enabled
        );

        document
            .querySelectorAll(
                '[data-system-account-field]'
            )
            .forEach(function(field) {

                field.disabled =
                    !enabled;
            });

        updateAccountBranches();
    }


    /*
    |--------------------------------------------------------------------------
    | Account Branches
    |--------------------------------------------------------------------------
    */

    function updateAccountBranches() {

        if (
            !accountBranchesContainer
            || !branchAccessScope
        ) {
            return;
        }

        const systemAccessEnabled =
            systemAccessCheckbox?.checked
            ?? false;

        const specificScope =
            String(
                branchAccessScope.value
            ) ===
            specificScopeValue;

        const showBranches =
            systemAccessEnabled
            && specificScope;

        accountBranchesContainer.classList.toggle(
            'hidden',
            !showBranches
        );

        accountBranchesContainer
            .querySelectorAll(
                '[data-account-branch]'
            )
            .forEach(function(checkbox) {

                checkbox.disabled =
                    !showBranches;
            });
    }


    /*
    |--------------------------------------------------------------------------
    | Account Branch UI
    |--------------------------------------------------------------------------
    */

    document
        .querySelectorAll(
            '[data-account-branch]'
        )
        .forEach(function(checkbox) {

            const updateState =
                function() {

                    checkbox
                        .closest(
                            '.account-branch-option'
                        )
                        ?.classList.toggle(
                        'is-selected',
                        checkbox.checked
                    );
                };

            checkbox.addEventListener(
                'change',
                updateState
            );

            updateState();
        });


    /*
    |--------------------------------------------------------------------------
    | Events
    |--------------------------------------------------------------------------
    */

    systemAccessCheckbox?.addEventListener(
        'change',
        updateSystemAccess
    );

    branchAccessScope?.addEventListener(
        'change',
        updateAccountBranches
    );


    /*
    |--------------------------------------------------------------------------
    | Initialize
    |--------------------------------------------------------------------------
    */

    updateSystemAccess();

    updateAccountBranches();

});
