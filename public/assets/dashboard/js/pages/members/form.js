/*
|--------------------------------------------------------------------------
| Member Form
|--------------------------------------------------------------------------
*/

document.addEventListener('DOMContentLoaded', function() {

    /*
    |--------------------------------------------------------------------------
    | Form
    |--------------------------------------------------------------------------
    */

    const memberForm =
        document.getElementById('create_member_form')
        ?? document.getElementById('edit_member_form');


    /*
    |--------------------------------------------------------------------------
    | Mobile Elements
    |--------------------------------------------------------------------------
    */

    const countryCodeInput =
        document.getElementById('country_code');

    const mobileInput =
        document.querySelector(
            '[name="mobile"]'
        );

    const additionalMobileInput =
        document.querySelector(
            '[name="additional_mobile"]'
        );


    /*
    |--------------------------------------------------------------------------
    | Acquisition Elements
    |--------------------------------------------------------------------------
    */

    const sourceSelect =
        document.getElementById('acquisition_source');

    const sourceGroup =
        document.getElementById('acquisition_source_group');

    const salesField =
        document.getElementById('sales_field');

    const referrerField =
        document.getElementById('referrer_member_field');

    const socialMediaField =
        document.getElementById('social_media_platform_field');

    const salesInput =
        document.getElementById('sales_id');

    const referrerInput =
        document.getElementById('referrer_member_id');

    const socialMediaInput =
        document.getElementById('social_media_platform_id');


    /*
    |--------------------------------------------------------------------------
    | Acquisition Source Values
    |--------------------------------------------------------------------------
    */

    const SALES =
        Number(
            sourceSelect?.dataset.salesSource ?? 0
        );

    const REFERRAL =
        Number(
            sourceSelect?.dataset.referralSource ?? 0
        );

    const SOCIAL_MEDIA =
        Number(
            sourceSelect?.dataset.socialMediaSource ?? 0
        );


    /*
    |--------------------------------------------------------------------------
    | Initialize Referrer Member Select2
    |--------------------------------------------------------------------------
    */

    function initializeReferrerMemberSelect() {

        if (!referrerInput) {
            return;
        }


        /*
        |--------------------------------------------------------------------------
        | jQuery
        |--------------------------------------------------------------------------
        */

        if (
            typeof window.jQuery ===
            'undefined'
        ) {
            console.error(
                'jQuery is not loaded.'
            );

            return;
        }


        /*
        |--------------------------------------------------------------------------
        | Select2
        |--------------------------------------------------------------------------
        */

        if (
            typeof window.jQuery.fn.select2 ===
            'undefined'
        ) {
            console.error(
                'Select2 is not loaded.'
            );

            return;
        }


        /*
        |--------------------------------------------------------------------------
        | Configuration
        |--------------------------------------------------------------------------
        */

        const membersUrl =
            referrerInput.dataset
                .membersUrl;

        const direction =
            referrerInput.dataset
                .direction
            || 'ltr';

        const placeholder =
            referrerInput.dataset
                .placeholder
            || '';

        const searchPlaceholder =
            referrerInput.dataset
                .searchPlaceholder
            || '';


        /*
        |--------------------------------------------------------------------------
        | Members URL
        |--------------------------------------------------------------------------
        */

        if (!membersUrl) {
            console.error(
                'Members options URL is missing.'
            );

            return;
        }


        /*
        |--------------------------------------------------------------------------
        | Element
        |--------------------------------------------------------------------------
        */

        const $referrer =
            window.jQuery(
                referrerInput
            );


        /*
        |--------------------------------------------------------------------------
        | Destroy Existing Instance
        |--------------------------------------------------------------------------
        */

        if (
            $referrer.hasClass(
                'select2-hidden-accessible'
            )
        ) {
            $referrer.select2(
                'destroy'
            );
        }


        /*
        |--------------------------------------------------------------------------
        | Initialize Select2
        |--------------------------------------------------------------------------
        */

        $referrer.select2({
            width:
                '100%',

            dir:
            direction,

            placeholder:
            placeholder,

            allowClear:
                true,

            minimumInputLength:
                0,

            selectionCssClass:
                'member-referrer-select2-selection',

            dropdownCssClass:
                'member-referrer-select2-dropdown',


            /*
            |--------------------------------------------------------------------------
            | AJAX
            |--------------------------------------------------------------------------
            */

            ajax: {
                url:
                membersUrl,

                dataType:
                    'json',

                delay:
                    300,

                cache:
                    true,


                /*
                |--------------------------------------------------------------------------
                | Request Data
                |--------------------------------------------------------------------------
                */

                data: function(params) {

                    return {
                        q:
                            params.term
                            || '',

                        page:
                            params.page
                            || 1,

                        per_page:
                            20,
                    };
                },


                /*
                |--------------------------------------------------------------------------
                | Process Response
                |--------------------------------------------------------------------------
                */

                processResults: function(data) {

                    return {
                        results:
                            Array.isArray(
                                data.results
                            )
                                ? data.results
                                : [],

                        pagination: {
                            more:
                                Boolean(
                                    data.pagination
                                        ?.more
                                ),
                        },
                    };
                },
            },


            /*
            |--------------------------------------------------------------------------
            | Result Template
            |--------------------------------------------------------------------------
            */

            templateResult: function(member) {

                /*
                |--------------------------------------------------------------------------
                | Loading
                |--------------------------------------------------------------------------
                */

                if (member.loading) {
                    return member.text;
                }


                /*
                |--------------------------------------------------------------------------
                | Wrapper
                |--------------------------------------------------------------------------
                */

                const wrapper =
                    document.createElement(
                        'div'
                    );

                wrapper.className =
                    'member-referrer-option';


                /*
                |--------------------------------------------------------------------------
                | Member Name
                |--------------------------------------------------------------------------
                */

                const name =
                    document.createElement(
                        'div'
                    );

                name.className =
                    'member-referrer-option-name';

                name.textContent =
                    member.name
                    || member.text
                    || '-';


                /*
                |--------------------------------------------------------------------------
                | Member Meta
                |--------------------------------------------------------------------------
                */

                const metaParts =
                    [];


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


                /*
                |--------------------------------------------------------------------------
                | Append Name
                |--------------------------------------------------------------------------
                */

                wrapper.appendChild(
                    name
                );


                /*
                |--------------------------------------------------------------------------
                | Append Meta
                |--------------------------------------------------------------------------
                */

                if (metaParts.length > 0) {

                    const meta =
                        document.createElement(
                            'div'
                        );

                    meta.className =
                        'member-referrer-option-meta';

                    meta.textContent =
                        metaParts.join(
                            ' • '
                        );

                    wrapper.appendChild(
                        meta
                    );
                }


                return wrapper;
            },


            /*
            |--------------------------------------------------------------------------
            | Selected Member Template
            |--------------------------------------------------------------------------
            */

            templateSelection: function(member) {

                if (!member.id) {
                    return (
                        member.text
                        || placeholder
                    );
                }


                return (
                    member.name
                    || member.text
                    || placeholder
                );
            },
        });


        /*
        |--------------------------------------------------------------------------
        | Remove Previous Namespaced Events
        |--------------------------------------------------------------------------
        */

        $referrer.off(
            '.memberReferrer'
        );


        /*
        |--------------------------------------------------------------------------
        | Select2 Open
        |--------------------------------------------------------------------------
        */

        $referrer.on(
            'select2:open.memberReferrer',
            function() {

                const searchInput =
                    document.querySelector(
                        '.member-referrer-select2-dropdown .select2-search__field'
                    );


                if (!searchInput) {
                    return;
                }


                searchInput.placeholder =
                    searchPlaceholder;

                searchInput.setAttribute(
                    'autocomplete',
                    'off'
                );


                /*
                |--------------------------------------------------------------------------
                | Focus Search
                |--------------------------------------------------------------------------
                */

                window.setTimeout(
                    function() {

                        searchInput.focus();
                    },
                    0
                );
            }
        );
    }


    /*
    |--------------------------------------------------------------------------
    | Clear Referrer Member
    |--------------------------------------------------------------------------
    */

    function clearReferrerMember() {

        if (!referrerInput) {
            return;
        }


        /*
        |--------------------------------------------------------------------------
        | Select2
        |--------------------------------------------------------------------------
        */

        if (
            typeof window.jQuery !==
            'undefined'
            && typeof window.jQuery.fn.select2 !==
            'undefined'
            && window.jQuery(
                referrerInput
            ).hasClass(
                'select2-hidden-accessible'
            )
        ) {
            window.jQuery(
                referrerInput
            )
                .val(null)
                .trigger('change');

            return;
        }


        /*
        |--------------------------------------------------------------------------
        | Native Select
        |--------------------------------------------------------------------------
        */

        referrerInput.value =
            '';
    }


    /*
    |--------------------------------------------------------------------------
    | Normalize Digits
    |--------------------------------------------------------------------------
    */

    function normalizeDigits(value) {

        const arabicDigits =
            '٠١٢٣٤٥٦٧٨٩';

        const persianDigits =
            '۰۱۲۳۴۵۶۷۸۹';


        return String(
            value ?? ''
        )
            .replace(
                /[٠-٩]/g,
                function(digit) {

                    return arabicDigits.indexOf(
                        digit
                    );
                }
            )
            .replace(
                /[۰-۹]/g,
                function(digit) {

                    return persianDigits.indexOf(
                        digit
                    );
                }
            );
    }


    /*
    |--------------------------------------------------------------------------
    | Normalize Mobile Number
    |--------------------------------------------------------------------------
    */

    function normalizeMobileNumber(
        mobile,
        countryCode
    ) {

        let number =
            normalizeDigits(
                mobile
            ).replace(
                /\D+/g,
                ''
            );

        const code =
            normalizeDigits(
                countryCode
            ).replace(
                /\D+/g,
                ''
            );


        /*
        |--------------------------------------------------------------------------
        | Empty Number
        |--------------------------------------------------------------------------
        */

        if (number === '') {
            return '';
        }


        /*
        |--------------------------------------------------------------------------
        | Empty Country Code
        |--------------------------------------------------------------------------
        */

        if (code === '') {
            return number;
        }


        /*
        |--------------------------------------------------------------------------
        | International Prefix
        |--------------------------------------------------------------------------
        |
        | Example:
        |
        | 00201023620840
        |
        */

        if (
            number.startsWith(
                '00' + code
            )
        ) {
            number =
                number.substring(
                    code.length + 2
                );
        }


        /*
        |--------------------------------------------------------------------------
        | Incorrect Zero Before Country Code
        |--------------------------------------------------------------------------
        |
        | Example:
        |
        | +0201023620840
        |
        */

        else if (
            number.startsWith(
                '0' + code
            )
        ) {
            number =
                number.substring(
                    code.length + 1
                );
        }


        /*
        |--------------------------------------------------------------------------
        | Country Code
        |--------------------------------------------------------------------------
        */

        else if (
            number.startsWith(
                code
            )
        ) {
            number =
                number.substring(
                    code.length
                );
        }


        /*
        |--------------------------------------------------------------------------
        | Egypt Local Prefix
        |--------------------------------------------------------------------------
        */

        if (
            code === '20'
            && number !== ''
            && !number.startsWith('0')
        ) {
            number =
                '0' + number;
        }


        return number;
    }


    /*
    |--------------------------------------------------------------------------
    | Normalize Primary Mobile
    |--------------------------------------------------------------------------
    */

    function normalizePrimaryMobile() {

        if (
            !mobileInput
            || !countryCodeInput
        ) {
            return;
        }


        mobileInput.value =
            normalizeMobileNumber(
                mobileInput.value,
                countryCodeInput.value
            );
    }


    /*
    |--------------------------------------------------------------------------
    | Normalize Additional Mobile
    |--------------------------------------------------------------------------
    */

    function normalizeAdditionalMobile() {

        if (
            !additionalMobileInput
            || !countryCodeInput
        ) {
            return;
        }


        additionalMobileInput.value =
            normalizeMobileNumber(
                additionalMobileInput.value,
                countryCodeInput.value
            );
    }


    /*
    |--------------------------------------------------------------------------
    | Normalize Mobile Numbers
    |--------------------------------------------------------------------------
    */

    function normalizeMobileNumbers() {

        normalizePrimaryMobile();

        normalizeAdditionalMobile();
    }


    /*
    |--------------------------------------------------------------------------
    | Primary Mobile Events
    |--------------------------------------------------------------------------
    */

    mobileInput?.addEventListener(
        'blur',
        function() {

            normalizePrimaryMobile();
        }
    );

    mobileInput?.addEventListener(
        'change',
        function() {

            normalizePrimaryMobile();
        }
    );


    /*
    |--------------------------------------------------------------------------
    | Additional Mobile Events
    |--------------------------------------------------------------------------
    */

    additionalMobileInput?.addEventListener(
        'blur',
        function() {

            normalizeAdditionalMobile();
        }
    );

    additionalMobileInput?.addEventListener(
        'change',
        function() {

            normalizeAdditionalMobile();
        }
    );


    /*
    |--------------------------------------------------------------------------
    | Country Code Change
    |--------------------------------------------------------------------------
    */

    countryCodeInput?.addEventListener(
        'change',
        function() {

            normalizeMobileNumbers();
        }
    );


    /*
    |--------------------------------------------------------------------------
    | Normalize Before Submit
    |--------------------------------------------------------------------------
    */

    memberForm?.addEventListener(
        'submit',
        function() {

            normalizeMobileNumbers();
        }
    );


    /*
    |--------------------------------------------------------------------------
    | Hide All Acquisition Fields
    |--------------------------------------------------------------------------
    */

    function hideAllDependentFields(
        clearValues = false
    ) {

        if (!sourceGroup) {
            return;
        }


        /*
        |--------------------------------------------------------------------------
        | Hide Fields
        |--------------------------------------------------------------------------
        */

        salesField?.classList.add(
            'app-acquisition-hidden'
        );

        referrerField?.classList.add(
            'app-acquisition-hidden'
        );

        socialMediaField?.classList.add(
            'app-acquisition-hidden'
        );


        /*
        |--------------------------------------------------------------------------
        | Source Full Width
        |--------------------------------------------------------------------------
        */

        sourceGroup.classList.add(
            'app-form-col-full'
        );


        /*
        |--------------------------------------------------------------------------
        | Clear Values
        |--------------------------------------------------------------------------
        */

        if (!clearValues) {
            return;
        }


        /*
        |--------------------------------------------------------------------------
        | Sales
        |--------------------------------------------------------------------------
        */

        if (salesInput) {
            salesInput.value =
                '';
        }


        /*
        |--------------------------------------------------------------------------
        | Referrer Member
        |--------------------------------------------------------------------------
        */

        clearReferrerMember();


        /*
        |--------------------------------------------------------------------------
        | Social Media Platform
        |--------------------------------------------------------------------------
        */

        if (socialMediaInput) {
            socialMediaInput.value =
                '';
        }
    }


    /*
    |--------------------------------------------------------------------------
    | Update Acquisition Fields
    |--------------------------------------------------------------------------
    */

    function updateAcquisitionFields(
        clearValues = false
    ) {

        if (
            !sourceSelect
            || !sourceGroup
        ) {
            return;
        }


        /*
        |--------------------------------------------------------------------------
        | Reset Dependent Fields
        |--------------------------------------------------------------------------
        */

        hideAllDependentFields(
            clearValues
        );


        /*
        |--------------------------------------------------------------------------
        | Selected Source
        |--------------------------------------------------------------------------
        */

        const source =
            Number(
                sourceSelect.value
            );


        /*
        |--------------------------------------------------------------------------
        | Sales
        |--------------------------------------------------------------------------
        */

        if (
            source === SALES
            && salesField
        ) {
            salesField.classList.remove(
                'app-acquisition-hidden'
            );

            sourceGroup.classList.remove(
                'app-form-col-full'
            );

            return;
        }


        /*
        |--------------------------------------------------------------------------
        | Referral
        |--------------------------------------------------------------------------
        */

        if (
            source === REFERRAL
            && referrerField
        ) {
            referrerField.classList.remove(
                'app-acquisition-hidden'
            );

            sourceGroup.classList.remove(
                'app-form-col-full'
            );

            return;
        }


        /*
        |--------------------------------------------------------------------------
        | Social Media
        |--------------------------------------------------------------------------
        */

        if (
            source === SOCIAL_MEDIA
            && socialMediaField
        ) {
            socialMediaField.classList.remove(
                'app-acquisition-hidden'
            );

            sourceGroup.classList.remove(
                'app-form-col-full'
            );
        }
    }


    /*
    |--------------------------------------------------------------------------
    | Acquisition Source Change
    |--------------------------------------------------------------------------
    */

    sourceSelect?.addEventListener(
        'change',
        function() {

            updateAcquisitionFields(
                true
            );
        }
    );


    /*
    |--------------------------------------------------------------------------
    | Initialize Referrer Member Select
    |--------------------------------------------------------------------------
    */

    initializeReferrerMemberSelect();


    /*
    |--------------------------------------------------------------------------
    | Initial Acquisition State
    |--------------------------------------------------------------------------
    |
    | Keep old values after validation error.
    |
    */

    updateAcquisitionFields(
        false
    );

});
