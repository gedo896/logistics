/*
|--------------------------------------------------------------------------
| Branch Form
|--------------------------------------------------------------------------
*/

'use strict';


/*
|--------------------------------------------------------------------------
| Configuration
|--------------------------------------------------------------------------
*/

const branchConfig =
    window.branchFormConfig ?? {};

const branchFormLocale =
    branchConfig.locale ?? 'en';

const branchLocationNotFoundText =
    branchConfig.locationNotFound ?? 'Location not found';

const branchLocationLabel =
    branchConfig.locationLabel ?? 'Location';


/*
|--------------------------------------------------------------------------
| Map State
|--------------------------------------------------------------------------
*/

let branchMap = null;
let branchMarker = null;

let locationSearchTimer = null;
let locationSearchController = null;
let reverseGeocodeController = null;


/*
|--------------------------------------------------------------------------
| Initialize Branch Form
|--------------------------------------------------------------------------
*/

document.addEventListener(
    'DOMContentLoaded',
    function () {

        /*
        |--------------------------------------------------------------------------
        | Map
        |--------------------------------------------------------------------------
        */

        initializeBranchMap();


        /*
        |--------------------------------------------------------------------------
        | Location Search
        |--------------------------------------------------------------------------
        */

        initializeBranchLocationSearch();


        /*
        |--------------------------------------------------------------------------
        | Existing Coordinates
        |--------------------------------------------------------------------------
        */

        initializeExistingBranchCoordinates();


        /*
        |--------------------------------------------------------------------------
        | Working Hours
        |--------------------------------------------------------------------------
        */

        initializeBranchWorkingHours();
    }
);


/*
|--------------------------------------------------------------------------
| Initialize Branch Map
|--------------------------------------------------------------------------
*/

function initializeBranchMap() {

    if (branchMap) {

        setTimeout(
            function () {
                branchMap.invalidateSize();
            },
            200
        );

        return;
    }


    /*
    |--------------------------------------------------------------------------
    | Elements
    |--------------------------------------------------------------------------
    */

    const mapElement =
        document.getElementById(
            'branch_map'
        );

    const latitudeInput =
        document.getElementById(
            'branch_latitude'
        );

    const longitudeInput =
        document.getElementById(
            'branch_longitude'
        );

    if (
        !mapElement
        || !latitudeInput
        || !longitudeInput
        || typeof L === 'undefined'
    ) {
        return;
    }


    /*
    |--------------------------------------------------------------------------
    | Default Location
    |--------------------------------------------------------------------------
    */

    const hasExistingCoordinates =
        latitudeInput.value
        && longitudeInput.value
        && !Number.isNaN(
            Number.parseFloat(
                latitudeInput.value
            )
        )
        && !Number.isNaN(
            Number.parseFloat(
                longitudeInput.value
            )
        );

    const defaultLatitude =
        hasExistingCoordinates
            ? Number.parseFloat(
                latitudeInput.value
            )
            : 30.0444200;

    const defaultLongitude =
        hasExistingCoordinates
            ? Number.parseFloat(
                longitudeInput.value
            )
            : 31.2357120;


    /*
    |--------------------------------------------------------------------------
    | Map
    |--------------------------------------------------------------------------
    */

    branchMap = L
        .map(
            mapElement
        )
        .setView(
            [
                defaultLatitude,
                defaultLongitude,
            ],
            hasExistingCoordinates
                ? 16
                : 12
        );


    /*
    |--------------------------------------------------------------------------
    | OpenStreetMap
    |--------------------------------------------------------------------------
    */

    L.tileLayer(
        'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        {
            maxZoom: 19,
            attribution: '&copy; OpenStreetMap contributors',
        }
    ).addTo(
        branchMap
    );


    /*
    |--------------------------------------------------------------------------
    | Marker
    |--------------------------------------------------------------------------
    */

    branchMarker = L
        .marker(
            [
                defaultLatitude,
                defaultLongitude,
            ],
            {
                draggable: true,
            }
        )
        .addTo(
            branchMap
        );


    /*
    |--------------------------------------------------------------------------
    | Select Location From Map
    |--------------------------------------------------------------------------
    */

    branchMap.on(
        'click',
        async function (event) {

            const latitude =
                event.latlng.lat;

            const longitude =
                event.latlng.lng;

            setBranchMarkerPosition(
                latitude,
                longitude
            );

            await reverseGeocodeBranchLocation(
                latitude,
                longitude
            );
        }
    );


    /*
    |--------------------------------------------------------------------------
    | Drag Marker
    |--------------------------------------------------------------------------
    */

    branchMarker.on(
        'dragend',
        async function (event) {

            const position =
                event.target.getLatLng();

            setBranchLocationCoordinates(
                position.lat,
                position.lng
            );

            await reverseGeocodeBranchLocation(
                position.lat,
                position.lng
            );
        }
    );
}


