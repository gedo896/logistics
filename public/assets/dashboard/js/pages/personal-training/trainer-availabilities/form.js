document.addEventListener('DOMContentLoaded', () => {
    const branchSelect = document.getElementById(
        'branch_id'
    );

    const trainerSelect = document.getElementById(
        'trainer_id'
    );


    /*
    |--------------------------------------------------------------------------
    | Guard
    |--------------------------------------------------------------------------
    */

    if (!branchSelect) {
        return;
    }


    /*
    |--------------------------------------------------------------------------
    | Change Branch
    |--------------------------------------------------------------------------
    */

    const handleBranchChange = () => {
        const branchId = branchSelect.value;

        const url = new URL(
            window.location.href
        );


        /*
        |--------------------------------------------------------------------------
        | Branch Query
        |--------------------------------------------------------------------------
        */

        if (branchId) {
            url.searchParams.set(
                'branch_id',
                branchId
            );
        } else {
            url.searchParams.delete(
                'branch_id'
            );
        }


        /*
        |--------------------------------------------------------------------------
        | Remove Old Trainer Selection
        |--------------------------------------------------------------------------
        |
        | A trainer selected for the previous branch must not survive when
        | another branch is selected.
        |
        */

        url.searchParams.delete(
            'trainer_id'
        );


        /*
        |--------------------------------------------------------------------------
        | Disable Fields During Reload
        |--------------------------------------------------------------------------
        */

        branchSelect.disabled = true;

        if (trainerSelect) {
            trainerSelect.disabled = true;
        }


        /*
        |--------------------------------------------------------------------------
        | Reload Form
        |--------------------------------------------------------------------------
        */

        window.location.href =
            url.toString();
    };


    /*
    |--------------------------------------------------------------------------
    | Events
    |--------------------------------------------------------------------------
    */

    branchSelect.addEventListener(
        'change',
        handleBranchChange
    );
});
