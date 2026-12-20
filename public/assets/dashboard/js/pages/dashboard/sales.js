(function () {
    'use strict';

    function data(id) {
        const element = document.getElementById(id);
        return element ? JSON.parse(element.textContent) : [];
    }

    function init() {
        const trend = document.getElementById('salesSubscriptionChart');
        const leads = document.getElementById('salesLeadChart');
        const palette = ['#e11d48', '#16a34a', '#2563eb', '#d97706', '#0891b2', '#7c3aed', '#64748b'];
        if (trend) {
            const rows = data('salesSubscriptionData');
            if (typeof ApexCharts !== 'undefined') {
                new ApexCharts(trend, {
                    chart: { type: 'bar', height: 260, toolbar: { show: false }, fontFamily: 'inherit' },
                    series: [{ name: trend.dataset.new, data: rows.map(row => row.new) }, { name: trend.dataset.renewal, data: rows.map(row => row.renewal) }],
                    colors: palette.slice(0, 2),
                    plotOptions: { bar: { columnWidth: '54%', borderRadius: 3 } },
                    dataLabels: { enabled: false },
                    xaxis: { categories: rows.map(row => row.period), labels: { rotate: -30 } },
                    yaxis: { min: 0, forceNiceScale: true, labels: { formatter: value => Number.isInteger(value) ? value : '' } },
                    grid: { borderColor: '#e9eef5', strokeDashArray: 4 },
                    legend: { position: 'bottom' }
                }).render();
            } else {
                rows.forEach(row => { const line = document.createElement('p'); line.textContent = `${row.period}: ${trend.dataset.new} ${row.new} / ${trend.dataset.renewal} ${row.renewal}`; trend.append(line); });
            }
        }
        if (leads) {
            const rows = data('salesLeadData');
            if (typeof ApexCharts !== 'undefined') {
                new ApexCharts(leads, {
                    chart: { type: 'donut', height: 260, fontFamily: 'inherit' },
                    series: rows.map(row => row.total), labels: rows.map(row => row.label), colors: palette,
                    stroke: { width: 2, colors: ['#fff'] }, dataLabels: { enabled: false },
                    plotOptions: { pie: { donut: { size: '72%', labels: { show: true, total: { show: true, label: '', formatter: () => rows.reduce((sum, row) => sum + row.total, 0) } } } } },
                    legend: { position: 'bottom' }
                }).render();
            } else {
                rows.forEach(row => { const line = document.createElement('p'); line.textContent = `${row.label}: ${row.total}`; leads.append(line); });
            }
        }
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