/*
|--------------------------------------------------------------------------
| Initialize Location Search
|--------------------------------------------------------------------------
*/

function initializeBranchLocationSearch() {

    const searchInput =
        document.getElementById(
            'branch_location_search'
        );

    if (!searchInput) {
        return;
    }


    /*
    |--------------------------------------------------------------------------
    | Search Input
    |--------------------------------------------------------------------------
    */

    searchInput.addEventListener(
        'input',
        function () {

            clearTimeout(
                locationSearchTimer
            );

            const query =
                searchInput.value;

            const coordinates =
                parseLocationCoordinates(
                    query
                );

            locationSearchTimer =
                setTimeout(
                    function () {
                        searchBranchLocations(
                            query
                        );
                    },
                    coordinates
                        ? 250
                        : 500
                );
        }
    );


    /*
    |--------------------------------------------------------------------------
    | Enter Search
    |--------------------------------------------------------------------------
    */

    searchInput.addEventListener(
        'keydown',
        function (event) {

            if (event.key !== 'Enter') {
                return;
            }

            event.preventDefault();

            clearTimeout(
                locationSearchTimer
            );

            searchBranchLocations(
                searchInput.value
            );
        }
    );


    /*
    |--------------------------------------------------------------------------
    | Close Results Outside
    |--------------------------------------------------------------------------
    */

    document.addEventListener(
        'click',
        function (event) {

            const locationSearch =
                document.querySelector(
                    '.app-location-search'
                );

            if (
                locationSearch
                && !locationSearch.contains(
                    event.target
                )
            ) {
                hideLocationResults();
            }
        }
    );
}


/*
|--------------------------------------------------------------------------
| Initialize Existing Coordinates
|--------------------------------------------------------------------------
*/

function initializeExistingBranchCoordinates() {

    const latitudeInput =
        document.getElementById(
            'branch_latitude'
        );

    const longitudeInput =
        document.getElementById(
            'branch_longitude'
        );

    if (
        !latitudeInput
        || !longitudeInput
    ) {
        return;
    }

    const latitude =
        Number.parseFloat(
            latitudeInput.value
        );

    const longitude =
        Number.parseFloat(
            longitudeInput.value
        );

    if (
        Number.isNaN(latitude)
        || Number.isNaN(longitude)
    ) {
        return;
    }

    setBranchMarkerPosition(
        latitude,
        longitude
    );
}


/*
|--------------------------------------------------------------------------
| Parse Location Coordinates
|--------------------------------------------------------------------------
*/

function parseLocationCoordinates(query) {

    const value =
        String(
            query ?? ''
        ).trim();

    const match =
        value.match(
            /^(-?\d+(?:\.\d+)?)\s*[,،]\s*(-?\d+(?:\.\d+)?)$/
        );

    if (!match) {
        return null;
    }

    const latitude =
        Number.parseFloat(
            match[1]
        );

    const longitude =
        Number.parseFloat(
            match[2]
        );

    if (
        Number.isNaN(latitude)
        || Number.isNaN(longitude)
        || latitude < -90
        || latitude > 90
        || longitude < -180
        || longitude > 180
    ) {
        return null;
    }

    return {
        latitude,
        longitude,
    };
}


/*
|--------------------------------------------------------------------------
| Search Branch Locations
|--------------------------------------------------------------------------
*/

