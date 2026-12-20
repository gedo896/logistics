@extends('layouts.admin')

@section('title', 'الحسابات المالية')
@section('page_title', 'الحسابات المالية')

@section('breadcrumbs')
    <span class="text-slate-700 font-semibold">الحسابات المالية (بنوك / محافظ / خزن)</span>
@endsection

@section('content')
<div class="kt-container-fixed py-5">

    <div class="fe-page-header">
        <div>
            <h2 class="fe-page-title">الحسابات المالية</h2>
            <p class="fe-page-subtitle">إدارة الخزن النقدية، الحسابات البنكية، المحافظ الإلكترونية، ونقاط البيع ({{ $accounts->total() }})</p>
        </div>

        <a href="{{ route('admin.financial.accounts.create') }}" class="fe-btn-primary">
            <i class="ki-filled ki-plus"></i>
            إضافة حساب مالي
        </a>
    </div>

    <section class="fe-surface-card">
        <div class="fe-table-toolbar">
            <form method="GET" action="{{ route('admin.financial.accounts.index') }}" class="flex flex-wrap items-center gap-2 w-full">
                <input type="text" name="search" value="{{ request('search') }}"
                       class="fe-input fe-search-input" placeholder="بحث بالاسم أو المرجع...">

                <select name="type" class="fe-input" style="max-width: 170px; height: 38px;">
                    <option value="">كل الأنواع</option>
                    @foreach ($types as $type)
                        <option value="{{ $type->value }}" @selected((string) request('type') === (string) $type->value)>
                            {{ $type->label() }}
                        </option>
                    @endforeach
                </select>

                <select name="status" class="fe-input" style="max-width: 150px; height: 38px;">
                    <option value="">كل الحالات</option>
                    @foreach ($statuses as $status)
                        <option value="{{ $status->value }}" @selected((string) request('status') === (string) $status->value)>
                            {{ $status->label() }}
                        </option>
                    @endforeach
                </select>

                <button type="submit" class="fe-btn-outline fe-btn-sm">تصفية</button>
                @if (request()->hasAny(['search', 'type', 'status']))
                    <a href="{{ route('admin.financial.accounts.index') }}" class="fe-btn-outline fe-btn-sm">إلغاء</a>
                @endif
            </form>
        </div>

        <div class="overflow-x-auto">
            <table class="fe-table">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>اسم الحساب</th>
                        <th>النوع</th>
                        <th>الجهة / المزود</th>
                        <th>الرصيد الحالي</th>
                        <th>الحالة</th>
                        <th>الإجراءات</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse ($accounts as $account)
                        <tr>
                            <td>{{ $account->id }}</td>
                            <td class="font-semibold text-slate-800">{{ $account->name }}</td>
                            <td>
                                <span class="fe-badge {{ $account->type->badgeClass() }}">
                                    {{ $account->type->label() }}
                                </span>
                            </td>
                            <td>{{ $account->provider_name ?? '—' }}</td>
                            <td class="font-bold text-slate-800" dir="ltr">
                                {{ number_format((float) $account->current_balance, 2) }} {{ $account->currency }}
                            </td>
                            <td>
                                <span class="fe-badge {{ $account->status->badgeClass() }}">
                                    {{ $account->status->label() }}
                                </span>
                            </td>
                            <td>
                                <div class="inline-flex items-center justify-center gap-2">
                                    <a href="{{ route('admin.financial.accounts.edit', $account) }}"
                                       title="تعديل" class="fe-icon-btn fe-icon-btn-edit">
                                        <i class="ki-filled ki-pencil"></i>
                                    </a>

                                    <form method="POST" action="{{ route('admin.financial.accounts.destroy', $account) }}"
                                          class="fe-confirm-delete inline-flex">
                                        @csrf
                                        @method('DELETE')
                                        <button type="submit" title="حذف" class="fe-icon-btn fe-icon-btn-delete">
                                            <i class="ki-filled ki-trash"></i>
                                        </button>
                                    </form>
                                </div>
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="7" class="fe-empty-cell">لا توجد حسابات مالية مطابقة حالياً.</td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>

        @if ($accounts->hasPages())
            <div class="px-5 py-4 border-t border-slate-100">{{ $accounts->links() }}</div>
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
            text: 'هل أنت متأكد من حذف هذا الحساب المالي؟',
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
