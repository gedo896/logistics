@extends('layouts.admin')

@section('title', 'إضافة تصنيف مالي')
@section('page_title', 'إضافة تصنيف مالي')

@section('breadcrumbs')
    <a href="{{ route('admin.financial.categories.index') }}" class="text-secondary-foreground hover:text-primary">التصنيفات المالية</a>
    <i class="ki-filled ki-left text-muted-foreground text-[10px]"></i>
    <span class="text-slate-700 font-semibold">إضافة تصنيف</span>
@endsection

@section('content')
<div class="kt-container-fixed py-5">

    <div class="fe-page-header">
        <div>
            <h2 class="fe-page-title">إضافة تصنيف مالي</h2>
            <p class="fe-page-subtitle">إنشاء بند جديد للإيرادات أو المصروفات.</p>
        </div>

        <a href="{{ route('admin.financial.categories.index') }}" class="fe-btn-primary">
            <i class="ki-filled ki-right"></i>
            العودة إلى التصنيفات
        </a>
    </div>

    <section class="fe-form-card">
        <form method="POST" action="{{ route('admin.financial.categories.store') }}">
            @csrf

            <div class="fe-form-section">
                <h3 class="fe-form-section-title">بيانات التصنيف</h3>
                <p class="fe-form-section-desc">حدد اسم التصنيف ونوعه (إيراد أو مصروف).</p>

                <div class="fe-form-grid">
                    <div class="fe-field">
                        <label for="name" class="fe-label">اسم التصنيف <span class="text-danger">*</span></label>
                        <input id="name" type="text" name="name" value="{{ old('name') }}"
                               class="fe-input @error('name') is-invalid @enderror" placeholder="مثال: مصاريف وقود وصيانة" required>
                        @error('name') <span class="fe-error-text">{{ $message }}</span> @enderror
                    </div>

                    <div class="fe-field">
                        <label for="type" class="fe-label">النوع <span class="text-danger">*</span></label>
                        <select id="type" name="type" class="fe-input @error('type') is-invalid @enderror" required>
                            @foreach ($types as $type)
                                <option value="{{ $type->value }}" @selected((string) old('type') === (string) $type->value)>
                                    {{ $type->label() }}
                                </option>
                            @endforeach
                        </select>
                        @error('type') <span class="fe-error-text">{{ $message }}</span> @enderror
                    </div>

                    <div class="fe-field">
                        <label for="parent_id" class="fe-label">التصنيف الأب (اختياري)</label>
                        <select id="parent_id" name="parent_id" class="fe-input">
                            <option value="">— تصنيف رئيسي —</option>
                            @foreach ($parentCategories as $parent)
                                <option value="{{ $parent->id }}" @selected((string) old('parent_id') === (string) $parent->id)>
                                    {{ $parent->name }} ({{ $parent->type->label() }})
                                </option>
                            @endforeach
                        </select>
                    </div>

                    <div class="fe-field">
                        <label for="status" class="fe-label">الحالة <span class="text-danger">*</span></label>
                        <select id="status" name="status" class="fe-input" required>
                            @foreach ($statuses as $status)
                                <option value="{{ $status->value }}" @selected((string) old('status', 1) === (string) $status->value)>
                                    {{ $status->label() }}
                                </option>
                            @endforeach
                        </select>
                    </div>

                    <div class="fe-field">
                        <label for="sort_order" class="fe-label">ترتيب العرض</label>
                        <input id="sort_order" type="number" min="0" name="sort_order" value="{{ old('sort_order', 0) }}" class="fe-input">
                    </div>

                    <div class="fe-field">
                        <label for="description" class="fe-label">الوصف</label>
                        <input id="description" type="text" name="description" value="{{ old('description') }}" class="fe-input">
                    </div>
                </div>
            </div>

            <div class="fe-form-section flex items-center justify-end gap-3">
                <a href="{{ route('admin.financial.categories.index') }}" class="fe-btn-outline">إلغاء</a>
                <button type="submit" class="fe-btn-primary">
                    <i class="ki-filled ki-check"></i>
                    حفظ التصنيف
                </button>
            </div>
        </form>
    </section>

</div>
@endsection