async function searchBranchLocations(query) {

    const resultsContainer =
        document.getElementById(
            'branch_location_results'
        );

    const loader =
        document.getElementById(
            'branch_location_search_loader'
        );

    if (
        !resultsContainer
        || !loader
    ) {
        return;
    }

    query =
        String(
            query ?? ''
        ).trim();


    /*
    |--------------------------------------------------------------------------
    | Empty Search
    |--------------------------------------------------------------------------
    */

    if (!query) {

        hideLocationResults();

        return;
    }


    /*
    |--------------------------------------------------------------------------
    | Coordinates Search
    |--------------------------------------------------------------------------
    */

    const coordinates =
        parseLocationCoordinates(
            query
        );

    if (coordinates) {

        hideLocationResults();

        loader.classList.add(
            'active'
        );

        try {

            setBranchMarkerPosition(
                coordinates.latitude,
                coordinates.longitude
            );

            await reverseGeocodeBranchLocation(
                coordinates.latitude,
                coordinates.longitude
            );

        } catch (error) {

            console.error(
                'Coordinates search error:',
                error
            );

        } finally {

            loader.classList.remove(
                'active'
            );
        }

        return;
    }


    /*
    |--------------------------------------------------------------------------
    | Minimum Search Length
    |--------------------------------------------------------------------------
    */

    if (query.length < 3) {

        hideLocationResults();

        return;
    }


    /*
    |--------------------------------------------------------------------------
    | Cancel Previous Request
    |--------------------------------------------------------------------------
    */

    if (locationSearchController) {
        locationSearchController.abort();
    }

    locationSearchController =
        new AbortController();


    /*
    |--------------------------------------------------------------------------
    | Loading
    |--------------------------------------------------------------------------
    */

    loader.classList.add(
        'active'
    );

    try {

        /*
        |--------------------------------------------------------------------------
        | Photon URL
        |--------------------------------------------------------------------------
        */

        const url =
            new URL(
                'https://photon.komoot.io/api/'
            );

        url.searchParams.set(
            'q',
            query
        );

        url.searchParams.set(
            'limit',
            '10'
        );

        url.searchParams.set(
            'countrycode',
            'EG'
        );

        url.searchParams.set(
            'lang',
            branchFormLocale
        );


        /*
        |--------------------------------------------------------------------------
        | Map Location Bias
        |--------------------------------------------------------------------------
        */

        if (branchMap) {

            const center =
                branchMap.getCenter();

            url.searchParams.set(
                'lat',
                center.lat
            );

            url.searchParams.set(
                'lon',
                center.lng
            );

            url.searchParams.set(
                'zoom',
                '12'
            );

            url.searchParams.set(
                'location_bias_scale',
                '0.2'
            );
        }


        /*
        |--------------------------------------------------------------------------
        | Request
        |--------------------------------------------------------------------------
        */

        const response =
            await fetch(
                url.toString(),
                {
                    method: 'GET',

                    headers: {
                        Accept: 'application/json',
                    },

                    signal:
                    locationSearchController.signal,
                }
            );

        if (!response.ok) {

            throw new Error(
                `Location search failed: ${response.status}`
            );
        }


        /*
        |--------------------------------------------------------------------------
        | Response
        |--------------------------------------------------------------------------
        */

        const data =
            await response.json();

        const locations =
            data.features ?? [];

        renderLocationResults(
            locations
        );

    } catch (error) {

        if (
            error.name !== 'AbortError'
        ) {
            console.error(
                'Location search error:',
                error
            );

            renderLocationResults(
                []
            );
        }

    } finally {

        loader.classList.remove(
            'active'
        );
    }
}


/*
|--------------------------------------------------------------------------
| Render Location Results
|--------------------------------------------------------------------------
*/

