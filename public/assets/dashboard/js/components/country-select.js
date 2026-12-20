/*
|--------------------------------------------------------------------------
| Country Select
|--------------------------------------------------------------------------
*/

document.addEventListener('DOMContentLoaded', function() {

    /*
    |--------------------------------------------------------------------------
    | Elements
    |--------------------------------------------------------------------------
    */

    const countrySelects =
        document.querySelectorAll(
            '[data-app-country-select]'
        );


    /*
    |--------------------------------------------------------------------------
    | Initialize Country Select
    |--------------------------------------------------------------------------
    */

    countrySelects.forEach(
        function(countrySelect) {

            /*
            |--------------------------------------------------------------------------
            | Elements
            |--------------------------------------------------------------------------
            */

            const valueInput =
                countrySelect.querySelector(
                    '[data-country-value]'
                );

            const trigger =
                countrySelect.querySelector(
                    '[data-country-trigger]'
                );

            const menu =
                countrySelect.querySelector(
                    '[data-country-menu]'
                );

            const searchInput =
                countrySelect.querySelector(
                    '[data-country-search]'
                );

            const flagElement =
                countrySelect.querySelector(
                    '[data-country-flag]'
                );

            const codeElement =
                countrySelect.querySelector(
                    '[data-country-code]'
                );

            const options =
                countrySelect.querySelectorAll(
                    '[data-country-option]'
                );


            /*
            |--------------------------------------------------------------------------
            | Guard
            |--------------------------------------------------------------------------
            */

            if (
                !valueInput
                || !trigger
                || !menu
            ) {
                return;
            }


            /*
            |--------------------------------------------------------------------------
            | Open
            |--------------------------------------------------------------------------
            */

            function openCountrySelect() {

                /*
                |--------------------------------------------------------------------------
                | Close Other Country Selects
                |--------------------------------------------------------------------------
                */

                document.querySelectorAll(
                    '[data-app-country-select].is-open'
                ).forEach(
                    function(otherSelect) {

                        if (
                            otherSelect === countrySelect
                        ) {
                            return;
                        }


                        otherSelect.classList.remove(
                            'is-open'
                        );


                        const otherTrigger =
                            otherSelect.querySelector(
                                '[data-country-trigger]'
                            );


                        otherTrigger?.setAttribute(
                            'aria-expanded',
                            'false'
                        );
                    }
                );


                /*
                |--------------------------------------------------------------------------
                | Open Current
                |--------------------------------------------------------------------------
                */

                countrySelect.classList.add(
                    'is-open'
                );

                trigger.setAttribute(
                    'aria-expanded',
                    'true'
                );


                /*
                |--------------------------------------------------------------------------
                | Focus Search
                |--------------------------------------------------------------------------
                */

                if (searchInput) {

                    setTimeout(
                        function() {

                            searchInput.focus();
                        },
                        0
                    );
                }
            }


            /*
            |--------------------------------------------------------------------------
            | Close
            |--------------------------------------------------------------------------
            */

            function closeCountrySelect() {

                countrySelect.classList.remove(
                    'is-open'
                );

                trigger.setAttribute(
                    'aria-expanded',
                    'false'
                );
            }


            /*
            |--------------------------------------------------------------------------
            | Toggle
            |--------------------------------------------------------------------------
            */

            function toggleCountrySelect() {

                if (
                    countrySelect.classList.contains(
                        'is-open'
                    )
                ) {

                    closeCountrySelect();

                    return;
                }


                openCountrySelect();
            }


            /*
            |--------------------------------------------------------------------------
            | Reset Search
            |--------------------------------------------------------------------------
            */

            function resetSearch() {

                if (!searchInput) {
                    return;
                }


                searchInput.value = '';


                options.forEach(
                    function(option) {

                        option.hidden = false;
                    }
                );
            }


            /*
            |--------------------------------------------------------------------------
            | Select Country
            |--------------------------------------------------------------------------
            */

            function selectCountry(option) {

                const code =
                    option.dataset.code ?? '';

                const flag =
                    option.dataset.flag ?? '';


                /*
                |--------------------------------------------------------------------------
                | Update Value
                |--------------------------------------------------------------------------
                */

                valueInput.value =
                    code;


                /*
                |--------------------------------------------------------------------------
                | Update Selected UI
                |--------------------------------------------------------------------------
                */

                if (flagElement) {

                    flagElement.textContent =
                        flag;
                }


                if (codeElement) {

                    codeElement.textContent =
                        code;
                }


                /*
                |--------------------------------------------------------------------------
                | Selected State
                |--------------------------------------------------------------------------
                */

                options.forEach(
                    function(countryOption) {

                        countryOption.classList.remove(
                            'is-selected'
                        );
                    }
                );


                option.classList.add(
                    'is-selected'
                );


                /*
                |--------------------------------------------------------------------------
                | Dispatch Change
                |--------------------------------------------------------------------------
                */

                valueInput.dispatchEvent(
                    new Event(
                        'change',
                        {
                            bubbles: true,
                        }
                    )
                );


                /*
                |--------------------------------------------------------------------------
                | Reset And Close
                |--------------------------------------------------------------------------
                */

                resetSearch();

                closeCountrySelect();
            }


            /*
            |--------------------------------------------------------------------------
            | Trigger Click
            |--------------------------------------------------------------------------
            */

            trigger.addEventListener(
                'click',
                function(event) {

                    event.preventDefault();

                    event.stopPropagation();

                    toggleCountrySelect();
                }
            );


            /*
            |--------------------------------------------------------------------------
            | Option Click
            |--------------------------------------------------------------------------
            */

            options.forEach(
                function(option) {

                    option.addEventListener(
                        'click',
                        function(event) {

                            event.preventDefault();

                            event.stopPropagation();

                            selectCountry(
                                option
                            );
                        }
                    );
                }
            );


            /*
            |--------------------------------------------------------------------------
            | Search
            |--------------------------------------------------------------------------
            */

            searchInput?.addEventListener(
                'input',
                function() {

                    const search =
                        String(
                            searchInput.value ?? ''
                        )
                            .trim()
                            .toLowerCase();


                    options.forEach(
                        function(option) {

                            const searchableText =
                                String(
                                    option.dataset.search ?? ''
                                )
                                    .trim()
                                    .toLowerCase();


                            option.hidden =
                                search !== ''
                                && !searchableText.includes(
                                    search
                                );
                        }
                    );
                }
            );


            /*
            |--------------------------------------------------------------------------
            | Search Click
            |--------------------------------------------------------------------------
            */

            searchInput?.addEventListener(
                'click',
                function(event) {

                    event.stopPropagation();
                }
            );


            /*
            |--------------------------------------------------------------------------
            | Close Outside
            |--------------------------------------------------------------------------
            */

            document.addEventListener(
                'click',
                function(event) {

                    if (
                        countrySelect.contains(
                            event.target
                        )
                    ) {
                        return;
                    }


                    closeCountrySelect();
                }
            );


            /*
            |--------------------------------------------------------------------------
            | Escape
            |--------------------------------------------------------------------------
            */

            document.addEventListener(
                'keydown',
                function(event) {

                    if (
                        event.key !== 'Escape'
                    ) {
                        return;
                    }


                    if (
                        !countrySelect.classList.contains(
                            'is-open'
                        )
                    ) {
                        return;
                    }


                    closeCountrySelect();

                    trigger.focus();
                }
            );

        }
    );

});
