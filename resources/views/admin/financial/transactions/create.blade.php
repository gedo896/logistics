@extends('layouts.admin')

@section('title', 'تسجيل حركة مالية')
@section('page_title', 'تسجيل حركة مالية')

@section('breadcrumbs')
    <a href="{{ route('admin.financial.transactions.index') }}" class="text-secondary-foreground hover:text-primary">الإيرادات والمصروفات</a>
    <i class="ki-filled ki-left text-muted-foreground text-[10px]"></i>
    <span class="text-slate-700 font-semibold">تسجيل حركة مالية</span>
@endsection

@section('content')
<div class="kt-container-fixed py-5">

    <div class="fe-page-header">
        <div>
            <h2 class="fe-page-title">تسجيل حركة مالية</h2>
            <p class="fe-page-subtitle">إضافة إيراد جديد أو مصروف جديد وربطه بالحساب والفترة المالية.</p>
        </div>

        <a href="{{ route('admin.financial.transactions.index') }}" class="fe-btn-primary">
            <i class="ki-filled ki-right"></i>
            العودة إلى الحركات
        </a>
    </div>

    <section class="fe-form-card">
        <form method="POST" action="{{ route('admin.financial.transactions.store') }}">
            @csrf

            <div class="fe-form-section">
                <h3 class="fe-form-section-title">تفاصيل الحركة</h3>
                <p class="fe-form-section-desc">اختر نوع الحركة والحساب المالي والفترة والتصنيف.</p>

                <div class="fe-form-grid">
                    <div class="fe-field">
                        <label for="type" class="fe-label">نوع الحركة <span class="text-danger">*</span></label>
                        <select id="type" name="type" class="fe-input @error('type') is-invalid @enderror" required>
                            @foreach ($types as $type)
                                <option value="{{ $type->value }}" @selected((string) old('type', $defaultType ?? 1) === (string) $type->value)>
                                    {{ $type->label() }}
                                </option>
                            @endforeach
                        </select>
                        @error('type') <span class="fe-error-text">{{ $message }}</span> @enderror
                    </div>

                    <div class="fe-field">
                        <label for="financial_category_id" class="fe-label">التصنيف المالي <span class="text-danger">*</span></label>
                        <select id="financial_category_id" name="financial_category_id"
                                class="fe-input @error('financial_category_id') is-invalid @enderror" required>
                            <option value="">اختر التصنيف...</option>
                            @foreach ($categories as $category)
                                <option value="{{ $category->id }}"
                                        data-type="{{ $category->type->value }}"
                                        @selected((string) old('financial_category_id') === (string) $category->id)>
                                    {{ $category->name }} ({{ $category->type->label() }})
                                </option>
                            @endforeach
                        </select>
                        @error('financial_category_id') <span class="fe-error-text">{{ $message }}</span> @enderror
                    </div>

                    <div class="fe-field">
                        <label for="financial_account_id" class="fe-label">الحساب المالي (خزنة / بنك / محفظة) <span class="text-danger">*</span></label>
                        <select id="financial_account_id" name="financial_account_id"
                                class="fe-input @error('financial_account_id') is-invalid @enderror" required>
                            <option value="">اختر الحساب...</option>
                            @foreach ($accounts as $account)
                                <option value="{{ $account->id }}" @selected((string) old('financial_account_id') === (string) $account->id)>
                                    {{ $account->name }} (الرصيد: {{ number_format((float) $account->current_balance, 2) }} {{ $account->currency }})
                                </option>
                            @endforeach
                        </select>
                        @error('financial_account_id') <span class="fe-error-text">{{ $message }}</span> @enderror
                    </div>

                    <div class="fe-field">
                        <label for="financial_period_id" class="fe-label">الفترة المالية <span class="text-danger">*</span></label>
                        <select id="financial_period_id" name="financial_period_id"
                                class="fe-input @error('financial_period_id') is-invalid @enderror" required>
                            @foreach ($periods as $period)
                                <option value="{{ $period->id }}" @selected((string) old('financial_period_id', $periods->first()?->id) === (string) $period->id)>
                                    {{ $period->name }} ({{ $period->start_date->format('Y-m-d') }} → {{ $period->end_date->format('Y-m-d') }})
                                </option>
                            @endforeach
                        </select>
                        @error('financial_period_id') <span class="fe-error-text">{{ $message }}</span> @enderror
                    </div>

                    <div class="fe-field">
                        <label for="amount" class="fe-label">المبلغ <span class="text-danger">*</span></label>
                        <input id="amount" type="number" step="0.01" min="0.01" name="amount" value="{{ old('amount') }}"
                               class="fe-input @error('amount') is-invalid @enderror" placeholder="0.00" required>
                        @error('amount') <span class="fe-error-text">{{ $message }}</span> @enderror
                    </div>

                    <div class="fe-field">
                        <label for="transaction_date" class="fe-label">تاريخ الحركة <span class="text-danger">*</span></label>
                        <input id="transaction_date" type="date" name="transaction_date"
                               value="{{ old('transaction_date', now()->toDateString()) }}"
                               class="fe-input @error('transaction_date') is-invalid @enderror" required>
                        @error('transaction_date') <span class="fe-error-text">{{ $message }}</span> @enderror
                    </div>

                    <div class="fe-field">
                        <label for="reference_number" class="fe-label">رقم مرجعي / إيصال</label>
                        <input id="reference_number" type="text" name="reference_number" value="{{ old('reference_number') }}"
                               class="fe-input" placeholder="رقم التحويل أو الإيصال (اختياري)">
                    </div>

                    <div class="fe-field">
                        <label for="description" class="fe-label">البيان / الوصف</label>
                        <input id="description" type="text" name="description" value="{{ old('description') }}"
                               class="fe-input" placeholder="وصف مختصر للحركة">
                    </div>

                    <div class="fe-field" style="grid-column: 1 / -1;">
                        <label for="notes" class="fe-label">ملاحظات إضافية</label>
                        <input id="notes" type="text" name="notes" value="{{ old('notes') }}" class="fe-input">
                    </div>
                </div>

                <div class="mt-4">
                    <label class="inline-flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" name="post_immediately" value="1" class="kt-checkbox"
                               {{ old('post_immediately', '1') ? 'checked' : '' }}>
                        <span class="text-sm font-semibold text-slate-700">ترحيل فوري وتحديث رصيد الحساب مباشرة</span>
                    </label>
                </div>
            </div>

            <div class="fe-form-section flex items-center justify-end gap-3">
                <a href="{{ route('admin.financial.transactions.index') }}" class="fe-btn-outline">إلغاء</a>
                <button type="submit" class="fe-btn-primary">
                    <i class="ki-filled ki-check"></i>
                    حفظ الحركة المالية
                </button>
            </div>
        </form>
    </section>

</div>
@endsection

@push('js')
<script>
document.addEventListener('DOMContentLoaded', function () {
    const typeSelect = document.getElementById('type');
    const categorySelect = document.getElementById('financial_category_id');
    if (!typeSelect || !categorySelect) return;

    function filterCategories() {
        const selectedType = typeSelect.value;
        Array.from(categorySelect.options).forEach(function (opt) {
            if (!opt.value) return;
            const match = opt.dataset.type === selectedType;
            opt.hidden = !match;
            if (!match && opt.selected) {
                categorySelect.value = '';
            }
        });
    }

    typeSelect.addEventListener('change', filterCategories);
    filterCategories();
});
</script>
@endpush