function renderLocationResults(locations) {

    const resultsContainer =
        document.getElementById(
            'branch_location_results'
        );

    if (!resultsContainer) {
        return;
    }

    resultsContainer.innerHTML = '';


    /*
    |--------------------------------------------------------------------------
    | No Results
    |--------------------------------------------------------------------------
    */

    if (!locations.length) {

        const emptyResult =
            document.createElement(
                'div'
            );

        emptyResult.className =
            'app-location-no-results';

        emptyResult.textContent =
            branchLocationNotFoundText;

        resultsContainer.appendChild(
            emptyResult
        );

        resultsContainer.classList.add(
            'active'
        );

        return;
    }


    /*
    |--------------------------------------------------------------------------
    | Results
    |--------------------------------------------------------------------------
    */

    locations.forEach(
        function (location) {

            const properties =
                location.properties ?? {};

            const coordinates =
                location.geometry?.coordinates ?? [];

            if (coordinates.length < 2) {
                return;
            }

            const longitude =
                Number.parseFloat(
                    coordinates[0]
                );

            const latitude =
                Number.parseFloat(
                    coordinates[1]
                );

            if (
                Number.isNaN(latitude)
                || Number.isNaN(longitude)
            ) {
                return;
            }

            const title =
                getPhotonLocationTitle(
                    properties
                );

            const address =
                getPhotonLocationAddress(
                    properties
                );

            const button =
                document.createElement(
                    'button'
                );

            button.type =
                'button';

            button.className =
                'app-location-result';

            button.innerHTML = `
                <span class="app-location-result-icon">
                    <i class="ki-filled ki-geolocation"></i>
                </span>

                <span class="app-location-result-content">
                    <span class="app-location-result-title"></span>
                    <span class="app-location-result-address"></span>
                </span>
            `;

            button
                .querySelector(
                    '.app-location-result-title'
                )
                .textContent =
                title;

            button
                .querySelector(
                    '.app-location-result-address'
                )
                .textContent =
                address;

            button.addEventListener(
                'click',
                async function () {

                    await selectBranchLocation(
                        latitude,
                        longitude,
                        title
                    );
                }
            );

            resultsContainer.appendChild(
                button
            );
        }
    );

    resultsContainer.classList.add(
        'active'
    );
}


/*
|--------------------------------------------------------------------------
| Select Branch Location
|--------------------------------------------------------------------------
*/

async function selectBranchLocation(
    latitude,
    longitude,
    title
) {

    const searchInput =
        document.getElementById(
            'branch_location_search'
        );

    if (
        searchInput
        && title
    ) {
        searchInput.value =
            title;
    }

    setBranchMarkerPosition(
        latitude,
        longitude
    );

    hideLocationResults();

    await reverseGeocodeBranchLocation(
        latitude,
        longitude
    );
}


/*
|--------------------------------------------------------------------------
| Set Branch Marker Position
|--------------------------------------------------------------------------
*/

function setBranchMarkerPosition(
    latitude,
    longitude
) {

    if (
        !branchMap
        || !branchMarker
    ) {
        return;
    }

    branchMarker.setLatLng(
        [
            latitude,
            longitude,
        ]
    );

    branchMap.setView(
        [
            latitude,
            longitude,
        ],
        17
    );

    setBranchLocationCoordinates(
        latitude,
        longitude
    );
}


/*
|--------------------------------------------------------------------------
| Set Branch Location Coordinates
|--------------------------------------------------------------------------
*/

function setBranchLocationCoordinates(
    latitude,
    longitude
) {

    const latitudeInput =
        document.getElementById(
            'branch_latitude'
        );

    const longitudeInput =
        document.getElementById(
            'branch_longitude'
        );

    if (
        !latitudeInput
        || !longitudeInput
    ) {
        return;
    }

    latitudeInput.value =
        Number(
            latitude
        ).toFixed(
            7
        );

    longitudeInput.value =
        Number(
            longitude
        ).toFixed(
            7
        );
}


/*
|--------------------------------------------------------------------------
| Reverse Geocode Branch Location
|--------------------------------------------------------------------------
*/

