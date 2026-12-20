document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('group-class-sessions-container');
    const tableBody = document.getElementById('group-class-sessions-table-body');
    const loading = document.getElementById('group-class-sessions-loading');
    const sentinel = document.getElementById('group-class-sessions-scroll-sentinel');

    if (!container || !tableBody || !loading || !sentinel) {
        return;
    }

    let nextPageUrl = container.dataset.nextPageUrl || null;
    let isLoading = false;


    /*
    |--------------------------------------------------------------------------
    | Build Next Page URL
    |--------------------------------------------------------------------------
    */

    const buildNextPageUrl = (url) => {
        if (!url) {
            return null;
        }

        const nextUrl = new URL(url, window.location.origin);
        const currentUrl = new URL(window.location.href);

        currentUrl.searchParams.forEach((value, key) => {
            if (key !== 'page') {
                nextUrl.searchParams.set(key, value);
            }
        });

        return nextUrl.toString();
    };


    /*
    |--------------------------------------------------------------------------
    | Loading State
    |--------------------------------------------------------------------------
    */

    const setLoading = (state) => {
        isLoading = state;

        loading.classList.toggle(
            'hidden',
            !state
        );
    };


    /*
    |--------------------------------------------------------------------------
    | Load Next Page
    |--------------------------------------------------------------------------
    */

    const loadNextPage = async () => {
        if (isLoading || !nextPageUrl) {
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(
                buildNextPageUrl(nextPageUrl),
                {
                    headers: {
                        'X-Requested-With': 'XMLHttpRequest',
                    },
                }
            );

            if (!response.ok) {
                throw new Error(
                    `Failed to load group class sessions: ${response.status}`
                );
            }

            const html = await response.text();

            const documentParser = new DOMParser();

            const nextDocument = documentParser.parseFromString(
                html,
                'text/html'
            );

            const nextTableBody = nextDocument.getElementById(
                'group-class-sessions-table-body'
            );

            const nextContainer = nextDocument.getElementById(
                'group-class-sessions-container'
            );

            if (!nextTableBody || !nextContainer) {
                nextPageUrl = null;

                return;
            }

            Array
                .from(nextTableBody.children)
                .forEach((row) => {
                    tableBody.appendChild(
                        document.importNode(
                            row,
                            true
                        )
                    );
                });

            nextPageUrl = nextContainer.dataset.nextPageUrl || null;

            if (!nextPageUrl) {
                observer.disconnect();
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };


    /*
    |--------------------------------------------------------------------------
    | Infinite Scroll
    |--------------------------------------------------------------------------
    */

    const observer = new IntersectionObserver(
        (entries) => {
            if (
                entries[0]?.isIntersecting &&
                nextPageUrl &&
                !isLoading
            ) {
                loadNextPage();
            }
        },
        {
            root: null,
            rootMargin: '300px 0px',
            threshold: 0,
        }
    );

    if (nextPageUrl) {
        observer.observe(sentinel);
    }
});
