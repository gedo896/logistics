/*
|--------------------------------------------------------------------------
| Member Show - QR Code
|--------------------------------------------------------------------------
*/

(function () {
    'use strict';

    document.addEventListener('DOMContentLoaded', function () {
        const container = document.getElementById('member_qr_code');

        if (!container) {
            return;
        }

        /*
        |--------------------------------------------------------------------------
        | Configuration
        |--------------------------------------------------------------------------
        */

        const config = window.memberShow?.getConfig
            ? window.memberShow.getConfig()
            : (window.memberShowConfig || {});

        const qrConfig = config.qr || {};

        const qrValue = qrConfig.value;
        const tenantLogoUrl = qrConfig.logoUrl || null;

        if (!qrValue) {
            return;
        }

        if (typeof QRCodeStyling === 'undefined') {
            console.error('QRCodeStyling library is not loaded.');
            return;
        }

        /*
        |--------------------------------------------------------------------------
        | Tenant Theme
        |--------------------------------------------------------------------------
        */

        const rootStyles = getComputedStyle(
            document.documentElement
        );

        const getThemeColor = function (variable, fallback) {
            const value = rootStyles
                .getPropertyValue(variable)
                .trim();

            return value || fallback;
        };

        /*
        |--------------------------------------------------------------------------
        | Colors
        |--------------------------------------------------------------------------
        */

        const tenantColor = getThemeColor(
            '--tenant-primary',
            '#2563eb'
        );

        const darkColor = '#182026';
        const whiteColor = '#ffffff';

        // Resolve CSS colors to RGB, then darken only the QR palette.
        const getReadableColor = function (color) {
            const canvas = document.createElement('canvas');
            canvas.width = canvas.height = 1;
            const context = canvas.getContext('2d');
            if (!context) return darkColor;

            context.fillStyle = '#ffffff';
            context.fillRect(0, 0, 1, 1);
            context.fillStyle = darkColor;
            context.fillStyle = color;
            context.fillRect(0, 0, 1, 1);
            let rgb = Array.from(context.getImageData(0, 0, 1, 1).data).slice(0, 3);
            const luminance = function (channels) {
                const linear = channels.map(function (channel) {
                    const v = channel / 255;
                    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
                });
                return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
            };
            while (luminance(rgb) > 0.12) {
                rgb = rgb.map(function (channel) { return Math.floor(channel * 0.92); });
            }
            return `rgb(${rgb.join(', ')})`;
        };

        const qrTenantColor = getReadableColor(tenantColor);

        /*
        |--------------------------------------------------------------------------
        | QR Size
        |--------------------------------------------------------------------------
        */

        const qrSize = 240;
        const qrMargin = 34;
        const logoSize = 44;
        const canvasSize = 1200;
        const exportScale = canvasSize / qrSize;

        /*
        |--------------------------------------------------------------------------
        | QR Gradient
        |--------------------------------------------------------------------------
        */

        const qrGradient = {
            type: 'linear',
            rotation: 0,

            colorStops: [
                {
                    offset: 0,
                    color: darkColor,
                },
                {
                    offset: 0.38,
                    color: darkColor,
                },
                {
                    offset: 0.68,
                    color: qrTenantColor,
                },
                {
                    offset: 1,
                    color: qrTenantColor,
                },
            ],
        };

        /*
        |--------------------------------------------------------------------------
        | Create QR Code
        |--------------------------------------------------------------------------
        |
        | The tenant logo is rendered separately above the QR.
        |
        */

        const qrOptions = {
            width: qrSize,
            height: qrSize,

            type: 'svg',

            data: String(qrValue),

            margin: qrMargin,

            /*
            |--------------------------------------------------------------------------
            | QR Options
            |--------------------------------------------------------------------------
            */

            qrOptions: {
                typeNumber: 0,
                mode: 'Byte',
                errorCorrectionLevel: 'H',
            },

            /*
            |--------------------------------------------------------------------------
            | QR Dots
            |--------------------------------------------------------------------------
            */

            dotsOptions: {
                type: 'square',
                gradient: qrGradient,
            },

            /*
            |--------------------------------------------------------------------------
            | Corner Squares
            |--------------------------------------------------------------------------
            */

            cornersSquareOptions: {
                type: 'square',
                color: darkColor,
            },

            /*
            |--------------------------------------------------------------------------
            | Corner Dots
            |--------------------------------------------------------------------------
            */

            cornersDotOptions: {
                type: 'square',
                color: darkColor,
            },

            /*
            |--------------------------------------------------------------------------
            | Background
            |--------------------------------------------------------------------------
            */

            backgroundOptions: {
                color: whiteColor,
            },
        };

        const qrCode = new QRCodeStyling(qrOptions);

        /*
        |--------------------------------------------------------------------------
        | Prepare Container
        |--------------------------------------------------------------------------
        */

        container.style.position = 'relative';
        container.style.width = `${qrSize}px`;
        container.style.height = `${qrSize}px`;

        /*
        |--------------------------------------------------------------------------
        | Render QR
        |--------------------------------------------------------------------------
        */

        container.innerHTML = '';

        qrCode.append(container);

        /*
        |--------------------------------------------------------------------------
        | Center Tenant Logo
        |--------------------------------------------------------------------------
        */

        const createCenterLogo = function () {
            if (!tenantLogoUrl) {
                return;
            }

            const existingLogo = container.querySelector(
                '.app-member-qr-center-logo'
            );

            if (existingLogo) {
                existingLogo.remove();
            }

            /*
            |--------------------------------------------------------------------------
            | Logo Wrapper
            |--------------------------------------------------------------------------
            */

            const logoWrapper = document.createElement('div');

            logoWrapper.className =
                'app-member-qr-center-logo';

            Object.assign(logoWrapper.style, {
                position: 'absolute',

                top: '50%',
                left: '50%',

                width: `${logoSize}px`,
                height: `${logoSize}px`,

                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',

                padding: '5px',
                boxSizing: 'border-box',

                background: darkColor,

                border: `3px solid ${whiteColor}`,

                borderRadius: '10px',

                boxShadow:
                    '0 3px 10px rgba(15, 23, 42, 0.18)',

                transform: 'translate(-50%, -50%)',

                zIndex: '10',

                pointerEvents: 'none',

                overflow: 'hidden',
            });

            /*
            |--------------------------------------------------------------------------
            | Tenant Color Border
            |--------------------------------------------------------------------------
            */

            const accentBorder = document.createElement('div');

            Object.assign(accentBorder.style, {
                position: 'absolute',

                inset: '2px',

                border: `2px solid ${tenantColor}`,

                borderRadius: '6px',

                pointerEvents: 'none',
            });

            /*
            |--------------------------------------------------------------------------
            | Logo Image
            |--------------------------------------------------------------------------
            */

            const logoImage = document.createElement('img');

            logoImage.src = tenantLogoUrl;
            logoImage.alt = 'Tenant Logo';

            Object.assign(logoImage.style, {
                position: 'relative',

                zIndex: '2',

                display: 'block',

                width: '100%',
                height: '100%',

                objectFit: 'contain',
            });

            /*
            |--------------------------------------------------------------------------
            | Logo Error
            |--------------------------------------------------------------------------
            */

            logoImage.addEventListener('error', function () {
                console.error(
                    'Unable to load tenant QR logo:',
                    tenantLogoUrl
                );

                logoWrapper.remove();
            });

            logoWrapper.appendChild(accentBorder);
            logoWrapper.appendChild(logoImage);

            container.appendChild(logoWrapper);
        };

        createCenterLogo();

        /*
        |--------------------------------------------------------------------------
        | Image Loader
        |--------------------------------------------------------------------------
        */

        const loadImage = function (src) {
            return new Promise(function (resolve, reject) {
                const image = new Image();

                image.onload = function () {
                    resolve(image);
                };

                image.onerror = function () {
                    reject(
                        new Error(
                            'Unable to load image: ' + src
                        )
                    );
                };

                image.src = src;
            });
        };

        /*
        |--------------------------------------------------------------------------
        | Rounded Rectangle Helper
        |--------------------------------------------------------------------------
        */

        const roundedRect = function (
            context,
            x,
            y,
            width,
            height,
            radius
        ) {
            const r = Math.min(
                radius,
                width / 2,
                height / 2
            );

            context.beginPath();

            context.moveTo(
                x + r,
                y
            );

            context.lineTo(
                x + width - r,
                y
            );

            context.quadraticCurveTo(
                x + width,
                y,
                x + width,
                y + r
            );

            context.lineTo(
                x + width,
                y + height - r
            );

            context.quadraticCurveTo(
                x + width,
                y + height,
                x + width - r,
                y + height
            );

            context.lineTo(
                x + r,
                y + height
            );

            context.quadraticCurveTo(
                x,
                y + height,
                x,
                y + height - r
            );

            context.lineTo(
                x,
                y + r
            );

            context.quadraticCurveTo(
                x,
                y,
                x + r,
                y
            );

            context.closePath();
        };

        /*
        |--------------------------------------------------------------------------
        | Download QR With Tenant Logo
        |--------------------------------------------------------------------------
        */

        const downloadQr = async function () {
            try {
                /*
                |--------------------------------------------------------------------------
                | Generate QR PNG
                |--------------------------------------------------------------------------
                */

                const exportQr = new QRCodeStyling({
                    ...qrOptions,
                    width: canvasSize,
                    height: canvasSize,
                    margin: qrMargin * exportScale,
                });

                const qrBlob = await exportQr.getRawData('png');

                if (!qrBlob) {
                    throw new Error(
                        'Unable to generate QR image.'
                    );
                }

                /*
                |--------------------------------------------------------------------------
                | Load QR Image
                |--------------------------------------------------------------------------
                */

                const qrObjectUrl =
                    URL.createObjectURL(qrBlob);

                let qrImage;

                try {
                    qrImage = await loadImage(
                        qrObjectUrl
                    );
                } finally {
                    setTimeout(function () {
                        URL.revokeObjectURL(
                            qrObjectUrl
                        );
                    }, 1000);
                }

                /*
                |--------------------------------------------------------------------------
                | Output Canvas
                |--------------------------------------------------------------------------
                */


                const canvas =
                    document.createElement('canvas');

                canvas.width = canvasSize;
                canvas.height = canvasSize;

                const context =
                    canvas.getContext('2d');

                if (!context) {
                    throw new Error(
                        'Canvas is not supported.'
                    );
                }

                /*
                |--------------------------------------------------------------------------
                | White Background
                |--------------------------------------------------------------------------
                */

                context.fillStyle = whiteColor;

                context.fillRect(
                    0,
                    0,
                    canvasSize,
                    canvasSize
                );

                /*
                |--------------------------------------------------------------------------
                | Draw QR
                |--------------------------------------------------------------------------
                */

                context.drawImage(
                    qrImage,
                    0,
                    0,
                    canvasSize,
                    canvasSize
                );

                /*
                |--------------------------------------------------------------------------
                | Draw Tenant Logo Card
                |--------------------------------------------------------------------------
                */

                if (tenantLogoUrl) {
                    const logoImage =
                        await loadImage(
                            tenantLogoUrl
                        );

                    /*
                    |--------------------------------------------------------------------------
                    | Safe Area
                    |--------------------------------------------------------------------------
                    |
                    | White area prevents QR dots from showing
                    | underneath the tenant logo card.
                    |
                    */

                    const safeAreaSize = logoSize * exportScale;

                    const safeAreaX =
                        (canvasSize - safeAreaSize) / 2;

                    const safeAreaY =
                        (canvasSize - safeAreaSize) / 2;

                    roundedRect(
                        context,
                        safeAreaX,
                        safeAreaY,
                        safeAreaSize,
                        safeAreaSize,
                        50
                    );

                    context.fillStyle = whiteColor;

                    context.fill();

                    /*
                    |--------------------------------------------------------------------------
                    | Dark Logo Card
                    |--------------------------------------------------------------------------
                    */

                    const cardSize = (logoSize - 6) * exportScale;

                    const cardX =
                        (canvasSize - cardSize) / 2;

                    const cardY =
                        (canvasSize - cardSize) / 2;

                    roundedRect(
                        context,
                        cardX,
                        cardY,
                        cardSize,
                        cardSize,
                        35
                    );

                    context.fillStyle = darkColor;

                    context.fill();

                    /*
                    |--------------------------------------------------------------------------
                    | Tenant Color Border
                    |--------------------------------------------------------------------------
                    */

                    context.save();

                    context.lineWidth = 10;
                    context.strokeStyle = tenantColor;

                    roundedRect(
                        context,
                        cardX + 10,
                        cardY + 10,
                        cardSize - 20,
                        cardSize - 20,
                        25
                    );

                    context.stroke();

                    context.restore();

                    /*
                    |--------------------------------------------------------------------------
                    | Calculate Logo Size
                    |--------------------------------------------------------------------------
                    */

                    const logoAreaSize = (logoSize - 16) * exportScale;

                    const naturalWidth =
                        logoImage.naturalWidth || logoImage.width;

                    const naturalHeight =
                        logoImage.naturalHeight || logoImage.height;

                    const imageRatio =
                        naturalWidth / naturalHeight;

                    let logoWidth = logoAreaSize;

                    let logoHeight =
                        logoWidth / imageRatio;

                    if (logoHeight > logoAreaSize) {
                        logoHeight =
                            logoAreaSize;

                        logoWidth =
                            logoHeight * imageRatio;
                    }

                    /*
                    |--------------------------------------------------------------------------
                    | Logo Position
                    |--------------------------------------------------------------------------
                    */

                    const logoX =
                        (canvasSize - logoWidth) / 2;

                    const logoY =
                        (canvasSize - logoHeight) / 2;

                    /*
                    |--------------------------------------------------------------------------
                    | Draw Logo
                    |--------------------------------------------------------------------------
                    */

                    context.drawImage(
                        logoImage,
                        logoX,
                        logoY,
                        logoWidth,
                        logoHeight
                    );
                }

                /*
                |--------------------------------------------------------------------------
                | Export PNG
                |--------------------------------------------------------------------------
                */

                const downloadUrl =
                    canvas.toDataURL(
                        'image/png',
                        1
                    );

                /*
                |--------------------------------------------------------------------------
                | Trigger Download
                |--------------------------------------------------------------------------
                */

                const link =
                    document.createElement('a');

                link.href = downloadUrl;

                link.download =
                    (
                        qrConfig.downloadName ||
                        'member-qr'
                    ) + '.png';

                document.body.appendChild(link);

                link.click();

                link.remove();
            } catch (error) {
                /*
                 * Do not fallback to qrCode.download().
                 *
                 * That would download the raw QR without
                 * the tenant logo.
                 */

                console.error(
                    'Unable to download QR with tenant logo.',
                    error
                );
            }
        };

        /*
        |--------------------------------------------------------------------------
        | Download Button
        |--------------------------------------------------------------------------
        */

        const downloadButton =
            document.getElementById(
                'member_qr_download_btn'
            );

        if (downloadButton) {
            downloadButton.addEventListener(
                'click',
                function () {
                    downloadQr();
                }
            );
        }

        /*
        |--------------------------------------------------------------------------
        | Print
        |--------------------------------------------------------------------------
        */

        const printButton =
            document.getElementById(
                'member_qr_print_btn'
            );

        if (printButton) {
            printButton.addEventListener(
                'click',
                function () {
                    const printArea =
                        document.getElementById(
                            'member_qr_print_area'
                        );

                    if (!printArea) {
                        return;
                    }

                    const printWindow = window.open(
                        '',
                        '_blank',
                        'width=600,height=700'
                    );

                    if (!printWindow) {
                        return;
                    }

                    printWindow.document.write(`
                        <!DOCTYPE html>

                        <html>
                        <head>
                            <meta charset="utf-8">

                            <title>
                                ${qrConfig.downloadName || 'Member QR'}
                            </title>

                            <style>
                                * {
                                    box-sizing: border-box;
                                }

                                body {
                                    margin: 0;
                                    padding: 40px;

                                    font-family:
                                        Arial,
                                        sans-serif;

                                    background: #ffffff;
                                }

                                .app-member-qr {
                                    display: flex;
                                    align-items: center;
                                    flex-direction: column;

                                    text-align: center;
                                }

                                .app-member-qr-box {
                                    display: flex;
                                    align-items: center;
                                    justify-content: center;

                                    margin-bottom: 20px;
                                }

                                .app-member-qr-canvas {
                                    position: relative;

                                    display: flex;
                                    align-items: center;
                                    justify-content: center;

                                    width: 240px;
                                    height: 240px;
                                }

                                .app-member-qr-canvas svg,
                                .app-member-qr-canvas canvas {
                                    display: block;

                                    max-width: 100%;
                                    height: auto;
                                }

                                .app-member-qr-center-logo {
                                    position: absolute !important;

                                    top: 50% !important;
                                    left: 50% !important;

                                    width: ${logoSize}px !important;
                                    height: ${logoSize}px !important;

                                    display: flex !important;
                                    align-items: center !important;
                                    justify-content: center !important;

                                    padding: 5px !important;

                                    background:
                                        ${darkColor} !important;

                                    border:
                                        3px solid ${whiteColor} !important;

                                    border-radius:
                                        10px !important;

                                    transform:
                                        translate(-50%, -50%) !important;

                                    overflow: hidden !important;
                                }

                                .app-member-qr-center-logo img {
                                    position: relative;

                                    z-index: 2;

                                    display: block;

                                    width: 100%;
                                    height: 100%;

                                    object-fit: contain;
                                }

                                .app-member-qr-member {
                                    margin-bottom: 5px;

                                    color: #1e293b;

                                    font-size: 18px;
                                    font-weight: 700;
                                }

                                .app-member-qr-code {
                                    margin-bottom: 8px;

                                    color: #78829d;

                                    font-size: 13px;
                                }

                                .app-member-qr-status,
                                .app-member-qr-description,
                                .app-member-qr-actions {
                                    display: none;
                                }
                            </style>
                        </head>

                        <body>
                            ${printArea.outerHTML}
                        </body>
                        </html>
                    `);

                    printWindow.document.close();
                    printWindow.focus();

                    setTimeout(function () {
                        printWindow.print();
                        printWindow.close();
                    }, 500);
                }
            );
        }
    });
})();
