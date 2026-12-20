@extends('layouts.admin')

@section('title', 'تعديل فترة مالية')
@section('page_title', 'تعديل فترة مالية')

@section('breadcrumbs')
    <a href="{{ route('admin.financial.periods.index') }}" class="text-secondary-foreground hover:text-primary">الفترات المالية</a>
    <i class="ki-filled ki-left text-muted-foreground text-[10px]"></i>
    <span class="text-slate-700 font-semibold">تعديل: {{ $period->name }}</span>
@endsection

@section('content')
<div class="kt-container-fixed py-5">

    <div class="fe-page-header">
        <div>
            <h2 class="fe-page-title">تعديل فترة مالية</h2>
            <p class="fe-page-subtitle">تحديث بيانات الفترة: {{ $period->name }}</p>
        </div>

        <a href="{{ route('admin.financial.periods.index') }}" class="fe-btn-primary">
            <i class="ki-filled ki-right"></i>
            العودة إلى الفترات
        </a>
    </div>

    <section class="fe-form-card">
        <form method="POST" action="{{ route('admin.financial.periods.update', $period) }}">
            @csrf
            @method('PUT')

            <div class="fe-form-section">
                <h3 class="fe-form-section-title">بيانات الفترة المالية</h3>
                <p class="fe-form-section-desc">تعديل الاسم أو الكود أو التواريخ.</p>

                <div class="fe-form-grid">
                    <div class="fe-field" style="grid-column: 1 / -1;">
                        <label for="name" class="fe-label">اسم الفترة <span class="text-danger">*</span></label>
                        <input id="name" type="text" name="name" value="{{ old('name', $period->name) }}"
                               class="fe-input @error('name') is-invalid @enderror" required>
                        @error('name') <span class="fe-error-text">{{ $message }}</span> @enderror
                    </div>

                    <div class="fe-field">
                        <label for="start_date" class="fe-label">تاريخ البداية <span class="text-danger">*</span></label>
                        <input id="start_date" type="date" name="start_date" value="{{ old('start_date', $period->start_date->format('Y-m-d')) }}"
                               class="fe-input @error('start_date') is-invalid @enderror" required>
                        @error('start_date') <span class="fe-error-text">{{ $message }}</span> @enderror
                    </div>

                    <div class="fe-field">
                        <label for="end_date" class="fe-label">تاريخ النهاية <span class="text-danger">*</span></label>
                        <input id="end_date" type="date" name="end_date" value="{{ old('end_date', $period->end_date->format('Y-m-d')) }}"
                               class="fe-input @error('end_date') is-invalid @enderror" required>
                        @error('end_date') <span class="fe-error-text">{{ $message }}</span> @enderror
                    </div>

                    <div class="fe-field" style="grid-column: 1 / -1;">
                        <label for="notes" class="fe-label">ملاحظات</label>
                        <input id="notes" type="text" name="notes" value="{{ old('notes', $period->notes) }}" class="fe-input">
                    </div>
                </div>
            </div>

            <div class="fe-form-section flex items-center justify-end gap-3">
                <a href="{{ route('admin.financial.periods.index') }}" class="fe-btn-outline">إلغاء</a>
                <button type="submit" class="fe-btn-primary">
                    <i class="ki-filled ki-check"></i>
                    تحديث الفترة
                </button>
            </div>
        </form>
    </section>

</div>
@endsection
