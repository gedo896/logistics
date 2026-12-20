'use strict';

/*
|--------------------------------------------------------------------------
| Dashboard
|--------------------------------------------------------------------------
*/

(function () {
    const page = document.querySelector('.dashboard-page');

    if (!page || typeof ApexCharts === 'undefined') {
        return;
    }

    const parseJsonData = function (element, key, fallback = []) {
        if (!element) {
            return fallback;
        }

        try {
            return JSON.parse(element.dataset[key] ?? '[]');
        } catch (error) {
            return fallback;
        }
    };

    const isRtl = document.documentElement.getAttribute('dir') === 'rtl';

    const getCssColor = function (name, fallback) {
        const value = getComputedStyle(page)
            .getPropertyValue(name)
            .trim();

        return value || fallback;
    };

    const primaryColor = getCssColor('--dashboard-primary', '#d9252f');

    const attendanceElement = document.getElementById('dashboard_attendance_chart');

    if (attendanceElement) {
        const labels = parseJsonData(attendanceElement, 'labels');
        const values = parseJsonData(attendanceElement, 'values');

        if (labels.length && values.length) {
            const attendanceChart = new ApexCharts(attendanceElement, {
                series: [{
                    name: attendanceElement.dataset.seriesName ?? '',
                    data: values,
                }],
                chart: {
                    type: 'area',
                    height: 220,
                    fontFamily: 'inherit',
                    parentHeightOffset: 0,
                    redrawOnParentResize: true,
                    redrawOnWindowResize: true,
                    toolbar: {
                        show: false,
                    },
                    zoom: {
                        enabled: false,
                    },
                    animations: {
                        enabled: true,
                        easing: 'easeinout',
                        speed: 650,
                    },
                },
                colors: [primaryColor],
                stroke: {
                    width: 3,
                    curve: 'smooth',
                    lineCap: 'round',
                },
                fill: {
                    type: 'gradient',
                    gradient: {
                        shadeIntensity: 1,
                        opacityFrom: 0.24,
                        opacityTo: 0.02,
                        stops: [0, 88, 100],
                    },
                },
                dataLabels: {
                    enabled: false,
                },
                markers: {
                    size: 0,
                    colors: [primaryColor],
                    strokeColors: '#ffffff',
                    strokeWidth: 3,
                    hover: {
                        size: 6,
                    },
                },
                grid: {
                    borderColor: '#edf1f6',
                    strokeDashArray: 3,
                    padding: {
                        top: 12,
                        right: 8,
                        bottom: 0,
                        left: 8,
                    },
                },
                xaxis: {
                    categories: labels,
                    axisBorder: {
                        show: false,
                    },
                    axisTicks: {
                        show: false,
                    },
                    labels: {
                        style: {
                            colors: '#8290aa',
                            fontSize: '10px',
                            fontFamily: 'inherit',
                        },
                    },
                    tooltip: {
                        enabled: false,
                    },
                },
                yaxis: {
                    min: 0,
                    tickAmount: 4,
                    opposite: isRtl,
                    labels: {
                        style: {
                            colors: '#8290aa',
                            fontSize: '10px',
                            fontFamily: 'inherit',
                        },
                        formatter: function (value) {
                            return Math.round(value);
                        },
                    },
                },
                tooltip: {
                    theme: 'light',
                },
            });

            attendanceChart.render();
        }
    }

    const subscriptionElement = document.getElementById('dashboard_subscription_chart');

    if (subscriptionElement) {
        const labels = parseJsonData(subscriptionElement, 'labels');
        const values = parseJsonData(subscriptionElement, 'values');

        if (labels.length && values.length) {
            const subscriptionChart = new ApexCharts(subscriptionElement, {
                series: values,
                labels: labels,
                chart: {
                    type: 'donut',
                    height: 190,
                    fontFamily: 'inherit',
                    parentHeightOffset: 0,
                    redrawOnParentResize: true,
                    redrawOnWindowResize: true,
                    animations: {
                        enabled: true,
                        speed: 650,
                    },
                },
                colors: ['#12b981', '#2b74f1', '#f5a524', '#ef4759'],
                stroke: {
                    width: 0,
                },
                plotOptions: {
                    pie: {
                        donut: {
                            size: '70%',
                            labels: {
                                show: false,
                            },
                        },
                        expandOnClick: false,
                    },
                },
                dataLabels: {
                    enabled: false,
                },
                legend: {
                    show: false,
                },
                tooltip: {
                    theme: 'light',
                    y: {
                        formatter: function (value) {
                            return Number(value).toLocaleString();
                        },
                    },
                },
            });

            subscriptionChart.render();
        }
    }

    const periodButtons = page.querySelectorAll('[data-dashboard-period]');

    periodButtons.forEach(function (button) {
        button.addEventListener('click', function () {
            periodButtons.forEach(function (item) {
                item.classList.remove('is-active');
            });

            button.classList.add('is-active');
        });
    });
})();
