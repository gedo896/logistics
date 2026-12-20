(() => {
    'use strict';

    const config = window.memberShowConfig?.barcode;
    const element = document.getElementById('member_barcode_svg');
    if (!config || !element) return;

    const code = String(config.value ?? '').trim();
    const errorElement = document.getElementById('member_barcode_error');
    const printButton = document.getElementById('member_barcode_print_btn');

    const showError = () => {
        if (errorElement) errorElement.hidden = false;
        if (printButton) printButton.disabled = true;
    };

    if (!code || typeof window.JsBarcode !== 'function') {
        showError();
        return;
    }

    try {
        window.JsBarcode(element, code, {
            format: 'CODE128',
            lineColor: '#111827',
            background: '#ffffff',
            displayValue: true,
            width: 2,
            height: 85,
            margin: 8,
            fontSize: 16,
            textMargin: 8,
            valid: valid => { if (!valid) showError(); },
        });
    } catch (_) {
        showError();
        return;
    }

    const svgString = () => {
        const clone = element.cloneNode(true);
        clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
        return new XMLSerializer().serializeToString(clone);
    };

    printButton?.addEventListener('click', () => {
        const printWindow = window.open('', '_blank', 'width=540,height=420');
        if (!printWindow) {
            window.alert('يرجى السماح بفتح نافذة الطباعة.');
            return;
        }
        const safeSvg = svgString();
        const safeName = String(config.memberName ?? '').replace(/[&<>"']/g, c => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
        }[c]));
        printWindow.document.open();
        printWindow.document.write(`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>باركود العضو</title><style>body{font-family:Arial,sans-serif;text-align:center;padding:24px}svg{max-width:100%;height:auto}p{font-weight:bold;margin:12px 0}@page{margin:12mm}</style></head><body><p>${safeName}</p>${safeSvg}</body></html>`);
        printWindow.document.close();
        printWindow.addEventListener('load', () => {
            printWindow.focus();
            printWindow.print();
        }, { once: true });
    });

    // Large barcode view. No automatic profile navigation or attendance action.
    const modal = document.getElementById('member_barcode_modal');
    const modalSvg = document.getElementById('member_barcode_modal_svg');
    const viewButton = document.getElementById('member_barcode_view_btn');
    const closeButton = document.getElementById('member_barcode_modal_close');
    if (modal && modalSvg && viewButton) {
        const openModal = () => {
            try {
                window.JsBarcode(modalSvg, code, {
                    format: 'CODE128',
                    lineColor: '#111827',
                    background: '#ffffff',
                    displayValue: false,
                    width: 2.6,
                    height: 104,
                    margin: 12,
                });
            } catch (_) {
                showError();
                return;
            }
            if (!modal.open) modal.showModal();
        };
        viewButton.addEventListener('click', openModal);
        closeButton?.addEventListener('click', () => modal.close());
        modal.addEventListener('click', event => {
            if (event.target === modal) modal.close();
        });
    }
})();
