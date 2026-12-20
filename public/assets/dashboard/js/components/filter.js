/*
|--------------------------------------------------------------------------
| Advanced Filters
|--------------------------------------------------------------------------
*/

document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.querySelector('[data-advanced-filter-toggle]');
    const panel = document.querySelector('[data-advanced-filter-panel]');

    if (!toggle || !panel) {
        return;
    }

    toggle.addEventListener('click', () => {
        const isOpen = toggle.getAttribute('aria-expanded') === 'true';

        if (isOpen) {
            closeAdvancedFilter(toggle, panel);

            return;
        }

        openAdvancedFilter(toggle, panel);
    });
});


/*
|--------------------------------------------------------------------------
| Open Advanced Filter
|--------------------------------------------------------------------------
*/

function openAdvancedFilter(toggle, panel) {
    panel.hidden = false;

    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            panel.classList.add('is-open');
            toggle.classList.add('is-open');

            toggle.setAttribute(
                'aria-expanded',
                'true'
            );
        });
    });
}


/*
|--------------------------------------------------------------------------
| Close Advanced Filter
|--------------------------------------------------------------------------
*/

function closeAdvancedFilter(toggle, panel) {
    panel.classList.remove('is-open');
    toggle.classList.remove('is-open');

    toggle.setAttribute(
        'aria-expanded',
        'false'
    );

    const handleTransitionEnd = (event) => {
        if (
            event.target !== panel ||
            event.propertyName !== 'max-height'
        ) {
            return;
        }

        panel.hidden = true;

        panel.removeEventListener(
            'transitionend',
            handleTransitionEnd
        );
    };

    panel.addEventListener(
        'transitionend',
        handleTransitionEnd
    );
}
