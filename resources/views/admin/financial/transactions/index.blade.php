@extends('layouts.admin')

@section('title', 'الإيرادات والمصروفات')
@section('page_title', 'الإيرادات والمصروفات')

@section('breadcrumbs')
    <span class="text-slate-700 font-semibold">الإيرادات والمصروفات</span>
@endsection

@section('content')
<div class="kt-container-fixed py-5">

    {{-- Top 3 KPI Summary Cards --}}
    <div class="fe-stats-grid-3">
        <div class="fe-stat-card">
            <div class="fe-stat-info">
                <div class="fe-stat-label">إجمالي الإيرادات</div>
                <div class="fe-stat-value-wrap">
                    <span class="fe-stat-value fe-stat-value-income" dir="ltr">{{ number_format($totalIncome, 2) }}</span>
                    <span class="fe-stat-currency">EGP</span>
                </div>
            </div>
            <div class="fe-stat-icon-box fe-stat-icon-income">
                <i class="ki-filled ki-arrow-down-left"></i>
            </div>
        </div>

        <div class="fe-stat-card">
            <div class="fe-stat-info">
                <div class="fe-stat-label">إجمالي المصروفات</div>
                <div class="fe-stat-value-wrap">
                    <span class="fe-stat-value fe-stat-value-expense" dir="ltr">{{ number_format($totalExpense, 2) }}</span>
                    <span class="fe-stat-currency">EGP</span>
                </div>
            </div>
            <div class="fe-stat-icon-box fe-stat-icon-expense">
                <i class="ki-filled ki-arrow-up-right"></i>
            </div>
        </div>

        <div class="fe-stat-card">
            <div class="fe-stat-info">
                <div class="fe-stat-label">صافي الإيرادات</div>
                <div class="fe-stat-value-wrap">
                    <span class="fe-stat-value fe-stat-value-net" dir="ltr">{{ number_format($totalIncome - $totalExpense, 2) }}</span>
                    <span class="fe-stat-currency">EGP</span>
                </div>
            </div>
            <div class="fe-stat-icon-box fe-stat-icon-net">
                <i class="ki-filled ki-wallet"></i>
            </div>
        </div>
    </div>

    {{-- Filter Card --}}
    <section class="fe-filter-card">
        <div class="fe-filter-header">
            <div class="fe-stat-icon-box fe-stat-icon-net">
                <i class="ki-filled ki-filter"></i>
            </div>
            <div>
                <h2 class="fe-form-section-title">فلترة الإيرادات والمصروفات</h2>
                <p class="fe-form-section-desc" style="margin-bottom: 0;">البحث وتصفية الحركات المالية حسب التاريخ.</p>
            </div>
        </div>

        <form method="GET" action="{{ route('admin.financial.transactions.index') }}">
            @if (request('type'))
                <input type="hidden" name="type" value="{{ request('type') }}">
            @endif

            <div class="fe-filter-grid-3">
                <div class="fe-field">
                    <label for="search" class="fe-label">بحث</label>
                    <input id="search" type="text" name="search" value="{{ request('search') }}"
                           class="fe-input" placeholder="البحث في الحركات...">
                </div>

                <div class="fe-field">
                    <label for="from_date" class="fe-label">من تاريخ</label>
                    <input id="from_date" type="date" name="from_date" value="{{ request('from_date') }}"
                           class="fe-input">
                </div>

                <div class="fe-field">
                    <label for="to_date" class="fe-label">إلى تاريخ</label>
                    <input id="to_date" type="date" name="to_date" value="{{ request('to_date') }}"
                           class="fe-input">
                </div>
            </div>

            <div class="fe-filter-actions">
                <a href="{{ route('admin.financial.transactions.index') }}" class="fe-btn-outline fe-btn-sm" title="إعادة ضبط">
                    <i class="ki-filled ki-arrows-circle"></i>
                </a>
                <button type="submit" class="fe-btn-primary">
                    <i class="ki-filled ki-filter"></i>
                    تطبيق التصفية
                </button>
            </div>
        </form>
    </section>

    {{-- Transactions Table Card with Tabs --}}
    <section class="fe-surface-card">
        {{-- Tabs --}}
        <div class="fe-tabs-bar">
            <a href="{{ route('admin.financial.transactions.index', request()->except(['type', 'page'])) }}"
               class="fe-tab-link {{ ! request('type') ? 'is-active' : '' }}">
                <i class="ki-filled ki-element-11"></i>
                جميع الحركات
            </a>
            <a href="{{ route('admin.financial.transactions.index', array_merge(request()->except('page'), ['type' => \App\Enums\Financial\FinancialTransactionTypeEnum::INCOME->value])) }}"
               class="fe-tab-link {{ (string) request('type') === (string) \App\Enums\Financial\FinancialTransactionTypeEnum::INCOME->value ? 'is-active' : '' }}">
                <i class="ki-filled ki-arrow-down"></i>
                إيراد
            </a>
            <a href="{{ route('admin.financial.transactions.index', array_merge(request()->except('page'), ['type' => \App\Enums\Financial\FinancialTransactionTypeEnum::EXPENSE->value])) }}"
               class="fe-tab-link {{ (string) request('type') === (string) \App\Enums\Financial\FinancialTransactionTypeEnum::EXPENSE->value ? 'is-active' : '' }}">
                <i class="ki-filled ki-arrow-up"></i>
                مصروف
            </a>
        </div>

        {{-- Subheader with Action Buttons --}}
        <div class="fe-table-subheader">
            <div class="flex items-center gap-3">
                <div class="fe-stat-icon-box fe-stat-icon-net" style="width: 40px; height: 40px; font-size: 18px;">
                    <i class="ki-filled ki-wallet"></i>
                </div>
                <div>
                    <h3 class="fe-form-section-title">الحركات المالية</h3>
                    <p class="fe-form-section-desc" style="margin-bottom: 0;">إدارة ومتابعة جميع حركات الإيرادات والمصروفات المالية.</p>
                </div>
            </div>

            <div class="flex flex-wrap items-center gap-2">
                <a href="{{ route('admin.financial.transactions.create', ['type' => \App\Enums\Financial\FinancialTransactionTypeEnum::INCOME->value]) }}"
                   class="fe-btn-primary">
                    <i class="ki-filled ki-plus"></i>
                    إضافة إيراد
                </a>
                <a href="{{ route('admin.financial.transactions.create', ['type' => \App\Enums\Financial\FinancialTransactionTypeEnum::EXPENSE->value]) }}"
                   class="fe-btn-primary">
                    <i class="ki-filled ki-plus"></i>
                    إضافة مصروف
                </a>
            </div>
        </div>

        <div class="overflow-x-auto">
            <table class="fe-table">
                <thead>
                    <tr>
                        <th>رقم الحركة</th>
                        <th>التاريخ</th>
                        <th>التصنيف</th>
                        <th>الحساب</th>
                        <th>تم الإنشاء بواسطة</th>
                        <th>المبلغ</th>
                        <th>الإجراءات</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse ($transactions as $trx)
                        <tr>
                            <td>
                                <div class="font-bold text-slate-800">{{ $trx->transaction_number }}</div>
                                <div class="text-xs text-muted-foreground">{{ $trx->status->label() }}</div>
                            </td>
                            <td dir="ltr">{{ $trx->transaction_date?->format('Y-m-d') }}</td>
                            <td>
                                <div class="font-semibold text-slate-800">{{ $trx->category?->name ?? '—' }}</div>
                                <span class="fe-badge {{ $trx->type->badgeClass() }} mt-1">
                                    {{ $trx->type->label() }}
                                </span>
                            </td>
                            <td class="font-semibold text-slate-800">{{ $trx->account?->name ?? '—' }}</td>
                            <td>{{ $trx->creator?->name ?? 'أدمن النظام' }}</td>
                            <td class="font-extrabold {{ $trx->type === \App\Enums\Financial\FinancialTransactionTypeEnum::INCOME ? 'fe-stat-value-income' : 'fe-stat-value-expense' }}" dir="ltr">
                                {{ $trx->type === \App\Enums\Financial\FinancialTransactionTypeEnum::INCOME ? '+' : '-' }}{{ number_format((float) $trx->amount, 2) }} {{ $trx->currency }}
                            </td>
                            <td>
                                <div class="inline-flex items-center justify-center gap-2">
                                    @if ($trx->status === \App\Enums\Financial\FinancialTransactionStatusEnum::DRAFT)
                                        <form method="POST" action="{{ route('admin.financial.transactions.post', $trx) }}" class="inline-flex">
                                            @csrf
                                            <button type="submit" title="ترحيل وتحديث الرصيد" class="fe-icon-btn fe-icon-btn-success">
                                                <i class="ki-filled ki-check"></i>
                                            </button>
                                        </form>
                                    @endif

                                    @if ($trx->status !== \App\Enums\Financial\FinancialTransactionStatusEnum::VOIDED)
                                        <form method="POST" action="{{ route('admin.financial.transactions.void', $trx) }}"
                                              class="fe-confirm-void inline-flex">
                                            @csrf
                                            <button type="submit" title="إلغاء الحركة" class="fe-icon-btn fe-icon-btn-delete">
                                                <i class="ki-filled ki-cross"></i>
                                            </button>
                                        </form>
                                    @endif
                                </div>
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="7" class="fe-empty-cell">لا توجد حركات مالية مسجلة حتى الآن.</td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>

        @if ($transactions->hasPages())
            <div class="px-5 py-4 border-t border-slate-100">{{ $transactions->links() }}</div>
        @endif
    </section>

</div>
@endsection

@push('js')
<script>
document.querySelectorAll('.fe-confirm-void').forEach(function (form) {
    form.addEventListener('submit', function (e) {
        e.preventDefault();
        Swal.fire({
            title: 'تأكيد الإلغاء',
            text: 'سيتم إلغاء الحركة المالية وعكس أثرها على رصيد الحساب. هل تريد المتابعة؟',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ff6b35',
            cancelButtonColor: '#64748b',
            confirmButtonText: 'نعم، ألغِ الحركة',
            cancelButtonText: 'تراجع'
        }).then(function (r) { if (r.isConfirmed) form.submit(); });
    });
});
</script>
@endpush
