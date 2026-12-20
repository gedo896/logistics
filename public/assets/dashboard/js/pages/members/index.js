/*
|--------------------------------------------------------------------------
| Members View Switch
|--------------------------------------------------------------------------
*/

document.addEventListener('DOMContentLoaded', () => {
    const buttons = document.querySelectorAll('[data-members-view]');
    const panels = document.querySelectorAll('[data-members-view-panel]');

    if (!buttons.length || !panels.length) {
        return;
    }

    buttons.forEach((button) => {
        button.addEventListener('click', () => {
            const view = button.dataset.membersView;

            switchMembersView(
                view,
                buttons
            );
        });
    });
});


/*
|--------------------------------------------------------------------------
| Switch Members View
|--------------------------------------------------------------------------
*/

function switchMembersView(view, buttons) {
    const currentPanel = document.querySelector(
        '[data-members-view-panel].is-active'
    );

    const targetPanel = document.querySelector(
        `[data-members-view-panel="${view}"]`
    );

    if (!targetPanel || currentPanel === targetPanel) {
        return;
    }

    updateMembersViewButtons(
        view,
        buttons
    );

    updateMembersViewInputs(view);
    updateMembersViewUrl(view);
    updateMembersViewLinks(view);

    if (!currentPanel) {
        showMembersViewPanel(targetPanel);

        return;
    }

    hideMembersViewPanel(
        currentPanel,
        () => {
            showMembersViewPanel(targetPanel);
        }
    );
}


/*
|--------------------------------------------------------------------------
| Show Members View Panel
|--------------------------------------------------------------------------
*/

function showMembersViewPanel(panel) {
    panel.hidden = false;

    panel.classList.remove(
        'is-leaving',
        'is-active'
    );

    panel.classList.add(
        'is-entering'
    );

    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            panel.classList.remove(
                'is-entering'
            );

            panel.classList.add(
                'is-active'
            );
        });
    });
}


/*
|--------------------------------------------------------------------------
| Hide Members View Panel
|--------------------------------------------------------------------------
*/

function hideMembersViewPanel(panel, callback) {
    const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    ).matches;

    if (reducedMotion) {
        panel.classList.remove(
            'is-active'
        );

        panel.hidden = true;

        callback();

        return;
    }

    panel.classList.remove(
        'is-active'
    );

    panel.classList.add(
        'is-leaving'
    );

    const handleTransitionEnd = (event) => {
        if (
            event.target !== panel ||
            event.propertyName !== 'opacity'
        ) {
            return;
        }

        panel.removeEventListener(
            'transitionend',
            handleTransitionEnd
        );

        panel.classList.remove(
            'is-leaving'
        );

        panel.hidden = true;

        callback();
    };

    panel.addEventListener(
        'transitionend',
        handleTransitionEnd
    );
}


/*
|--------------------------------------------------------------------------
| Update View Buttons
|--------------------------------------------------------------------------
*/

function updateMembersViewButtons(view, buttons) {
    buttons.forEach((button) => {
        const isActive =
            button.dataset.membersView === view;

        button.classList.toggle(
            'is-active',
            isActive
        );

        button.setAttribute(
            'aria-pressed',
            String(isActive)
        );
    });
}


/*
|--------------------------------------------------------------------------
| Update View Inputs
|--------------------------------------------------------------------------
*/

function updateMembersViewInputs(view) {
    document
        .querySelectorAll('[data-members-view-input]')
        .forEach((input) => {
            input.value = view;
        });
}


/*
|--------------------------------------------------------------------------
| Update Browser URL
|--------------------------------------------------------------------------
*/

function updateMembersViewUrl(view) {
    const url = new URL(
        window.location.href
    );

    url.searchParams.set(
        'view',
        view
    );

    window.history.replaceState(
        {},
        '',
        url.toString()
    );
}


/*
|--------------------------------------------------------------------------
| Update View Links
|--------------------------------------------------------------------------
*/

function updateMembersViewLinks(view) {
    document
        .querySelectorAll(
            '[data-members-view-reset], .app-pagination a'
        )
        .forEach((link) => {
            const url = new URL(
                link.href,
                window.location.href
            );

            url.searchParams.set(
                'view',
                view
            );

            link.href = url.toString();
        });
}


/*
|--------------------------------------------------------------------------
| Members Infinite Scroll
|--------------------------------------------------------------------------
*/

document.addEventListener('DOMContentLoaded', () => {
    initializeMembersInfiniteScroll();
});


/*
|--------------------------------------------------------------------------
| Initialize Infinite Scroll
|--------------------------------------------------------------------------
*/

function initializeMembersInfiniteScroll() {
    const sentinel = document.querySelector(
        '[data-members-infinite-scroll]'
    );

    if (!sentinel) {
        return;
    }

    const nextPageUrl =
        sentinel.dataset.nextPageUrl;

    if (!nextPageUrl) {
        showMembersInfiniteEnd(sentinel);

        return;
    }

    const observer = new IntersectionObserver(
        async (entries) => {
            const entry = entries[0];

            if (!entry.isIntersecting) {
                return;
            }

            await loadNextMembersPage(
                sentinel,
                observer
            );
        },
        {
            root: null,
            rootMargin: '250px 0px',
            threshold: 0
        }
    );

    observer.observe(sentinel);
}


/*
|--------------------------------------------------------------------------
| Load Next Members Page
|--------------------------------------------------------------------------
*/

