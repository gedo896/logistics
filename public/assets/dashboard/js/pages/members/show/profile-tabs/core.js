/*
|--------------------------------------------------------------------------
| Member Profile Tabs - Core
|--------------------------------------------------------------------------
|
| Responsibilities:
| - Tab registration
| - Tab navigation
| - AJAX loading
| - In-memory cache
| - Cursor pagination
| - Infinite scroll
| - Generic table rendering
| - Generic details modal
| - Shared helpers
|
|--------------------------------------------------------------------------
*/

(function () {
    'use strict';

    /*
    |--------------------------------------------------------------------------
    | Member Show
    |--------------------------------------------------------------------------
    */

    const memberShow =
        window.memberShow || {};

    const config =
        memberShow.getConfig
            ? memberShow.getConfig()
            : (
                window.memberShowConfig ||
                {}
            );

    const translations =
        config.translations || {};

    const escapeHtml =
        memberShow.escapeHtml ||
        function (value) {
            if (
                value === null ||
                value === undefined
            ) {
                return '';
            }

            const element =
                document.createElement('div');

            element.textContent =
                String(value);

            return element.innerHTML;
        };


    /*
    |--------------------------------------------------------------------------
    | Registry
    |--------------------------------------------------------------------------
    */

    const definitions =
        new Map();

    const states =
        new Map();

    let activeTab =
        'overview';

    let initialized =
        false;


    /*
    |--------------------------------------------------------------------------
    | Elements
    |--------------------------------------------------------------------------
    */

    let tabsContainer =
        null;

    let overviewPanel =
        null;

    let ajaxPanel =
        null;

    let content =
        null;

    let loading =
        null;

    let loadMoreTrigger =
        null;

    let detailsModal =
        null;

    let detailsModalTitle =
        null;

    let detailsModalBody =
        null;

    let observer =
        null;


    /*
    |--------------------------------------------------------------------------
    | Translation
    |--------------------------------------------------------------------------
    */

    /**
     * Get translated text.
     *
     * @param {string} key
     * @param {string} fallback
     *
     * @returns {string}
     */
    function trans(
        key,
        fallback = ''
    ) {
        return (
            translations[key] ||
            fallback
        );
    }


    /*
    |--------------------------------------------------------------------------
    | Tab Registration
    |--------------------------------------------------------------------------
    */

    /**
     * Register a profile tab.
     *
     * Definition:
     * {
     *     columns: [],
     *     renderRow: function,
     *     onContentClick?: function,
     *     onActivated?: function
     * }
     *
     * @param {string} tabName
     * @param {object} definition
     */
    function registerTab(
        tabName,
        definition
    ) {
        if (
            !tabName ||
            !definition ||
            typeof definition !==
            'object'
        ) {
            return;
        }

        definitions.set(
            tabName,
            definition
        );
    }


    /**
     * Get registered tab definition.
     *
     * @param {string} tabName
     *
     * @returns {object|null}
     */
    function getDefinition(
        tabName
    ) {
        return (
            definitions.get(
                tabName
            ) ||
            null
        );
    }


    /*
    |--------------------------------------------------------------------------
    | State
    |--------------------------------------------------------------------------
    */

    /**
     * Get tab state.
     *
     * @param {string} tabName
     * @param {string|null} url
     *
     * @returns {object}
     */
    function getState(
        tabName,
        url = null
    ) {
        if (
            !states.has(
                tabName
            )
        ) {
            states.set(
                tabName,
                {
                    url:
                    url,

                    initialized:
                        false,

                    html:
                        '',

                    items:
                        [],

                    rowCount:
                        0,

                    nextCursor:
                        null,

                    hasMore:
                        false,

                    loading:
                        false,

                    requestId:
                        0,

                    controller:
                        null,
                }
            );
        }

        const state =
            states.get(
                tabName
            );

        if (url) {
            state.url =
                url;
        }

        return state;
    }


    /**
     * Get active tab state.
     *
     * @returns {object|null}
     */
    function getActiveState() {
        return (
            states.get(
                activeTab
            ) ||
            null
        );
    }


    /**
     * Get active tab name.
     *
     * @returns {string}
     */
    function getActiveTab() {
        return activeTab;
    }


    /*
    |--------------------------------------------------------------------------
    | Request Helpers
    |--------------------------------------------------------------------------
    */

    /**
     * Build cursor pagination URL.
     *
     * @param {string} url
     * @param {string|null} cursor
     *
     * @returns {string}
     */
    function buildRequestUrl(
        url,
        cursor = null
    ) {
        const requestUrl =
            new URL(
                url,
                window.location.origin
            );

        if (cursor) {
            requestUrl.searchParams.set(
                'cursor',
                cursor
            );
        } else {
            requestUrl.searchParams.delete(
                'cursor'
            );
        }

        return requestUrl.toString();
    }


    /**
     * Build page-based pagination URL.
     *
     * Used by feature modules such as
     * subscription entitlement usage history.
     *
     * @param {string} url
     * @param {number} page
     *
     * @returns {string}
     */
    function buildPageRequestUrl(
        url,
        page = 1
    ) {
        const requestUrl =
            new URL(
                url,
                window.location.origin
            );

        requestUrl.searchParams.set(
            'page',
            String(page)
        );

        return requestUrl.toString();
    }


    /**
     * Fetch JSON response.
     *
     * @param {string} url
     * @param {AbortSignal|null} signal
     *
     * @returns {Promise<object>}
     */
    async function fetchJson(
        url,
        signal = null
    ) {
        const options = {
            method:
                'GET',

            headers: {
                'Accept':
                    'application/json',

                'X-Requested-With':
                    'XMLHttpRequest',
            },
        };

        if (signal) {
            options.signal =
                signal;
        }

        const response =
            await fetch(
                url,
                options
            );

        let result =
            null;

        try {
            result =
                await response.json();
        } catch (error) {
            throw new Error(
                'Invalid server response.'
            );
        }

        if (!response.ok) {
            throw new Error(
                result?.message ||
                `Request failed: ${response.status}`
            );
        }

        if (!result?.success) {
            throw new Error(
                result?.message ||
                trans(
                    'unableToLoadData',
                    'Unable to load data.'
                )
            );
        }

        return result;
    }


    /**
     * Fetch cursor-paginated profile tab.
     *
     * @param {string} url
     * @param {string|null} cursor
     * @param {AbortSignal|null} signal
     *
     * @returns {Promise<object>}
     */
    function fetchTabData(
        url,
        cursor = null,
        signal = null
    ) {
        return fetchJson(
            buildRequestUrl(
                url,
                cursor
            ),
            signal
        );
    }


    /*
    |--------------------------------------------------------------------------
    | Request Cancellation
    |--------------------------------------------------------------------------
    */

    /**
     * Abort active request for state.
     *
     * @param {object|null} state
     */
    function abortStateRequest(
        state
    ) {
        if (!state) {
            return;
        }

        if (state.controller) {
            state.controller.abort();
        }

        state.controller =
            null;

        state.loading =
            false;

        state.requestId++;
    }


    /*
    |--------------------------------------------------------------------------
    | Status Helpers
    |--------------------------------------------------------------------------
    */

    /**
     * Get status label.
     *
     * @param {*} status
     *
     * @returns {string}
     */
    function getStatusLabel(
        status
    ) {
        if (!status) {
            return '-';
        }

        if (
            typeof status ===
            'object'
        ) {
            return (
                status.label ||
                status.value ||
                '-'
            );
        }

        return String(
            status
        );
    }


    /**
     * Render status badge.
     *
     * @param {*} status
     *
     * @returns {string}
     */
    function renderStatusBadge(
        status
    ) {
        if (!status) {
            return '-';
        }

        return `
            <span
                class="kt-badge kt-badge-sm kt-badge-outline"
            >
                ${escapeHtml(
            getStatusLabel(
                status
            )
        )}
            </span>
        `;
    }


    /*
    |--------------------------------------------------------------------------
    | Details Helpers
    |--------------------------------------------------------------------------
    */

    /**
     * Render detail item.
     *
     * @param {string} label
     * @param {*} value
     * @param {object} options
     *
     * @returns {string}
     */
    function renderDetailItem(
        label,
        value,
        options = {}
    ) {
        const direction =
            options.ltr
                ? 'dir="ltr"'
                : '';

        const displayValue =
            value === null ||
            value === undefined ||
            value === ''
                ? '-'
                : value;

        return `
            <div class="app-member-detail-item">

                <span class="app-member-detail-label">
                    ${escapeHtml(
            label
        )}
                </span>

                <span
                    class="app-member-detail-value"
                    ${direction}
                >
                    ${escapeHtml(
            displayValue
        )}
                </span>

            </div>
        `;
    }


    /*
    |--------------------------------------------------------------------------
    | Generic Details Modal
    |--------------------------------------------------------------------------
    */

    /**
     * Open generic details modal.
     *
     * @param {string} title
     * @param {string} html
     */
    function openDetailsModal(
        title,
        html
    ) {
        if (
            !detailsModal ||
            !detailsModalTitle ||
            !detailsModalBody
        ) {
            return;
        }

        detailsModalTitle.textContent =
            title || '';

        detailsModalBody.innerHTML =
            html || '';

        detailsModal.hidden =
            false;

        document.body.classList.add(
            'app-modal-open'
        );
    }


    /**
     * Close generic details modal.
     */
    function closeDetailsModal() {
        if (!detailsModal) {
            return;
        }

        /*
        |--------------------------------------------------------------------------
        | Notify Feature Modules
        |--------------------------------------------------------------------------
        */

        document.dispatchEvent(
            new CustomEvent(
                'member:details-modal-closing'
            )
        );

        detailsModal.hidden =
            true;

        if (detailsModalTitle) {
            detailsModalTitle.textContent =
                '';
        }

        if (detailsModalBody) {
            detailsModalBody.innerHTML =
                '';
        }

        document.body.classList.remove(
            'app-modal-open'
        );
    }


    /**
     * Get generic modal elements.
     *
     * @returns {{
     *     modal: HTMLElement|null,
     *     title: HTMLElement|null,
     *     body: HTMLElement|null
     * }}
     */
    function getDetailsModal() {
        return {
            modal:
            detailsModal,

            title:
            detailsModalTitle,

            body:
            detailsModalBody,
        };
    }


    /*
    |--------------------------------------------------------------------------
    | Loading
    |--------------------------------------------------------------------------
    */

    /**
     * Refresh loading indicator.
     */
    function refreshLoading() {
        if (!loading) {
            return;
        }

        if (
            activeTab ===
            'overview'
        ) {
            loading.hidden =
                true;

            return;
        }

        const state =
            states.get(
                activeTab
            );

        loading.hidden =
            !state?.loading;
    }


    /*
    |--------------------------------------------------------------------------
    | Navigation
    |--------------------------------------------------------------------------
    */

    /**
     * Get available tab buttons.
     *
     * @returns {HTMLElement[]}
     */
    function getTabs() {
        if (!tabsContainer) {
            return [];
        }

        return Array.from(
            tabsContainer.querySelectorAll(
                '[data-member-tab]:not([disabled])'
            )
        );
    }


    /**
     * Set active tab button.
     *
     * @param {string} tabName
     */
    function setActiveTabButton(
        tabName
    ) {
        getTabs().forEach(
            function (tab) {
                const isActive =
                    tab.dataset
                        .memberTab ===
                    tabName;

                tab.classList.toggle(
                    'active',
                    isActive
                );

                tab.setAttribute(
                    'aria-selected',
                    isActive
                        ? 'true'
                        : 'false'
                );
            }
        );
    }


    /**
     * Update URL hash.
     *
     * @param {string} tabName
     */
    function updateHash(
        tabName
    ) {
        const url =
            new URL(
                window.location.href
            );

        if (
            tabName ===
            'overview'
        ) {
            url.hash =
                '';
        } else {
            url.hash =
                tabName;
        }

        window.history.replaceState(
            null,
            '',
            url
        );
    }


    /**
     * Show AJAX panel.
     */
    function showAjaxPanel() {
        if (overviewPanel) {
            overviewPanel.hidden =
                true;
        }

        if (ajaxPanel) {
            ajaxPanel.hidden =
                false;
        }
    }


    /**
     * Save tab HTML in memory.
     *
     * @param {string} tabName
     */
    function saveTabHtml(
        tabName
    ) {
        if (!content) {
            return;
        }

        const state =
            states.get(
                tabName
            );

        if (!state) {
            return;
        }

        state.html =
            content.innerHTML;
    }


    /**
     * Show overview.
     *
     * @param {boolean} updateUrl
     */
    function showOverview(
        updateUrl = true
    ) {
        if (
            activeTab !==
            'overview'
        ) {
            saveTabHtml(
                activeTab
            );

            abortStateRequest(
                states.get(
                    activeTab
                )
            );
        }

        activeTab =
            'overview';

        setActiveTabButton(
            'overview'
        );

        if (overviewPanel) {
            overviewPanel.hidden =
                false;
        }

        if (ajaxPanel) {
            ajaxPanel.hidden =
                true;
        }

        if (updateUrl) {
            updateHash(
                'overview'
            );
        }

        refreshLoading();

        document.dispatchEvent(
            new CustomEvent(
                'member:profile-tab-changed',
                {
                    detail: {
                        tab:
                            'overview',
                    },
                }
            )
        );
    }


    /*
    |--------------------------------------------------------------------------
    | Table Rendering
    |--------------------------------------------------------------------------
    */

    /**
     * Render empty table state.
     *
     * @param {number} columnCount
     *
     * @returns {string}
     */
    function renderEmptyState(
        columnCount
    ) {
        return `
            <tr data-empty-row>
                <td
                    colspan="${columnCount}"
                    class="table-empty"
                >
                    ${escapeHtml(
            trans(
                'noDataFound',
                'No data found.'
            )
        )}
                </td>
            </tr>
        `;
    }


    /**
     * Render rows for tab.
     *
     * @param {string} tabName
     * @param {object[]} items
     * @param {number} startIndex
     * @param {number} itemOffset
     *
     * @returns {string}
     */
    function renderRows(
        tabName,
        items,
        startIndex = 1,
        itemOffset = 0
    ) {
        const definition =
            getDefinition(
                tabName
            );

        if (
            !definition ||
            typeof definition.renderRow !==
            'function' ||
            !Array.isArray(
                items
            )
        ) {
            return '';
        }

        return items
            .map(
                function (
                    item,
                    index
                ) {
                    return definition.renderRow(
                        item,
                        startIndex +
                        index,
                        itemOffset +
                        index
                    );
                }
            )
            .join('');
    }


    /**
     * Render profile tab table.
     *
     * @param {string} tabName
     * @param {object[]} items
     *
     * @returns {string}
     */
    function renderTable(
        tabName,
        items
    ) {
        const definition =
            getDefinition(
                tabName
            );

        if (
            !definition ||
            !Array.isArray(
                definition.columns
            )
        ) {
            return '';
        }

        const headers =
            definition.columns
                .map(
                    function (
                        column
                    ) {
                        return `
                            <th
                                class="${escapeHtml(
                            column.className ||
                            ''
                        )}"
                            >
                                ${escapeHtml(
                            column.label
                        )}
                            </th>
                        `;
                    }
                )
                .join('');

        const rows =
            renderRows(
                tabName,
                items
            );

        return `
            <div
                class="app-member-tab-table-card"
                data-member-table="${escapeHtml(
            tabName
        )}"
            >

                <div
                    class="app-member-tab-table-responsive"
                >

                    <table class="app-table">

                        <thead>
                            <tr>
                                ${headers}
                            </tr>
                        </thead>

                        <tbody data-member-table-body>
                            ${
            rows ||
            renderEmptyState(
                definition
                    .columns
                    .length
            )
        }
                        </tbody>

                    </table>

                </div>

            </div>
        `;
    }


    /*
    |--------------------------------------------------------------------------
    | Error
    |--------------------------------------------------------------------------
    */

    /**
     * Render tab error.
     *
     * @param {string} message
     */
    function renderError(
        message
    ) {
        if (!content) {
            return;
        }

        content.innerHTML = `
            <div class="app-member-tab-table-card">

                <div class="table-empty">

                    ${escapeHtml(
            message ||
            trans(
                'unableToLoadData',
                'Unable to load data.'
            )
        )}

                </div>

            </div>
        `;
    }


    /*
    |--------------------------------------------------------------------------
    | Initial Load
    |--------------------------------------------------------------------------
    */

    /**
     * Load first page of a tab.
     *
     * @param {string} tabName
     * @param {string} url
     * @param {boolean} updateUrl
     */
    async function loadInitialTab(
        tabName,
        url,
        updateUrl = true
    ) {
        const definition =
            getDefinition(
                tabName
            );

        if (!definition) {
            console.error(
                `Member profile tab is not registered: ${tabName}`
            );

            return;
        }

        if (
            activeTab !==
            'overview' &&
            activeTab !==
            tabName
        ) {
            saveTabHtml(
                activeTab
            );

            abortStateRequest(
                states.get(
                    activeTab
                )
            );
        }

        activeTab =
            tabName;

        setActiveTabButton(
            tabName
        );

        showAjaxPanel();

        if (updateUrl) {
            updateHash(
                tabName
            );
        }

        const state =
            getState(
                tabName,
                url
            );

        /*
        |--------------------------------------------------------------------------
        | Cache
        |--------------------------------------------------------------------------
        */

        if (
            state.initialized
        ) {
            if (content) {
                content.innerHTML =
                    state.html;
            }

            refreshLoading();

            notifyTabActivated(
                tabName,
                state
            );

            return;
        }


        /*
        |--------------------------------------------------------------------------
        | Request
        |--------------------------------------------------------------------------
        */

        abortStateRequest(
            state
        );

        if (content) {
            content.innerHTML =
                '';
        }

        state.loading =
            true;

        const requestId =
            ++state.requestId;

        const controller =
            new AbortController();

        state.controller =
            controller;

        refreshLoading();

        try {
            const result =
                await fetchTabData(
                    state.url,
                    null,
                    controller.signal
                );

            if (
                requestId !==
                state.requestId
            ) {
                return;
            }

            const items =
                Array.isArray(
                    result.data
                )
                    ? result.data
                    : [];

            state.items =
                items;

            state.rowCount =
                items.length;

            state.nextCursor =
                result.pagination
                    ?.next_cursor ??
                null;

            state.hasMore =
                Boolean(
                    result.pagination
                        ?.has_more
                );

            state.initialized =
                true;

            state.html =
                renderTable(
                    tabName,
                    items
                );

            if (
                activeTab ===
                tabName &&
                content
            ) {
                content.innerHTML =
                    state.html;
            }

            notifyTabActivated(
                tabName,
                state
            );
        } catch (error) {
            if (
                error.name ===
                'AbortError'
            ) {
                return;
            }

            console.error(
                'Member profile tab error:',
                error
            );

            if (
                activeTab ===
                tabName
            ) {
                renderError(
                    error.message
                );
            }
        } finally {
            if (
                requestId ===
                state.requestId
            ) {
                state.loading =
                    false;

                state.controller =
                    null;
            }

            refreshLoading();
        }
    }


    /*
    |--------------------------------------------------------------------------
    | Tab Activated
    |--------------------------------------------------------------------------
    */

    /**
     * Notify tab-specific module.
     *
     * @param {string} tabName
     * @param {object} state
     */
    function notifyTabActivated(
        tabName,
        state
    ) {
        const definition =
            getDefinition(
                tabName
            );

        if (
            definition &&
            typeof definition.onActivated ===
            'function'
        ) {
            definition.onActivated(
                state,
                api
            );
        }

        document.dispatchEvent(
            new CustomEvent(
                'member:profile-tab-changed',
                {
                    detail: {
                        tab:
                        tabName,

                        state:
                        state,
                    },
                }
            )
        );
    }


    /*
    |--------------------------------------------------------------------------
    | Load More
    |--------------------------------------------------------------------------
    */

    /**
     * Load next cursor page.
     */
    async function loadMore() {
        if (
            activeTab ===
            'overview'
        ) {
            return;
        }

        const tabName =
            activeTab;

        const state =
            states.get(
                tabName
            );

        if (
            !state ||
            !state.initialized ||
            state.loading ||
            !state.hasMore ||
            !state.nextCursor ||
            !state.url
        ) {
            return;
        }

        const cursor =
            state.nextCursor;

        abortStateRequest(
            state
        );

        state.loading =
            true;

        const requestId =
            ++state.requestId;

        const controller =
            new AbortController();

        state.controller =
            controller;

        refreshLoading();

        try {
            const result =
                await fetchTabData(
                    state.url,
                    cursor,
                    controller.signal
                );

            if (
                requestId !==
                state.requestId
            ) {
                return;
            }

            const items =
                Array.isArray(
                    result.data
                )
                    ? result.data
                    : [];

            state.nextCursor =
                result.pagination
                    ?.next_cursor ??
                null;

            state.hasMore =
                Boolean(
                    result.pagination
                        ?.has_more
                );

            const oldRowCount =
                state.rowCount;

            const rows =
                renderRows(
                    tabName,
                    items,
                    oldRowCount + 1,
                    oldRowCount
                );

            state.items.push(
                ...items
            );

            state.rowCount +=
                items.length;

            if (
                activeTab ===
                tabName &&
                rows &&
                content
            ) {
                const tableBody =
                    content.querySelector(
                        '[data-member-table-body]'
                    );

                if (tableBody) {
                    const emptyRow =
                        tableBody.querySelector(
                            '[data-empty-row]'
                        );

                    emptyRow?.remove();

                    tableBody.insertAdjacentHTML(
                        'beforeend',
                        rows
                    );

                    state.html =
                        content.innerHTML;
                }
            }
        } catch (error) {
            if (
                error.name ===
                'AbortError'
            ) {
                return;
            }

            console.error(
                'Member profile pagination error:',
                error
            );
        } finally {
            if (
                requestId ===
                state.requestId
            ) {
                state.loading =
                    false;

                state.controller =
                    null;
            }

            refreshLoading();
        }
    }


    /*
    |--------------------------------------------------------------------------
    | Cache
    |--------------------------------------------------------------------------
    */

    /**
     * Invalidate one tab cache.
     *
     * @param {string} tabName
     */
    function invalidateTabState(
        tabName
    ) {
        const state =
            states.get(
                tabName
            );

        if (!state) {
            return;
        }

        abortStateRequest(
            state
        );

        state.initialized =
            false;

        state.html =
            '';

        state.items =
            [];

        state.rowCount =
            0;

        state.nextCursor =
            null;

        state.hasMore =
            false;
    }


    /**
     * Reload tab.
     *
     * @param {string} tabName
     */
    function reloadTab(
        tabName
    ) {
        const state =
            states.get(
                tabName
            );

        if (
            !state ||
            !state.url
        ) {
            return;
        }

        invalidateTabState(
            tabName
        );

        if (
            activeTab !==
            tabName
        ) {
            return;
        }

        loadInitialTab(
            tabName,
            state.url,
            false
        );
    }


    /*
    |--------------------------------------------------------------------------
    | Content Click
    |--------------------------------------------------------------------------
    */

    /**
     * Delegate content events to active feature module.
     *
     * @param {MouseEvent} event
     */
    function handleContentClick(
        event
    ) {
        const definition =
            getDefinition(
                activeTab
            );

        if (
            !definition ||
            typeof definition.onContentClick !==
            'function'
        ) {
            return;
        }

        const state =
            states.get(
                activeTab
            );

        definition.onContentClick(
            event,
            state,
            api
        );
    }


    /*
    |--------------------------------------------------------------------------
    | Tab Click
    |--------------------------------------------------------------------------
    */

    /**
     * Handle tab click.
     *
     * @param {MouseEvent} event
     */
    function handleTabClick(
        event
    ) {
        const tab =
            event.target.closest(
                '[data-member-tab]:not([disabled])'
            );

        if (
            !tab ||
            !tabsContainer?.contains(
                tab
            )
        ) {
            return;
        }

        event.preventDefault();

        const tabName =
            tab.dataset
                .memberTab;

        if (!tabName) {
            return;
        }

        if (
            tabName ===
            activeTab
        ) {
            return;
        }

        if (
            tabName ===
            'overview'
        ) {
            showOverview();

            return;
        }

        const url =
            tab.dataset
                .url;

        if (!url) {
            console.error(
                `Missing data-url for member tab: ${tabName}`
            );

            return;
        }

        loadInitialTab(
            tabName,
            url
        );
    }


    /*
    |--------------------------------------------------------------------------
    | Modal Events
    |--------------------------------------------------------------------------
    */

    /**
     * Handle generic modal close.
     *
     * @param {MouseEvent} event
     */
    function handleDetailsModalClick(
        event
    ) {
        const closeButton =
            event.target.closest(
                '[data-member-details-close]'
            );

        if (!closeButton) {
            return;
        }

        closeDetailsModal();
    }


    /**
     * Close modal using Escape.
     *
     * @param {KeyboardEvent} event
     */
    function handleKeyDown(
        event
    ) {
        if (
            event.key !==
            'Escape'
        ) {
            return;
        }

        if (
            !detailsModal ||
            detailsModal.hidden
        ) {
            return;
        }

        closeDetailsModal();
    }


    /*
    |--------------------------------------------------------------------------
    | Initial Hash
    |--------------------------------------------------------------------------
    */

    /**
     * Open initial tab from URL hash.
     */
    function openInitialTabFromHash() {
        const tabName =
            window.location.hash
                .replace(
                    '#',
                    ''
                )
                .trim();

        if (
            !tabName ||
            tabName ===
            'overview'
        ) {
            return;
        }

        const tab =
            getTabs().find(
                function (
                    currentTab
                ) {
                    return (
                        currentTab
                            .dataset
                            .memberTab ===
                        tabName
                    );
                }
            );

        if (!tab) {
            return;
        }

        const url =
            tab.dataset
                .url;

        if (
            !url ||
            !definitions.has(
                tabName
            )
        ) {
            return;
        }

        loadInitialTab(
            tabName,
            url,
            false
        );
    }


    /*
    |--------------------------------------------------------------------------
    | Initialize
    |--------------------------------------------------------------------------
    */

    /**
     * Initialize member profile tabs.
     */
    function init() {
        if (initialized) {
            return;
        }

        tabsContainer =
            document.getElementById(
                'member_profile_tabs'
            );

        overviewPanel =
            document.getElementById(
                'member_tab_overview'
            );

        ajaxPanel =
            document.getElementById(
                'member_tab_ajax'
            );

        content =
            document.getElementById(
                'member_tab_content'
            );

        loading =
            document.getElementById(
                'member_tab_loading'
            );

        loadMoreTrigger =
            document.getElementById(
                'member_tab_load_more_trigger'
            );

        detailsModal =
            document.getElementById(
                'member_details_modal'
            );

        detailsModalTitle =
            document.getElementById(
                'member_details_modal_title'
            );

        detailsModalBody =
            document.getElementById(
                'member_details_modal_body'
            );

        if (
            !tabsContainer ||
            !overviewPanel ||
            !ajaxPanel ||
            !content ||
            !loading ||
            !loadMoreTrigger
        ) {
            return;
        }

        initialized =
            true;


        /*
        |--------------------------------------------------------------------------
        | Events
        |--------------------------------------------------------------------------
        */

        tabsContainer.addEventListener(
            'click',
            handleTabClick
        );

        content.addEventListener(
            'click',
            handleContentClick
        );

        detailsModal?.addEventListener(
            'click',
            handleDetailsModalClick
        );

        document.addEventListener(
            'keydown',
            handleKeyDown
        );


        /*
        |--------------------------------------------------------------------------
        | Infinite Scroll
        |--------------------------------------------------------------------------
        */

        observer =
            new IntersectionObserver(
                function (entries) {
                    const entry =
                        entries[0];

                    if (
                        !entry ||
                        !entry.isIntersecting
                    ) {
                        return;
                    }

                    loadMore();
                },
                {
                    root:
                        null,

                    rootMargin:
                        '300px 0px',

                    threshold:
                        0,
                }
            );

        observer.observe(
            loadMoreTrigger
        );


        /*
        |--------------------------------------------------------------------------
        | Initial Tab
        |--------------------------------------------------------------------------
        */

        openInitialTabFromHash();
    }


    /*
    |--------------------------------------------------------------------------
    | Public API
    |--------------------------------------------------------------------------
    */

    const api = {
        registerTab,

        getDefinition,

        getState,

        getActiveState,

        getActiveTab,

        invalidateTabState,

        reloadTab,

        loadInitialTab,

        showOverview,

        fetchJson,

        fetchTabData,

        buildRequestUrl,

        buildPageRequestUrl,

        trans,

        escapeHtml,

        getStatusLabel,

        renderStatusBadge,

        renderDetailItem,

        renderRows,

        renderTable,

        openDetailsModal,

        closeDetailsModal,

        getDetailsModal,

        getConfig:
            function () {
                return config;
            },

        getContentElement:
            function () {
                return content;
            },

        isInitialized:
            function () {
                return initialized;
            },
    };


    /*
    |--------------------------------------------------------------------------
    | Global
    |--------------------------------------------------------------------------
    */

    window.MemberProfileTabs = api;


    /*
    |--------------------------------------------------------------------------
    | DOM Ready
    |--------------------------------------------------------------------------
    */

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
