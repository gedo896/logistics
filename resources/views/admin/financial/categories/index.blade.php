@extends('layouts.admin')

@section('title', 'التصنيفات المالية')
@section('page_title', 'التصنيفات المالية')

@section('breadcrumbs')
    <span class="text-slate-700 font-semibold">التصنيفات المالية (إيرادات / مصروفات)</span>
@endsection

@section('content')
<div class="kt-container-fixed py-5">

    <div class="fe-page-header">
        <div>
            <h2 class="fe-page-title">التصنيفات المالية</h2>
            <p class="fe-page-subtitle">تصنيف بنود الإيرادات والمصروفات ({{ $categories->total() }})</p>
        </div>

        <a href="{{ route('admin.financial.categories.create') }}" class="fe-btn-primary">
            <i class="ki-filled ki-plus"></i>
            إضافة تصنيف
        </a>
    </div>

    <section class="fe-surface-card">
        <div class="fe-table-toolbar">
            <form method="GET" action="{{ route('admin.financial.categories.index') }}" class="flex flex-wrap items-center gap-2 w-full">
                <input type="text" name="search" value="{{ request('search') }}"
                       class="fe-input fe-search-input" placeholder="بحث باسم التصنيف...">

                <select name="type" class="fe-input" style="max-width: 150px; height: 38px;">
                    <option value="">كل الأنواع</option>
                    @foreach ($types as $type)
                        <option value="{{ $type->value }}" @selected((string) request('type') === (string) $type->value)>
                            {{ $type->label() }}
                        </option>
                    @endforeach
                </select>

                <button type="submit" class="fe-btn-outline fe-btn-sm">تصفية</button>
                @if (request()->hasAny(['search', 'type', 'status']))
                    <a href="{{ route('admin.financial.categories.index') }}" class="fe-btn-outline fe-btn-sm">إلغاء</a>
                @endif
            </form>
        </div>

        <div class="overflow-x-auto">
            <table class="fe-table">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>اسم التصنيف</th>
                        <th>التصنيف الأب</th>
                        <th>النوع</th>
                        <th>الترتيب</th>
                        <th>الحالة</th>
                        <th>الإجراءات</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse ($categories as $category)
                        <tr>
                            <td>{{ $category->id }}</td>
                            <td class="font-semibold text-slate-800">
                                {{ $category->name }}
                                @if ($category->is_system)
                                    <span class="fe-badge fe-badge-info ms-1">نظامي</span>
                                @endif
                            </td>
                            <td>{{ $category->parent?->name ?? '—' }}</td>
                            <td>
                                <span class="fe-badge {{ $category->type->badgeClass() }}">
                                    {{ $category->type->label() }}
                                </span>
                            </td>
                            <td>{{ $category->sort_order }}</td>
                            <td>
                                <span class="fe-badge {{ $category->status->badgeClass() }}">
                                    {{ $category->status->label() }}
                                </span>
                            </td>
                            <td>
                                <div class="inline-flex items-center justify-center gap-2">
                                    <a href="{{ route('admin.financial.categories.edit', $category) }}"
                                       title="تعديل" class="fe-icon-btn fe-icon-btn-edit">
                                        <i class="ki-filled ki-pencil"></i>
                                    </a>

                                    @if (! $category->is_system)
                                        <form method="POST" action="{{ route('admin.financial.categories.destroy', $category) }}"
                                              class="fe-confirm-delete inline-flex">
                                            @csrf
                                            @method('DELETE')
                                            <button type="submit" title="حذف" class="fe-icon-btn fe-icon-btn-delete">
                                                <i class="ki-filled ki-trash"></i>
                                            </button>
                                        </form>
                                    @endif
                                </div>
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="7" class="fe-empty-cell">لا توجد تصنيفات مالية مطابقة حالياً.</td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>

        @if ($categories->hasPages())
            <div class="px-5 py-4 border-t border-slate-100">{{ $categories->links() }}</div>
        @endif
    </section>

</div>
@endsection

@push('js')
<script>
document.querySelectorAll('.fe-confirm-delete').forEach(function (form) {
    form.addEventListener('submit', function (e) {
        e.preventDefault();
        Swal.fire({
            title: 'تأكيد الحذف',
            text: 'هل أنت متأكد من حذف هذا التصنيف؟',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ff6b35',
            cancelButtonColor: '#64748b',
            confirmButtonText: 'نعم، احذف',
            cancelButtonText: 'إلغاء'
        }).then(function (r) { if (r.isConfirmed) form.submit(); });
    });
});
</script>
@endpush
