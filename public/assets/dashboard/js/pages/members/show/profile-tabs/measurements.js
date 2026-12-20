/*
|--------------------------------------------------------------------------
| Member Profile Tabs - Measurements
|--------------------------------------------------------------------------
|
| Responsibilities:
| - Body composition measurements table
| - Measurement quick details
| - Measurement formatting helpers
| - Refresh measurements after creation
| - Measurements toolbar visibility
|
|--------------------------------------------------------------------------
*/

(function () {
    'use strict';

    const tabs =
        window.MemberProfileTabs;

    if (!tabs) {
        return;
    }

    const trans =
        tabs.trans;

    const escapeHtml =
        tabs.escapeHtml;

    const renderDetailItem =
        tabs.renderDetailItem;


    /*
    |--------------------------------------------------------------------------
    | Helpers
    |--------------------------------------------------------------------------
    */

    /**
     * Render measurement value.
     *
     * @param {*} value
     * @param {string} unit
     *
     * @returns {string}
     */
    function renderMeasurementValue(
        value,
        unit = ''
    ) {
        if (
            value === null ||
            value === undefined ||
            value === ''
        ) {
            return '-';
        }

        return `
            <span dir="ltr">

                ${escapeHtml(
            value
        )}

                ${
            unit
                ? escapeHtml(
                    unit
                )
                : ''
        }

            </span>
        `;
    }


    /**
     * Format detail measurement.
     *
     * @param {*} value
     * @param {string} unit
     *
     * @returns {string}
     */
    function formatMeasurementDetailValue(
        value,
        unit = ''
    ) {
        if (
            value === null ||
            value === undefined ||
            value === ''
        ) {
            return '-';
        }

        return unit
            ? `${value} ${unit}`
            : String(
                value
            );
    }


    /*
    |--------------------------------------------------------------------------
    | Actions
    |--------------------------------------------------------------------------
    */

    /**
     * Render measurement details action.
     *
     * @param {number} itemIndex
     *
     * @returns {string}
     */
    function renderMeasurementDetailsAction(
        itemIndex
    ) {
        return `
            <div class="table-actions">

                <button
                    type="button"
                    class="table-action table-action-view"
                    data-member-measurement-details
                    data-index="${itemIndex}"
                    title="${escapeHtml(
            trans(
                'view',
                'View'
            )
        )}"
                >
                    <i class="ki-filled ki-eye"></i>
                </button>

            </div>
        `;
    }


    /*
    |--------------------------------------------------------------------------
    | Row
    |--------------------------------------------------------------------------
    */

    /**
     * Render measurement row.
     *
     * @param {object} item
     * @param {number} index
     * @param {number} itemIndex
     *
     * @returns {string}
     */
    function renderMeasurementRow(
        item,
        index,
        itemIndex
    ) {
        return `
            <tr>

                <td class="table-cell-center">
                    ${index}
                </td>

                <td dir="ltr">
                    ${escapeHtml(
            item.measured_at ||
            '-'
        )}
                </td>

                <td>
                    ${escapeHtml(
            item.source?.label ||
            '-'
        )}
                </td>

                <td>
                    ${renderMeasurementValue(
            item.basic
                ?.weight_kg,
            'kg'
        )}
                </td>

                <td>
                    ${renderMeasurementValue(
            item.basic
                ?.bmi
        )}
                </td>

                <td>
                    ${renderMeasurementValue(
            item.fat
                ?.body_fat_percentage,
            '%'
        )}
                </td>

                <td>
                    ${renderMeasurementValue(
            item.muscle
                ?.skeletal_muscle_mass_kg,
            'kg'
        )}
                </td>

                <td>
                    ${renderMeasurementValue(
            item.water
                ?.body_water_percentage,
            '%'
        )}
                </td>

                <td>
                    ${renderMeasurementValue(
            item.metabolic
                ?.score
        )}
                </td>

                <td class="table-cell-center">
                    ${renderMeasurementDetailsAction(
            itemIndex
        )}
                </td>

            </tr>
        `;
    }


    /*
    |--------------------------------------------------------------------------
    | Details
    |--------------------------------------------------------------------------
    */

    /**
     * Render measurement details.
     *
     * @param {object} item
     *
     * @returns {string}
     */
    function renderMeasurementDetails(
        item
    ) {
        return `
            <div class="app-member-details-grid">

                ${renderDetailItem(
            trans(
                'measurementDate',
                'Measurement Date'
            ),
            item.measured_at,
            {
                ltr:
                    true,
            }
        )}

                ${renderDetailItem(
            trans(
                'measurementSource',
                'Source'
            ),
            item.source?.label
        )}

                ${renderDetailItem(
            trans(
                'height',
                'Height'
            ),
            formatMeasurementDetailValue(
                item.basic
                    ?.height_cm,
                'cm'
            ),
            {
                ltr:
                    true,
            }
        )}

                ${renderDetailItem(
            trans(
                'weight',
                'Weight'
            ),
            formatMeasurementDetailValue(
                item.basic
                    ?.weight_kg,
                'kg'
            ),
            {
                ltr:
                    true,
            }
        )}

                ${renderDetailItem(
            trans(
                'bmi',
                'BMI'
            ),
            item.basic?.bmi,
            {
                ltr:
                    true,
            }
        )}

                ${renderDetailItem(
            trans(
                'bodyFatPercentage',
                'Body Fat'
            ),
            formatMeasurementDetailValue(
                item.fat
                    ?.body_fat_percentage,
                '%'
            ),
            {
                ltr:
                    true,
            }
        )}

                ${renderDetailItem(
            trans(
                'bodyFatMass',
                'Body Fat Mass'
            ),
            formatMeasurementDetailValue(
                item.fat
                    ?.body_fat_mass_kg,
                'kg'
            ),
            {
                ltr:
                    true,
            }
        )}

                ${renderDetailItem(
            trans(
                'visceralFatLevel',
                'Visceral Fat'
            ),
            item.fat
                ?.visceral_fat_level,
            {
                ltr:
                    true,
            }
        )}

                ${renderDetailItem(
            trans(
                'skeletalMuscleMass',
                'Skeletal Muscle Mass'
            ),
            formatMeasurementDetailValue(
                item.muscle
                    ?.skeletal_muscle_mass_kg,
                'kg'
            ),
            {
                ltr:
                    true,
            }
        )}

                ${renderDetailItem(
            trans(
                'skeletalMusclePercentage',
                'Skeletal Muscle'
            ),
            formatMeasurementDetailValue(
                item.muscle
                    ?.skeletal_muscle_percentage,
                '%'
            ),
            {
                ltr:
                    true,
            }
        )}

                ${renderDetailItem(
            trans(
                'muscleMass',
                'Muscle Mass'
            ),
            formatMeasurementDetailValue(
                item.muscle
                    ?.muscle_mass_kg,
                'kg'
            ),
            {
                ltr:
                    true,
            }
        )}

                ${renderDetailItem(
            trans(
                'fatFreeMass',
                'Fat-Free Mass'
            ),
            formatMeasurementDetailValue(
                item.muscle
                    ?.fat_free_mass_kg,
                'kg'
            ),
            {
                ltr:
                    true,
            }
        )}

                ${renderDetailItem(
            trans(
                'bodyWaterPercentage',
                'Body Water'
            ),
            formatMeasurementDetailValue(
                item.water
                    ?.body_water_percentage,
                '%'
            ),
            {
                ltr:
                    true,
            }
        )}

                ${renderDetailItem(
            trans(
                'bodyWaterMass',
                'Body Water Mass'
            ),
            formatMeasurementDetailValue(
                item.water
                    ?.body_water_mass_kg,
                'kg'
            ),
            {
                ltr:
                    true,
            }
        )}

                ${renderDetailItem(
            trans(
                'boneMass',
                'Bone Mass'
            ),
            formatMeasurementDetailValue(
                item.bone
                    ?.bone_mass_kg,
                'kg'
            ),
            {
                ltr:
                    true,
            }
        )}

                ${renderDetailItem(
            trans(
                'bmr',
                'BMR'
            ),
            formatMeasurementDetailValue(
                item.metabolic
                    ?.bmr_kcal,
                'kcal'
            ),
            {
                ltr:
                    true,
            }
        )}

                ${renderDetailItem(
            trans(
                'recommendedDailyCalories',
                'Recommended Daily Calories'
            ),
            formatMeasurementDetailValue(
                item.metabolic
                    ?.recommended_daily_calories,
                'kcal'
            ),
            {
                ltr:
                    true,
            }
        )}

                ${renderDetailItem(
            trans(
                'bodyAge',
                'Body Age'
            ),
            item.metabolic
                ?.body_age,
            {
                ltr:
                    true,
            }
        )}

                ${renderDetailItem(
            trans(
                'score',
                'Score'
            ),
            item.metabolic
                ?.score,
            {
                ltr:
                    true,
            }
        )}

                ${renderDetailItem(
            trans(
                'notes',
                'Notes'
            ),
            item.notes
        )}

            </div>
        `;
    }


    /**
     * Open measurement details.
     *
     * @param {object} item
     */
    function openMeasurementDetailsModal(
        item
    ) {
        tabs.openDetailsModal(
            trans(
                'measurementDetails',
                'Measurement Details'
            ),
            renderMeasurementDetails(
                item
            )
        );
    }


    /*
    |--------------------------------------------------------------------------
    | Content Click
    |--------------------------------------------------------------------------
    */

    /**
     * Handle measurement click.
     *
     * @param {MouseEvent} event
     * @param {object} state
     */
    function handleContentClick(
        event,
        state
    ) {
        const button =
            event.target.closest(
                '[data-member-measurement-details]'
            );

        if (!button) {
            return;
        }

        const itemIndex =
            Number(
                button
                    .dataset
                    .index
            );

        if (
            !Number.isInteger(
                itemIndex
            )
        ) {
            return;
        }

        const item =
            state?.items?.[
                itemIndex
                ];

        if (!item) {
            return;
        }

        openMeasurementDetailsModal(
            item
        );
    }


    /*
    |--------------------------------------------------------------------------
    | Toolbar
    |--------------------------------------------------------------------------
    */

    /**
     * Set measurements toolbar visibility.
     *
     * @param {string} tabName
     */
    function updateToolbar(
        tabName
    ) {
        const toolbar =
            document.getElementById(
                'member_measurements_toolbar'
            );

        if (!toolbar) {
            return;
        }

        toolbar.hidden =
            tabName !==
            'measurements';
    }


    /*
    |--------------------------------------------------------------------------
    | Register
    |--------------------------------------------------------------------------
    */

    tabs.registerTab(
        'measurements',
        {
            columns: [
                {
                    label:
                        '#',

                    className:
                        'table-cell-center',
                },
                {
                    label:
                        trans(
                            'measurementDate',
                            'Measurement Date'
                        ),
                },
                {
                    label:
                        trans(
                            'measurementSource',
                            'Source'
                        ),
                },
                {
                    label:
                        trans(
                            'weight',
                            'Weight'
                        ),
                },
                {
                    label:
                        trans(
                            'bmi',
                            'BMI'
                        ),
                },
                {
                    label:
                        trans(
                            'bodyFatPercentage',
                            'Body Fat'
                        ),
                },
                {
                    label:
                        trans(
                            'skeletalMuscleMass',
                            'Skeletal Muscle'
                        ),
                },
                {
                    label:
                        trans(
                            'bodyWaterPercentage',
                            'Body Water'
                        ),
                },
                {
                    label:
                        trans(
                            'score',
                            'Score'
                        ),
                },
                {
                    label:
                        trans(
                            'actions',
                            'Actions'
                        ),

                    className:
                        'table-cell-center',
                },
            ],

            renderRow:
            renderMeasurementRow,

            onContentClick:
            handleContentClick,
        }
    );


    /*
    |--------------------------------------------------------------------------
    | Body Composition Created
    |--------------------------------------------------------------------------
    */

    document.addEventListener(
        'member:body-composition-created',
        function () {
            const state =
                tabs.getState(
                    'measurements'
                );

            if (
                !state ||
                !state.url
            ) {
                return;
            }

            tabs.invalidateTabState(
                'measurements'
            );

            if (
                tabs.getActiveTab() !==
                'measurements'
            ) {
                return;
            }

            tabs.loadInitialTab(
                'measurements',
                state.url,
                false
            );
        }
    );


    /*
    |--------------------------------------------------------------------------
    | Tab Changed
    |--------------------------------------------------------------------------
    */

    document.addEventListener(
        'member:profile-tab-changed',
        function (event) {
            updateToolbar(
                event.detail?.tab ||
                'overview'
            );
        }
    );

    updateToolbar(
        tabs.getActiveTab()
    );
})();