async function reverseGeocodeBranchLocation(
    latitude,
    longitude
) {

    const addressInput =
        document.getElementById(
            'branch_address'
        );

    const cityInput =
        document.getElementById(
            'branch_city'
        );

    setBranchLocationCoordinates(
        latitude,
        longitude
    );

    if (
        !addressInput
        || !cityInput
    ) {
        return;
    }


    /*
    |--------------------------------------------------------------------------
    | Cancel Previous Request
    |--------------------------------------------------------------------------
    */

    if (reverseGeocodeController) {
        reverseGeocodeController.abort();
    }

    reverseGeocodeController =
        new AbortController();

    try {

        const url =
            new URL(
                'https://nominatim.openstreetmap.org/reverse'
            );

        url.searchParams.set(
            'lat',
            latitude
        );

        url.searchParams.set(
            'lon',
            longitude
        );

        url.searchParams.set(
            'format',
            'jsonv2'
        );

        url.searchParams.set(
            'addressdetails',
            '1'
        );

        url.searchParams.set(
            'zoom',
            '18'
        );

        url.searchParams.set(
            'accept-language',
            branchFormLocale
        );

        const response =
            await fetch(
                url.toString(),
                {
                    method: 'GET',

                    headers: {
                        Accept: 'application/json',
                    },

                    signal:
                    reverseGeocodeController.signal,
                }
            );

        if (!response.ok) {

            throw new Error(
                `Reverse geocoding failed: ${response.status}`
            );
        }

        const data =
            await response.json();

        const address =
            getNominatimAddress(
                data
            );

        addressInput.value =
            address;

        const city =
            getNominatimCity(
                data.address ?? {}
            );

        cityInput.value =
            city;

        const searchInput =
            document.getElementById(
                'branch_location_search'
            );

        if (
            searchInput
            && address
        ) {
            searchInput.value =
                address;
        }

    } catch (error) {

        if (
            error.name !== 'AbortError'
        ) {
            console.error(
                'Reverse geocoding error:',
                error
            );
        }
    }
}


/*
|--------------------------------------------------------------------------
| Get Nominatim Address
|--------------------------------------------------------------------------
*/

function getNominatimAddress(data) {

    if (
        data.display_name
        && String(
            data.display_name
        ).trim()
    ) {
        return String(
            data.display_name
        ).trim();
    }

    const address =
        data.address ?? {};

    const parts = [];

    let street = '';

    if (address.house_number) {
        street +=
            address.house_number;
    }

    if (address.road) {

        if (street) {
            street += ' ';
        }

        street +=
            address.road;
    }

    if (street) {
        parts.push(
            street
        );
    }

    [
        address.neighbourhood,
        address.suburb,
        address.city_district,
        address.city,
        address.town,
        address.village,
        address.municipality,
        address.county,
        address.state,
        address.postcode,
        address.country,
    ].forEach(
        function (value) {

            if (value) {
                parts.push(
                    value
                );
            }
        }
    );

    return removeDuplicateAddressParts(
        parts
    ).join(
        ', '
    );
}


/*
|--------------------------------------------------------------------------
| Get Nominatim City
|--------------------------------------------------------------------------
*/

function getNominatimCity(address) {

    return (
        address.city
        || address.town
        || address.village
        || address.municipality
        || address.city_district
        || address.suburb
        || address.county
        || address.state_district
        || address.state
        || ''
    );
}


/*
|--------------------------------------------------------------------------
| Photon Location Title
|--------------------------------------------------------------------------
*/

function getPhotonLocationTitle(properties) {

    return (
        properties.name
        || properties.street
        || properties.locality
        || properties.district
        || properties.city
        || properties.county
        || properties.state
        || properties.country
        || branchLocationLabel
    );
}


/*
|--------------------------------------------------------------------------
| Photon Location Address
|--------------------------------------------------------------------------
*/

function getPhotonLocationAddress(properties) {

    const parts = [];

    let street = '';

    if (properties.housenumber) {
        street +=
            properties.housenumber;
    }

    if (properties.street) {

        if (street) {
            street += ' ';
        }

        street +=
            properties.street;
    }

    if (street) {
        parts.push(
            street
        );
    }

    if (
        properties.name
        && properties.name
        !== properties.street
    ) {
        parts.push(
            properties.name
        );
    }

    [
        properties.locality,
        properties.district,
        properties.city,
        properties.county,
        properties.state,
        properties.postcode,
        properties.country,
    ].forEach(
        function (value) {

            if (value) {
                parts.push(
                    value
                );
            }
        }
    );

    return removeDuplicateAddressParts(
        parts
    ).join(
        ', '
    );
}


/*
|--------------------------------------------------------------------------
| Remove Duplicate Address Parts
|--------------------------------------------------------------------------
*/

