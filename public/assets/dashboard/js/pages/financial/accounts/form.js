document.addEventListener('DOMContentLoaded', function () {
    const allBranchesCheckbox = document.querySelector(
        '[data-all-branches]'
    );

    const branchCheckboxes = document.querySelectorAll(
        '[data-branch-checkbox]'
    );

    const branchesContainer = document.querySelector(
        '[data-branches-container]'
    );

    /*
    |--------------------------------------------------------------------------
    | Update Branch State
    |--------------------------------------------------------------------------
    */

    function updateBranchState() {
        if (!allBranchesCheckbox) {
            return;
        }

        const disabled = allBranchesCheckbox.checked;

        branchCheckboxes.forEach(function (checkbox) {
            checkbox.disabled = disabled;
        });

        if (branchesContainer) {
            branchesContainer.classList.toggle(
                'is-disabled',
                disabled
            );
        }
    }

    /*
    |--------------------------------------------------------------------------
    | Initialize
    |--------------------------------------------------------------------------
    */

    if (!allBranchesCheckbox) {
        return;
    }

    allBranchesCheckbox.addEventListener(
        'change',
        updateBranchState
    );

    updateBranchState();
});
