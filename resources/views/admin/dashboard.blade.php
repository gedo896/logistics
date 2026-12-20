@extends('layouts.admin')

@section('title', 'لوحة التحكم')
@section('page_title', 'لوحة التحكم')

@push('styles')
<style>
    .fe-hero-banner {
        background: linear-gradient(125deg, #0b132b 0%, #162044 58%, #4d1f14 100%);
        border-radius: 16px;
        padding: 24px 28px;
        color: #fff;
        position: relative;
        overflow: hidden;
    }
    .fe-hero-banner::after {
        content: '';
        position: absolute;
        inset-inline-end: -60px;
        top: -60px;
        width: 220px;
        height: 220px;
        border-radius: 999px;
        background: radial-gradient(circle, rgba(255, 107, 53, 0.25) 0%, transparent 70%);
        pointer-events: none;
    }
    .fe-card {
        background: #fff;
        border: 1px solid #eef0f4;
        border-radius: 16px;
        padding: 18px 20px;
    }
    .fe-kpi-tile {
        background: #fafbfc;
        border: 1px solid #eef0f4;
        border-radius: 12px;
        padding: 16px;
        position: relative;
        transition: border-color 0.2s ease, transform 0.15s ease;
    }
    .fe-kpi-tile:hover {
        border-color: #ff6b35;
        transform: translateY(-1px);
    }
    .fe-filter-pill {
        padding: 6px 14px;
        border-radius: 8px;
        font-size: 12px;
        font-weight: 600;
        color: #475569;
        cursor: pointer;
        transition: all 0.15s ease;
    }
    .fe-filter-pill.is-active {
        background: #ff6b35;
        color: #fff;
    }
</style>
@endpush

@section('content')
<div class="kt-container-fixed flex flex-col gap-5 py-5">

    {{-- Hero Banner --}}
    <section class="fe-hero-banner">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-1">
            <div class="flex flex-col gap-1.5">
                <span class="text-xs text-slate-300">صباح الخير، {{ $admin->name }} 👋</span>
                <h2 class="text-xl md:text-2xl font-extrabold text-white m-0">
                    إدارة أقوى لشبكة الشحن كل يوم
                </h2>
                <p class="text-xs text-slate-300 m-0">
                    تابع الشحنات، المناديب، التجار، والتحصيلات المالية (COD) من مكان واحد.
                </p>
            </div>

            <div class="flex items-center gap-4">
                <div class="text-end">
                    <div class="text-base font-extrabold text-white">شحن أسرع. إدارة أذكى.</div>
                    <div class="text-xs font-semibold text-[#ff6b35]">كل تفاصيل عملياتك تحت السيطرة</div>
                </div>
                <img src="{{ asset('assets/frontend/images/white-logo.png') }}"
                     alt="Fathallah Express"
                     style="height: 48px; width: auto; object-fit: contain;">
            </div>
        </div>
    </section>

    {{-- Filter & Context Bar --}}
    <section class="fe-card flex flex-wrap items-center justify-between gap-3 py-3 px-4">
        <div class="flex items-center gap-1 bg-slate-100 p-1 rounded-xl" id="feRangeFilters">
            <button type="button" class="fe-filter-pill" data-range="7h">آخر 7 ساعات</button>
            <button type="button" class="fe-filter-pill is-active" data-range="30d">آخر 30 يوم</button>
            <button type="button" class="fe-filter-pill" data-range="90d">آخر 90 يوم</button>
        </div>

        <div class="flex items-center gap-3 flex-wrap">
            <span class="inline-flex items-center gap-1.5 text-xs font-semibold text-[#ff6b35]">
                <i class="ki-filled ki-geolocation"></i>
                جميع المحافظات والمخازن
            </span>
            <a href="#reports" class="kt-btn kt-btn-outline kt-btn-sm">
                <i class="ki-filled ki-document"></i>
                التقرير المالي اليومي
            </a>
        </div>
    </section>

    {{-- Section Header --}}
    <div class="flex items-center justify-between">
        <h3 class="text-base font-bold text-slate-800 m-0">مؤشرات الأداء</h3>
        <span class="text-xs text-muted-foreground">بيانات تجريبية للمعاينة — سيتم ربطها بقاعدة البيانات</span>
    </div>

    {{-- Financial KPIs --}}
    <section class="fe-card">
        <div class="flex items-center gap-2 border-b border-border pb-3 mb-4">
            <i class="ki-filled ki-wallet text-lg text-[#ff6b35]"></i>
            <h4 class="text-sm font-bold text-slate-800 m-0">الأداء المالي (COD والتسويات)</h4>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
            <div class="fe-kpi-tile">
                <i class="ki-filled ki-arrow-up-left text-xs text-muted-foreground absolute top-3.5 end-3.5"></i>
                <div class="text-xs font-medium text-muted-foreground">الرصيد الكلي (COD)</div>
                <div class="mt-2 flex items-baseline gap-1.5">
                    <span class="text-2xl font-extrabold text-emerald-600">79,700.00</span>
                    <span class="text-xs font-semibold text-muted-foreground">ج.م</span>
                </div>
                <span class="mt-2 inline-block rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">+12.4% عن الفترة السابقة</span>
            </div>

            <div class="fe-kpi-tile">
                <i class="ki-filled ki-arrow-up-left text-xs text-muted-foreground absolute top-3.5 end-3.5"></i>
                <div class="text-xs font-medium text-muted-foreground">عهدة المناديب الحالية</div>
                <div class="mt-2 flex items-baseline gap-1.5">
                    <span class="text-2xl font-extrabold text-amber-600">18,450.00</span>
                    <span class="text-xs font-semibold text-muted-foreground">ج.م</span>
                </div>
                <span class="mt-2 inline-block rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">مع 14 مندوب</span>
            </div>

            <div class="fe-kpi-tile">
                <i class="ki-filled ki-arrow-up-left text-xs text-muted-foreground absolute top-3.5 end-3.5"></i>
                <div class="text-xs font-medium text-muted-foreground">الرصيد القابل للسداد للتجار</div>
                <div class="mt-2 flex items-baseline gap-1.5">
                    <span class="text-2xl font-extrabold text-[#0b132b]">45,200.00</span>
                    <span class="text-xs font-semibold text-muted-foreground">ج.م</span>
                </div>
                <span class="mt-2 inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">جاهز للتحويل</span>
            </div>

            <div class="fe-kpi-tile">
                <i class="ki-filled ki-arrow-up-left text-xs text-muted-foreground absolute top-3.5 end-3.5"></i>
                <div class="text-xs font-medium text-muted-foreground">صافي أرباح الشحن</div>
                <div class="mt-2 flex items-baseline gap-1.5">
                    <span class="text-2xl font-extrabold text-[#ff6b35]">16,050.00</span>
                    <span class="text-xs font-semibold text-muted-foreground">ج.م</span>
                </div>
                <span class="mt-2 inline-block rounded-md bg-orange-50 px-2 py-0.5 text-[11px] font-semibold text-[#ff6b35]">+8.2% عن الفترة السابقة</span>
            </div>
        </div>
    </section>

    {{-- Shipments KPIs --}}
    <section class="fe-card">
        <div class="flex items-center gap-2 border-b border-border pb-3 mb-4">
            <i class="ki-filled ki-package text-lg text-[#0b132b]"></i>
            <h4 class="text-sm font-bold text-slate-800 m-0">حالة الشحنات والتشغيل</h4>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
            <div class="fe-kpi-tile">
                <i class="ki-filled ki-arrow-up-left text-xs text-muted-foreground absolute top-3.5 end-3.5"></i>
                <div class="text-xs font-medium text-muted-foreground">كل الشحنات</div>
                <div class="mt-2 text-2xl font-extrabold text-[#0b132b]">301</div>
                <div class="mt-1.5 text-[11px] text-muted-foreground">إجمالي الفترة المحددة</div>
            </div>

            <div class="fe-kpi-tile">
                <i class="ki-filled ki-arrow-up-left text-xs text-muted-foreground absolute top-3.5 end-3.5"></i>
                <div class="text-xs font-medium text-muted-foreground">شحنات غير مسددة</div>
                <div class="mt-2 text-2xl font-extrabold text-amber-600">24</div>
                <div class="mt-1.5 text-[11px] text-muted-foreground">قيد التوصيل أو التحصيل</div>
            </div>

            <div class="fe-kpi-tile">
                <i class="ki-filled ki-arrow-up-left text-xs text-muted-foreground absolute top-3.5 end-3.5"></i>
                <div class="text-xs font-medium text-muted-foreground">شحنات جاهزة للسداد</div>
                <div class="mt-2 text-2xl font-extrabold text-emerald-600">273</div>
                <div class="mt-1.5 text-[11px] text-muted-foreground">تم التسليم والتحصيل</div>
            </div>

            <div class="fe-kpi-tile">
                <i class="ki-filled ki-arrow-up-left text-xs text-muted-foreground absolute top-3.5 end-3.5"></i>
                <div class="text-xs font-medium text-muted-foreground">مرتجع / في مخزن المرتجع</div>
                <div class="mt-2 text-2xl font-extrabold text-red-600">12</div>
                <div class="mt-1.5 text-[11px] text-muted-foreground">نسبة 3.99%</div>
            </div>
        </div>
    </section>

    {{-- Analytics Row: Donut Chart + Governorates Table --}}
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {{-- Donut Chart --}}
        <section class="fe-card lg:col-span-5 flex flex-col">
            <div class="flex items-center justify-between border-b border-border pb-3 mb-4">
                <h4 class="text-sm font-bold text-slate-800 m-0">نسب التسليمات (حالات الشحنة)</h4>
                <span class="text-xs font-semibold text-emerald-600">94.02% نجاح</span>
            </div>
            <div id="feDeliveryChart" class="flex-1 min-h-[300px]"></div>
        </section>

        {{-- Governorates Table --}}
        <section class="fe-card lg:col-span-7">
            <div class="flex items-center justify-between border-b border-border pb-3 mb-4">
                <h4 class="text-sm font-bold text-slate-800 m-0">نسب تسليمات المحافظات</h4>
                <a href="#zones" class="text-xs font-semibold text-[#ff6b35] hover:underline">إدارة المناطق والتسعير</a>
            </div>

            <div class="overflow-x-auto">
                <table class="w-full text-sm text-start">
                    <thead>
                        <tr class="bg-[#0b132b] text-white text-xs">
                            <th class="px-3 py-2.5 rounded-s-lg">م</th>
                            <th class="px-3 py-2.5">المدينة</th>
                            <th class="px-3 py-2.5">عدد الشحنات</th>
                            <th class="px-3 py-2.5">تسليمات ناجحة</th>
                            <th class="px-3 py-2.5">تسليمات غير ناجحة</th>
                            <th class="px-3 py-2.5 text-center rounded-e-lg">عرض المناطق</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-border">
                        @php
                            $governorates = [
                                ['city' => 'الإسكندرية', 'total' => 52, 'ok' => 52, 'ok_pct' => '100.0%', 'fail' => 0, 'fail_pct' => '0%'],
                                ['city' => 'الدقهلية', 'total' => 37, 'ok' => 35, 'ok_pct' => '94.6%', 'fail' => 2, 'fail_pct' => '5.4%'],
                                ['city' => 'الشرقية', 'total' => 27, 'ok' => 25, 'ok_pct' => '92.6%', 'fail' => 2, 'fail_pct' => '7.4%'],
                                ['city' => 'أطراف القاهرة', 'total' => 19, 'ok' => 19, 'ok_pct' => '100.0%', 'fail' => 0, 'fail_pct' => '0%'],
                                ['city' => 'الغربية', 'total' => 18, 'ok' => 16, 'ok_pct' => '88.9%', 'fail' => 2, 'fail_pct' => '11.1%'],
                                ['city' => 'القليوبية', 'total' => 13, 'ok' => 11, 'ok_pct' => '84.6%', 'fail' => 2, 'fail_pct' => '15.4%'],
                                ['city' => 'الجيزة', 'total' => 12, 'ok' => 11, 'ok_pct' => '91.7%', 'fail' => 1, 'fail_pct' => '8.3%'],
                            ];
                        @endphp
                        @foreach ($governorates as $index => $row)
                            <tr class="hover:bg-slate-50">
                                <td class="px-3 py-2.5 text-xs text-muted-foreground">{{ $index + 1 }}</td>
                                <td class="px-3 py-2.5 font-semibold text-slate-800">{{ $row['city'] }}</td>
                                <td class="px-3 py-2.5">
                                    <span class="inline-block rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-[#0b132b]">
                                        {{ $row['total'] }}
                                    </span>
                                </td>
                                <td class="px-3 py-2.5">
                                    <span class="inline-block rounded-md bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                                        {{ $row['ok'] }} ({{ $row['ok_pct'] }})
                                    </span>
                                </td>
                                <td class="px-3 py-2.5">
                                    <span class="inline-block rounded-md bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-600">
                                        {{ $row['fail'] }} ({{ $row['fail_pct'] }})
                                    </span>
                                </td>
                                <td class="px-3 py-2.5 text-center">
                                    <a href="#zones" class="inline-flex items-center gap-1 rounded-lg bg-orange-50 px-3 py-1 text-xs font-semibold text-[#ff6b35] hover:bg-orange-100">
                                        عرض المناطق
                                    </a>
                                </td>
                            </tr>
                        @endforeach
                    </tbody>
                </table>
            </div>
        </section>
    </div>

</div>
@endsection

@push('js')
<script>
document.addEventListener('DOMContentLoaded', function () {
    // Filter pill toggle
    document.querySelectorAll('#feRangeFilters .fe-filter-pill').forEach(function (btn) {
        btn.addEventListener('click', function () {
            document.querySelectorAll('#feRangeFilters .fe-filter-pill').forEach(b => b.classList.remove('is-active'));
            this.classList.add('is-active');
        });
    });

    // ApexCharts Donut for 12 shipment statuses
    const chartEl = document.getElementById('feDeliveryChart');
    if (chartEl && typeof ApexCharts !== 'undefined') {
        const options = {
            chart: {
                type: 'donut',
                height: 310,
                fontFamily: 'Alexandria, sans-serif'
            },
            labels: [
                'تم التسليم',
                'في الشحن',
                'في مخزن الشحن',
                'قيد الانتظار',
                'مرتجع',
                'مؤجلة',
                'تسليم جزئي',
                'مرتجع جزئي',
                'ملغاة',
                'في مخزن المرتجع',
                'في الشحن للراسل',
                'تم التسليم للراسل'
            ],
            series: [283, 6, 3, 2, 3, 1, 1, 1, 1, 0, 0, 0],
            colors: [
                '#14b8a6', '#ff6b35', '#6366f1', '#0b132b',
                '#ef4444', '#f59e0b', '#0ea5e9', '#3b82f6',
                '#f43f5e', '#8b5cf6', '#eab308', '#10b981'
            ],
            legend: {
                position: 'bottom',
                fontSize: '11px'
            },
            dataLabels: {
                enabled: true,
                formatter: function (val) {
                    return val >= 3 ? val.toFixed(1) + '%' : '';
                }
            },
            plotOptions: {
                pie: {
                    donut: {
                        size: '65%'
                    }
                }
            }
        };

        new ApexCharts(chartEl, options).render();
    }
});
</script>
@endpush
