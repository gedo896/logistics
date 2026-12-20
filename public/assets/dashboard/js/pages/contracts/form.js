document.addEventListener('DOMContentLoaded', () => {

    /*
    |--------------------------------------------------------------------------
    | Contract Template Form
    |--------------------------------------------------------------------------
    */

    const form = document.querySelector(
        '#create_contract_template_form, #edit_contract_template_form'
    );

    if (!form) {
        return;
    }


    /*
    |--------------------------------------------------------------------------
    | Elements
    |--------------------------------------------------------------------------
    */

    const variableButtons = form.querySelectorAll(
        '[data-contract-variable]'
    );

    const variableSearch = form.querySelector(
        '[data-contract-variable-search]'
    );

    const variableGroups = form.querySelectorAll(
        '[data-contract-variable-group]'
    );

    const previewButtons = document.querySelectorAll(
        '[data-contract-preview]'
    );

    const previewModal = document.querySelector(
        '#contract-preview-modal'
    );

    const previewContent = previewModal?.querySelector(
        '[data-contract-preview-content]'
    );

    const previewTerms = previewModal?.querySelector(
        '[data-contract-preview-terms]'
    );

    const previewTermsWrapper = previewModal?.querySelector(
        '[data-contract-preview-terms-wrapper]'
    );

    const previewCloseButtons = previewModal?.querySelectorAll(
        '[data-contract-preview-close]'
    ) ?? [];

    const previewSignatures = previewModal?.querySelector(
        '[data-contract-preview-signatures]'
    );

    const previewMemberSignature = previewModal?.querySelector(
        '[data-contract-member-signature]'
    );

    const previewStaffSignature = previewModal?.querySelector(
        '[data-contract-staff-signature]'
    );

    const memberSignatureInput = form.querySelector(
        '[name="requires_member_signature"][type="checkbox"]'
    );

    const staffSignatureInput = form.querySelector(
        '[name="requires_staff_signature"][type="checkbox"]'
    );

    const csrfToken = document
        .querySelector('meta[name="csrf-token"]')
        ?.getAttribute('content');


    /*
    |--------------------------------------------------------------------------
    | State
    |--------------------------------------------------------------------------
    */

    let activeEditor = 'contract_content_editor';


    /*
    |--------------------------------------------------------------------------
    | TinyMCE
    |--------------------------------------------------------------------------
    */

    /**
     * Initialize a TinyMCE editor.
     *
     * @param {string} selector
     * @param {number} height
     *
     * @return {void}
     */
    const initializeEditor = (
        selector,
        height
    ) => {

        tinymce.init({
            selector: selector,
            height: height,
            menubar: false,
            branding: false,
            promotion: false,
            resize: true,

            directionality:
                window.contractTemplateConfig?.locale === 'ar'
                    ? 'rtl'
                    : 'ltr',

            plugins: [
                'advlist',
                'autolink',
                'lists',
                'link',
                'table',
                'code',
                'fullscreen',
                'preview',
                'searchreplace',
            ],

            toolbar:
                'undo redo | blocks fontfamily fontsize | ' +
                'bold italic underline | ' +
                'forecolor backcolor | ' +
                'alignleft aligncenter alignright alignjustify | ' +
                'bullist numlist | ' +
                'table link | ' +
                'removeformat | code fullscreen',

            font_family_formats:
                'Arial=Arial,sans-serif;' +
                'Tahoma=Tahoma,sans-serif;' +
                'Times New Roman=Times New Roman,serif',

            content_style: `
                body {
                    font-family: Tahoma, Arial, sans-serif;
                    font-size: 14px;
                    line-height: 1.9;
                    padding: 24px;
                    color: #252f4a;
                }

                p {
                    margin: 0 0 14px;
                }

                table {
                    width: 100%;
                    border-collapse: collapse;
                }

                table td,
                table th {
                    padding: 8px;
                    border: 1px solid #e4e6ef;
                }
            `,

            setup: (editor) => {

                editor.on('focus', () => {
                    activeEditor = editor.id;
                });

                editor.on(
                    'change input undo redo',
                    () => {
                        editor.save();
                    }
                );
            },
        });
    };


    /**
     * Initialize contract editors.
     *
     * @return {void}
     */
    const initializeEditors = () => {

        initializeEditor(
            '#contract_content_editor',
            650
        );

        initializeEditor(
            '#contract_terms_editor',
            300
        );
    };


    /*
    |--------------------------------------------------------------------------
    | Variables
    |--------------------------------------------------------------------------
    */

    /**
     * Insert a contract variable into the active TinyMCE editor.
     *
     * @param {string} variable
     *
     * @return {void}
     */
    const insertVariable = (variable) => {

        const editor = tinymce.get(activeEditor)
            ?? tinymce.get('contract_content_editor');

        if (!editor) {
            return;
        }

        editor.focus();

        editor.insertContent(
            variable
        );

        editor.save();
    };


    /**
     * Filter contract variables.
     *
     * @param {string} search
     *
     * @return {void}
     */
    const filterVariables = (search) => {

        const query = search
            .trim()
            .toLowerCase();

        variableGroups.forEach((group) => {

            const items = group.querySelectorAll(
                '[data-contract-variable]'
            );

            let visibleItems = 0;

            items.forEach((item) => {

                const label = (
                    item.dataset.contractVariableLabel ?? ''
                ).toLowerCase();

                const variable = (
                    item.dataset.contractVariable ?? ''
                ).toLowerCase();

                const visible =
                    !query
                    || label.includes(query)
                    || variable.includes(query);

                item.classList.toggle(
                    'hidden',
                    !visible
                );

                if (visible) {
                    visibleItems++;
                }
            });

            group.classList.toggle(
                'hidden',
                visibleItems === 0
            );
        });
    };


    /*
    |--------------------------------------------------------------------------
    | Preview Content Cleanup
    |--------------------------------------------------------------------------
    */

    /**
     * Remove empty elements generated by TinyMCE from preview content.
     *
     * @param {HTMLElement|null} container
     *
     * @return {void}
     */
    const cleanupPreviewContent = (container) => {

        if (!container) {
            return;
        }

        const removableElements = container.querySelectorAll(
            'p, div, table'
        );

        removableElements.forEach((element) => {

            const text = (
                element.textContent ?? ''
            )
                .replace(/\u00a0/g, '')
                .trim();

            const hasMedia = element.querySelector(
                'img, video, iframe, svg'
            );

            const hasMeaningfulInput = element.querySelector(
                'input, textarea, select'
            );

            if (
                !text
                && !hasMedia
                && !hasMeaningfulInput
            ) {
                element.remove();
            }
        });
    };


    /**
     * Remove empty elements from contract terms preview.
     *
     * @param {HTMLElement|null} container
     *
     * @return {void}
     */
    const cleanupPreviewTerms = (container) => {

        if (!container) {
            return;
        }

        container
            .querySelectorAll('p, div, table')
            .forEach((element) => {

                const text = (
                    element.textContent ?? ''
                )
                    .replace(/\u00a0/g, '')
                    .trim();

                const hasContent = element.querySelector(
                    'img, video, iframe, svg'
                );

                if (
                    !text
                    && !hasContent
                ) {
                    element.remove();
                }
            });
    };


    /*
    |--------------------------------------------------------------------------
    | Preview Variables
    |--------------------------------------------------------------------------
    */

    /**
     * Update preview interface values from sample contract variables.
     *
     * @param {Object<string, string>} variables
     *
     * @return {void}
     */
    const updatePreviewVariables = (variables) => {

        if (!previewModal) {
            return;
        }

        const values = {
            '[data-contract-preview-member-name]':
            variables.MEMBER_NAME,

            '[data-contract-preview-member-code]':
            variables.MEMBER_CODE,

            '[data-contract-preview-member-mobile]':
            variables.MEMBER_MOBILE,

            '[data-contract-preview-plan]':
            variables.PLAN_NAME,

            '[data-contract-preview-number]':
            variables.CONTRACT_NUMBER,

            '[data-contract-preview-date]':
            variables.CONTRACT_DATE,

            '[data-contract-preview-branch]':
            variables.BRANCH_NAME,

            '[data-contract-preview-meta-branch]':
            variables.BRANCH_NAME,

            '[data-contract-preview-signature-member]':
            variables.MEMBER_NAME,

            '[data-contract-preview-branch-address]':
            variables.BRANCH_ADDRESS,
        };

        Object.entries(values).forEach(
            ([selector, value]) => {

                if (
                    value === undefined
                    || value === null
                    || value === ''
                ) {
                    return;
                }

                const element = previewModal.querySelector(
                    selector
                );

                if (element) {
                    element.textContent = value;
                }
            }
        );
    };


    /*
    |--------------------------------------------------------------------------
    | Preview Signatures
    |--------------------------------------------------------------------------
    */

    /**
     * Update contract preview signatures.
     *
     * @return {void}
     */
    const updatePreviewSignatures = () => {

        const memberRequired =
            memberSignatureInput?.checked ?? false;

        const staffRequired =
            staffSignatureInput?.checked ?? false;

        previewMemberSignature?.classList.toggle(
            'hidden',
            !memberRequired
        );

        previewStaffSignature?.classList.toggle(
            'hidden',
            !staffRequired
        );

        previewSignatures?.classList.toggle(
            'hidden',
            !memberRequired
            && !staffRequired
        );
    };


    /*
    |--------------------------------------------------------------------------
    | Preview Terms
    |--------------------------------------------------------------------------
    */

    /**
     * Update contract preview terms.
     *
     * @param {string|null} terms
     *
     * @return {void}
     */
    const updatePreviewTerms = (terms) => {

        const hasTerms = Boolean(
            terms
            && terms
                .replace(/<[^>]*>/g, '')
                .replace(/&nbsp;/g, '')
                .trim()
        );

        if (previewTerms) {

            previewTerms.innerHTML = hasTerms
                ? terms
                : '';

            cleanupPreviewTerms(
                previewTerms
            );
        }

        previewTermsWrapper?.classList.toggle(
            'hidden',
            !hasTerms
        );
    };


    /*
    |--------------------------------------------------------------------------
    | Preview Error
    |--------------------------------------------------------------------------
    */

    /**
     * Display a contract preview error toast.
     *
     * @return {void}
     */
    const showPreviewError = () => {

        const title =
            window.contractTemplateConfig?.previewErrorTitle
            ?? 'Contract Preview';

        const message =
            window.contractTemplateConfig?.previewError
            ?? 'Unable to generate contract preview.';

        showAppToast(
            'error',
            title,
            message
        );
    };


    /*
    |--------------------------------------------------------------------------
    | Contract Preview
    |--------------------------------------------------------------------------
    */

    /**
     * Generate and display the contract preview.
     *
     * @return {Promise<void>}
     */
    const previewContract = async () => {

        const contentEditor = tinymce.get(
            'contract_content_editor'
        );

        const termsEditor = tinymce.get(
            'contract_terms_editor'
        );

        if (!contentEditor) {
            return;
        }

        const content = contentEditor.getContent();

        const terms = termsEditor?.getContent() ?? '';

        const contentText = contentEditor
            .getContent({
                format: 'text',
            })
            .trim();

        if (!contentText) {

            contentEditor.focus();

            showPreviewError();

            return;
        }

        const formData = new FormData();

        formData.append(
            'content_html',
            content
        );

        formData.append(
            'terms_html',
            terms
        );

        previewButtons.forEach((button) => {
            button.disabled = true;
        });

        try {

            const response = await fetch(
                form.dataset.previewUrl,
                {
                    method: 'POST',

                    headers: {
                        'X-CSRF-TOKEN':
                            csrfToken ?? '',

                        'Accept':
                            'application/json',

                        'X-Requested-With':
                            'XMLHttpRequest',
                    },

                    body: formData,
                }
            );

            if (!response.ok) {

                throw new Error(
                    `Preview request failed: ${response.status}`
                );
            }

            const result = await response.json();

            if (
                !result.status
                || !result.data
            ) {
                throw new Error(
                    'Invalid preview response.'
                );
            }


            /*
            |--------------------------------------------------------------------------
            | Preview Content
            |--------------------------------------------------------------------------
            */

            if (previewContent) {

                previewContent.innerHTML =
                    result.data.content_html ?? '';

                cleanupPreviewContent(
                    previewContent
                );
            }


            /*
            |--------------------------------------------------------------------------
            | Preview Terms
            |--------------------------------------------------------------------------
            */

            updatePreviewTerms(
                result.data.terms_html ?? null
            );


            /*
            |--------------------------------------------------------------------------
            | Preview Variables
            |--------------------------------------------------------------------------
            */

            updatePreviewVariables(
                result.data.variables ?? {}
            );


            /*
            |--------------------------------------------------------------------------
            | Preview Signatures
            |--------------------------------------------------------------------------
            */

            updatePreviewSignatures();


            /*
            |--------------------------------------------------------------------------
            | Show Preview
            |--------------------------------------------------------------------------
            */

            previewModal?.showModal();

        } catch (error) {

            console.error(
                'Contract preview error:',
                error
            );

            showPreviewError();

        } finally {

            previewButtons.forEach((button) => {
                button.disabled = false;
            });
        }
    };


    /*
    |--------------------------------------------------------------------------
    | Modal
    |--------------------------------------------------------------------------
    */

    /**
     * Close the contract preview modal.
     *
     * @return {void}
     */
    const closePreviewModal = () => {

        if (
            previewModal
            && previewModal.open
        ) {
            previewModal.close();
        }
    };


    /*
    |--------------------------------------------------------------------------
    | Variable Events
    |--------------------------------------------------------------------------
    */

    variableButtons.forEach((button) => {

        button.addEventListener(
            'click',
            () => {

                const variable =
                    button.dataset.contractVariable;

                if (!variable) {
                    return;
                }

                insertVariable(
                    variable
                );
            }
        );
    });


    variableSearch?.addEventListener(
        'input',
        (event) => {

            filterVariables(
                event.target.value
            );
        }
    );


    /*
    |--------------------------------------------------------------------------
    | Preview Events
    |--------------------------------------------------------------------------
    */

    previewButtons.forEach((button) => {

        button.addEventListener(
            'click',
            async () => {

                await previewContract();
            }
        );
    });


    previewCloseButtons.forEach((button) => {

        button.addEventListener(
            'click',
            () => {

                closePreviewModal();
            }
        );
    });


    previewModal?.addEventListener(
        'click',
        (event) => {

            if (event.target === previewModal) {
                closePreviewModal();
            }
        }
    );


    /*
    |--------------------------------------------------------------------------
    | Keyboard Events
    |--------------------------------------------------------------------------
    */

    document.addEventListener(
        'keydown',
        (event) => {

            if (
                event.key === 'Escape'
                && previewModal?.open
            ) {
                closePreviewModal();
            }
        }
    );


    /*
    |--------------------------------------------------------------------------
    | Submit
    |--------------------------------------------------------------------------
    */

    form.addEventListener(
        'submit',
        () => {

            tinymce.triggerSave();
        }
    );


    /*
    |--------------------------------------------------------------------------
    | Initialize
    |--------------------------------------------------------------------------
    */

    initializeEditors();
});
