@extends('layouts.admin')

@section('title', 'الفترات المالية')
@section('page_title', 'الفترات المالية')

@section('breadcrumbs')
    <span class="text-slate-700 font-semibold">الفترات المالية</span>
@endsection

@section('content')
<div class="kt-container-fixed py-5">

    <div class="fe-page-header">
        <div>
            <h2 class="fe-page-title">الفترات المالية</h2>
            <p class="fe-page-subtitle">
                @if ($currentFinancialPeriod)
                    الفترة المفتوحة الحالية: <strong>{{ $currentFinancialPeriod->name }}</strong> ({{ $currentFinancialPeriod->start_date->format('Y-m-d') }} → {{ $currentFinancialPeriod->end_date->format('Y-m-d') }})
                @else
                    لا توجد فترة مالية مفتوحة حالياً
                @endif
            </p>
        </div>

        <a href="{{ route('admin.financial.periods.create') }}" class="fe-btn-primary">
            <i class="ki-filled ki-plus"></i>
            إضافة فترة مالية
        </a>
    </div>

    <section class="fe-surface-card">
        <div class="overflow-x-auto">
            <table class="fe-table">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>اسم الفترة</th>
                        <th>من تاريخ</th>
                        <th>إلى تاريخ</th>
                        <th>الحالة</th>
                        <th>الإجراءات</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse ($periods as $period)
                        <tr>
                            <td>{{ $period->id }}</td>
                            <td class="font-semibold text-slate-800">{{ $period->name }}</td>
                            <td dir="ltr">{{ $period->start_date->format('Y-m-d') }}</td>
                            <td dir="ltr">{{ $period->end_date->format('Y-m-d') }}</td>
                            <td>
                                <span class="fe-badge {{ $period->status->badgeClass() }}">
                                    {{ $period->status->label() }}
                                </span>
                            </td>
                            <td>
                                <div class="inline-flex items-center justify-center gap-2">
                                    @if ($period->status !== \App\Enums\Financial\FinancialPeriodStatusEnum::LOCKED)
                                        <a href="{{ route('admin.financial.periods.edit', $period) }}"
                                           title="تعديل" class="fe-icon-btn fe-icon-btn-edit">
                                            <i class="ki-filled ki-pencil"></i>
                                        </a>
                                    @endif

                                    @if ($period->status === \App\Enums\Financial\FinancialPeriodStatusEnum::OPEN)
                                        <form method="POST" action="{{ route('admin.financial.periods.close', $period) }}" class="inline-flex">
                                            @csrf
                                            <button type="submit" title="إغلاق الفترة" class="fe-icon-btn fe-icon-btn-warning">
                                                <i class="ki-filled ki-lock"></i>
                                            </button>
                                        </form>
                                    @elseif ($period->status === \App\Enums\Financial\FinancialPeriodStatusEnum::CLOSED)
                                        <form method="POST" action="{{ route('admin.financial.periods.reopen', $period) }}" class="inline-flex">
                                            @csrf
                                            <button type="submit" title="إعادة فتح" class="fe-icon-btn fe-icon-btn-success">
                                                <i class="ki-filled ki-arrows-circle"></i>
                                            </button>
                                        </form>
                                        <form method="POST" action="{{ route('admin.financial.periods.lock', $period) }}" class="inline-flex">
                                            @csrf
                                            <button type="submit" title="قفل نهائي" class="fe-icon-btn fe-icon-btn-dark">
                                                <i class="ki-filled ki-shield-tick"></i>
                                            </button>
                                        </form>
                                    @endif
                                </div>
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="6" class="fe-empty-cell">لا توجد فترات مالية مسجلة.</td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>

        @if ($periods->hasPages())
            <div class="px-5 py-4 border-t border-slate-100">{{ $periods->links() }}</div>
        @endif
    </section>

</div>
@endsection