function removeDuplicateAddressParts(parts) {

    const cleanParts = [];

    parts.forEach(
        function (part) {

            const value =
                String(
                    part ?? ''
                ).trim();

            if (!value) {
                return;
            }

            const exists =
                cleanParts.some(
                    function (existingValue) {

                        return (
                            existingValue
                                .toLowerCase()
                            === value
                                .toLowerCase()
                        );
                    }
                );

            if (!exists) {
                cleanParts.push(
                    value
                );
            }
        }
    );

    return cleanParts;
}


/*
|--------------------------------------------------------------------------
| Hide Location Results
|--------------------------------------------------------------------------
*/

function hideLocationResults() {

    const resultsContainer =
        document.getElementById(
            'branch_location_results'
        );

    if (!resultsContainer) {
        return;
    }

    resultsContainer.classList.remove(
        'active'
    );
}


/*
|--------------------------------------------------------------------------
| Working Hours
|--------------------------------------------------------------------------
*/

function initializeBranchWorkingHours() {

    const workingHourRows =
        document.querySelectorAll(
            '[data-branch-working-hour]'
        );

    workingHourRows.forEach(
        function (row) {

            const scheduleInput =
                row.querySelector(
                    '[data-working-hour-schedule]'
                );

            const openInput =
                row.querySelector(
                    '[data-working-hour-open]'
                );

            const closeInput =
                row.querySelector(
                    '[data-working-hour-close]'
                );

            const timeFields =
                row.querySelectorAll(
                    '[data-working-hour-field]'
                );

            const messageContainer =
                row.querySelector(
                    '[data-working-hour-message]'
                );

            const messageText =
                row.querySelector(
                    '[data-working-hour-message-text]'
                );

            if (
                !scheduleInput
                || !openInput
                || !closeInput
                || !messageContainer
                || !messageText
            ) {
                return;
            }


            /*
            |--------------------------------------------------------------------------
            | Schedule Values
            |--------------------------------------------------------------------------
            */

            const regularValue =
                String(
                    scheduleInput.dataset.regularValue
                );

            const open24Value =
                String(
                    scheduleInput.dataset.open24Value
                );

            const closedValue =
                String(
                    scheduleInput.dataset.closedValue
                );


            /*
            |--------------------------------------------------------------------------
            | Update State
            |--------------------------------------------------------------------------
            */

            function updateWorkingHourState() {

                const scheduleValue =
                    String(
                        scheduleInput.value
                    );

                const isRegular =
                    scheduleValue === regularValue;

                const isOpen24Hours =
                    scheduleValue === open24Value;

                const isClosed =
                    scheduleValue === closedValue;


                /*
                |--------------------------------------------------------------------------
                | Time Fields
                |--------------------------------------------------------------------------
                */

                timeFields.forEach(
                    function (field) {

                        field.hidden =
                            !isRegular;
                    }
                );

                openInput.disabled =
                    !isRegular;

                closeInput.disabled =
                    !isRegular;


                /*
                |--------------------------------------------------------------------------
                | Schedule Message
                |--------------------------------------------------------------------------
                */

                if (isRegular) {

                    messageContainer.hidden =
                        true;

                    messageText.textContent =
                        '';

                } else if (isOpen24Hours) {

                    messageContainer.hidden =
                        false;

                    messageText.textContent =
                        messageContainer.dataset.open24Message;

                } else if (isClosed) {

                    messageContainer.hidden =
                        false;

                    messageText.textContent =
                        messageContainer.dataset.closedMessage;

                } else {

                    messageContainer.hidden =
                        true;

                    messageText.textContent =
                        '';
                }


                /*
                |--------------------------------------------------------------------------
                | Row State
                |--------------------------------------------------------------------------
                */

                row.classList.toggle(
                    'is-open-24-hours',
                    isOpen24Hours
                );

                row.classList.toggle(
                    'is-closed',
                    isClosed
                );
            }


            /*
            |--------------------------------------------------------------------------
            | Change
            |--------------------------------------------------------------------------
            */

            scheduleInput.addEventListener(
                'change',
                updateWorkingHourState
            );


            /*
            |--------------------------------------------------------------------------
            | Initial State
            |--------------------------------------------------------------------------
            */

            updateWorkingHourState();
        }
    );
}