async function loadNextMembersPage(
    sentinel,
    observer
) {
    if (
        sentinel.dataset.loading === 'true' ||
        !sentinel.dataset.nextPageUrl
    ) {
        return;
    }

    const url = sentinel.dataset.nextPageUrl;

    sentinel.dataset.loading = 'true';

    showMembersInfiniteLoader(
        sentinel,
        true
    );

    observer.unobserve(sentinel);

    try {
        const response = await fetch(
            url,
            {
                method: 'GET',
                headers: {
                    'X-Requested-With': 'XMLHttpRequest'
                }
            }
        );

        if (!response.ok) {
            throw new Error(
                `HTTP error: ${response.status}`
            );
        }

        const html = await response.text();

        appendMembersPage(
            html,
            sentinel
        );
    } catch (error) {
        console.error(
            'Failed to load members:',
            error
        );
    } finally {
        sentinel.dataset.loading = 'false';

        showMembersInfiniteLoader(
            sentinel,
            false
        );

        if (sentinel.dataset.nextPageUrl) {
            observer.observe(sentinel);
        }
    }
}


/*
|--------------------------------------------------------------------------
| Append Members Page
|--------------------------------------------------------------------------
*/

function appendMembersPage(
    html,
    sentinel
) {
    const parser = new DOMParser();

    const documentResponse = parser.parseFromString(
        html,
        'text/html'
    );

    appendMembersCards(
        documentResponse
    );

    appendMembersTableRows(
        documentResponse
    );

    updateMembersNextPageUrl(
        documentResponse,
        sentinel
    );
}


/*
|--------------------------------------------------------------------------
| Append Cards
|--------------------------------------------------------------------------
*/

function appendMembersCards(documentResponse) {
    const currentList = document.querySelector(
        '[data-members-list="cards"]'
    );

    const responseList = documentResponse.querySelector(
        '[data-members-list="cards"]'
    );

    if (!currentList || !responseList) {
        return;
    }

    const cards = Array.from(
        responseList.children
    );

    cards.forEach((card) => {
        card.classList.add(
            'is-infinite-added'
        );

        currentList.appendChild(card);
    });
}


/*
|--------------------------------------------------------------------------
| Append Table Rows
|--------------------------------------------------------------------------
*/

function appendMembersTableRows(documentResponse) {
    const currentList = document.querySelector(
        '[data-members-list="table"]'
    );

    const responseList = documentResponse.querySelector(
        '[data-members-list="table"]'
    );

    if (!currentList || !responseList) {
        return;
    }

    const rows = Array.from(
        responseList.children
    );

    rows.forEach((row) => {
        row.classList.add(
            'is-infinite-added'
        );

        currentList.appendChild(row);
    });
}


/*
|--------------------------------------------------------------------------
| Update Next Page URL
|--------------------------------------------------------------------------
*/

function updateMembersNextPageUrl(
    documentResponse,
    sentinel
) {
    const responseSentinel =
        documentResponse.querySelector(
            '[data-members-infinite-scroll]'
        );

    const nextPageUrl =
        responseSentinel?.dataset.nextPageUrl ?? '';

    sentinel.dataset.nextPageUrl =
        nextPageUrl;

    if (!nextPageUrl) {
        showMembersInfiniteEnd(
            sentinel
        );
    }
}


/*
|--------------------------------------------------------------------------
| Loader
|--------------------------------------------------------------------------
*/

function showMembersInfiniteLoader(
    sentinel,
    show
) {
    const loader = sentinel.querySelector(
        '[data-members-infinite-loader]'
    );

    if (!loader) {
        return;
    }

    loader.hidden = !show;
}


/*
|--------------------------------------------------------------------------
| End State
|--------------------------------------------------------------------------
*/

function showMembersInfiniteEnd(sentinel) {
    const end = sentinel.querySelector(
        '[data-members-infinite-end]'
    );

    if (!end) {
        return;
    }

    end.hidden = false;
}


/*
|--------------------------------------------------------------------------
| Member Image Preview
|--------------------------------------------------------------------------
*/

document.addEventListener('click', (event) => {

    const trigger =
        event.target.closest(
            '[data-member-image]'
        );

    if (trigger) {

        openMemberImagePreview(
            trigger
        );

        return;
    }


    const closeTrigger =
        event.target.closest(
            '[data-member-image-preview-close]'
        );

    if (closeTrigger) {

        closeMemberImagePreview();
    }

});


document.addEventListener('keydown', (event) => {

    if (event.key !== 'Escape') {
        return;
    }

    closeMemberImagePreview();

});


function openMemberImagePreview(trigger) {

    const preview =
        document.querySelector(
            '[data-member-image-preview]'
        );

    const image =
        preview?.querySelector(
            '[data-member-image-preview-image]'
        );

    if (!preview || !image) {
        return;
    }


    image.src =
        trigger.dataset.memberImage ?? '';

    image.alt =
        trigger.dataset.memberName ?? '';


    preview.hidden =
        false;


    document.body.style.overflow =
        'hidden';

}


function closeMemberImagePreview() {

    const preview =
        document.querySelector(
            '[data-member-image-preview]'
        );

    const image =
        preview?.querySelector(
            '[data-member-image-preview-image]'
        );

    if (!preview || preview.hidden) {
        return;
    }


    preview.hidden =
        true;


    if (image) {
        image.src = '';
        image.alt = '';
    }


    document.body.style.overflow =
        '';

}
