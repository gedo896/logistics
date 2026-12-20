document.addEventListener('DOMContentLoaded', function () {
    /*
    |--------------------------------------------------------------------------
    | Elements
    |--------------------------------------------------------------------------
    */

    const typeSelect = document.getElementById('category_type');
    const parentSelect = document.getElementById('parent_category');

    if (!typeSelect || !parentSelect) {
        return;
    }

    /*
    |--------------------------------------------------------------------------
    | Filter Parent Categories
    |--------------------------------------------------------------------------
    */

    function filterParentCategories() {
        const selectedType = typeSelect.value;

        Array.from(parentSelect.options).forEach(function (option) {
            if (!option.value) {
                return;
            }

            const parentType = option.dataset.type;

            option.hidden =
                selectedType !== '' &&
                parentType !== selectedType;
        });

        /*
        |--------------------------------------------------------------------------
        | Reset Invalid Selected Parent
        |--------------------------------------------------------------------------
        */

        const selectedOption =
            parentSelect.options[parentSelect.selectedIndex];

        if (
            selectedOption &&
            selectedOption.value &&
            selectedOption.hidden
        ) {
            parentSelect.value = '';
        }
    }

    /*
    |--------------------------------------------------------------------------
    | Events
    |--------------------------------------------------------------------------
    */

    typeSelect.addEventListener(
        'change',
        filterParentCategories
    );

    /*
    |--------------------------------------------------------------------------
    | Initialize
    |--------------------------------------------------------------------------
    */

    filterParentCategories();
});
