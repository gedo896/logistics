<style id="fathallah-theme">
    :root {
        --tenant-primary: #ff6b35;
        --tenant-secondary: #0b132b;
        --tenant-accent: #f97316;
        --tenant-sidebar-bg: #ffffff;
        --tenant-sidebar-text: #1e293b;
        --fe-navy: #0b132b;
        --fe-orange: #ff6b35;
        --fe-orange-hover: #e85a26;
    }

    .sidebar-brand-mark {
        background: transparent !important;
        padding: 0 !important;
    }

    .sidebar-brand-mark img {
        width: 100%;
        height: 100%;
        object-fit: contain;
    }

    .kt-menu-item.active > .sidebar-link,
    .kt-menu-item.active > .sidebar-sub-link {
        color: var(--fe-orange) !important;
        background-color: rgba(255, 107, 53, 0.08) !important;
    }

    .kt-menu-item.active > .sidebar-link::before {
        background-color: var(--fe-orange) !important;
    }

    .app-page-content .kt-container-fixed {
        width: 100% !important;
        max-width: none !important;
        margin-inline: 0 !important;
        padding-inline: 24px !important;
    }

    @media (max-width: 768px) {
        .app-page-content .kt-container-fixed {
            padding-inline: 14px !important;
        }
    }

    /* Header Avatar */
    .fe-avatar-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 38px;
        height: 38px;
        border-radius: 9999px;
        border: 2px solid var(--fe-orange);
        padding: 2px;
        background: #fff;
        cursor: pointer;
    }
    .fe-avatar-circle {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 100%;
        border-radius: 9999px;
        background-color: var(--fe-navy);
        color: #fff;
        font-size: 13px;
        font-weight: 700;
    }

    /* Page Header */
    .fe-page-header {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 18px;
    }
    .fe-page-title {
        font-size: 20px;
        font-weight: 800;
        color: #0f172a;
        margin: 0;
    }
    .fe-page-subtitle {
        font-size: 13px;
        font-weight: 500;
        color: #64748b;
        margin: 4px 0 0;
    }

    /* Buttons */
    .fe-btn-primary {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 8px;
        background-color: var(--fe-orange);
        color: #fff !important;
        border: 1px solid var(--fe-orange);
        border-radius: 8px;
        padding: 9px 18px;
        font-size: 13px;
        font-weight: 700;
        text-decoration: none;
        cursor: pointer;
        transition: background-color 0.15s ease;
    }
    .fe-btn-primary:hover {
        background-color: var(--fe-orange-hover);
        border-color: var(--fe-orange-hover);
    }
    .fe-btn-outline {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        background-color: #fff;
        color: #334155 !important;
        border: 1px solid #e2e8f0;
        border-radius: 8px;
        padding: 8px 16px;
        font-size: 13px;
        font-weight: 600;
        text-decoration: none;
        cursor: pointer;
    }
    .fe-btn-outline:hover {
        background-color: #f8fafc;
    }
    .fe-icon-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 34px;
        height: 34px;
        border-radius: 8px;
        border: none;
        color: #fff !important;
        text-decoration: none;
        cursor: pointer;
        transition: opacity 0.15s ease;
    }
    .fe-icon-btn:hover {
        opacity: 0.9;
    }
    .fe-icon-btn-edit {
        background-color: #1d6ef5;
    }
    .fe-icon-btn-delete {
        background-color: #e11d48;
    }

    /* Card & Table */
    .fe-surface-card {
        background: #fff;
        border: 1px solid #e5e7eb;
        border-radius: 14px;
        box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
        overflow: hidden;
    }
    .fe-table-toolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 14px 20px;
        border-bottom: 1px solid #f1f5f9;
        background: #fff;
    }
    .fe-table {
        width: 100%;
        border-collapse: collapse;
        border: none !important;
        font-size: 13.5px;
        text-align: center;
    }
    .fe-table th,
    .fe-table td {
        border: none !important;
        border-bottom: 1px solid #f1f5f9 !important;
        padding: 14px 16px;
        vertical-align: middle;
    }
    .fe-table thead th {
        background-color: #f8fafc;
        color: #64748b;
        font-size: 12.5px;
        font-weight: 700;
    }
    .fe-table tbody tr:last-child td {
        border-bottom: none !important;
    }
    .fe-table tbody tr:hover {
        background-color: #fafbfc;
    }

    /* Badges */
    .fe-badge {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 4px 12px;
        border-radius: 6px;
        font-size: 12px;
        font-weight: 600;
    }
    .fe-badge-success {
        background-color: #ecfdf5;
        color: #16a34a;
        border: 1px solid #bbf7d0;
    }
    .fe-badge-danger {
        background-color: #fff1f2;
        color: #e11d48;
        border: 1px solid #fecdd3;
    }
    .fe-badge-info {
        background-color: #eff6ff;
        color: #2563eb;
        border: 1px solid #bfdbfe;
    }

    /* Form Sections */
    .fe-form-card {
        background: #fff;
        border: 1px solid #e5e7eb;
        border-radius: 14px;
        box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
        padding: 24px 28px;
    }
    .fe-form-section + .fe-form-section {
        margin-top: 24px;
        padding-top: 24px;
        border-top: 1px solid #f1f5f9;
    }
    .fe-form-section-title {
        font-size: 15px;
        font-weight: 700;
        color: #0f172a;
        margin: 0;
    }
    .fe-form-section-desc {
        font-size: 12.5px;
        color: #64748b;
        margin: 4px 0 18px;
    }
    .fe-form-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 18px;
    }
    @media (max-width: 768px) {
        .fe-form-grid {
            grid-template-columns: 1fr;
        }
    }
    .fe-field {
        display: flex;
        flex-direction: column;
        gap: 6px;
    }
    .fe-label {
        font-size: 13px;
        font-weight: 700;
        color: #334155;
    }
    .fe-input {
        width: 100%;
        height: 42px;
        border-radius: 8px;
        border: 1px solid #e2e8f0;
        background: #fff;
        padding: 0 14px;
        font-size: 13.5px;
        color: #0f172a;
        outline: none;
        transition: border-color 0.15s ease;
    }
    .fe-input:focus {
        border-color: var(--fe-orange);
    }
    .fe-input.is-invalid {
        border-color: #e11d48;
    }
    .fe-error-text {
        font-size: 12px;
        color: #e11d48;
    }
</style>
