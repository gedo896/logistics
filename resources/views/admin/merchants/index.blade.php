@extends('layouts.admin')

@section('title', 'التجار')
@section('page_title', 'التجار')

@section('breadcrumbs')
    <span class="text-slate-700 font-semibold">إدارة التجار</span>
@endsection

@section('content')
<div class="kt-container-fixed py-5">

    <div class="fe-page-header">
        <div>
            <h2 class="fe-page-title">التجار</h2>
            <p class="fe-page-subtitle">إدارة المتاجر والتجار وحالات الاعتماد والرصيد ({{ $merchants->total() }})</p>
        </div>

        <a href="{{ route('admin.merchants.create') }}" class="fe-btn-primary">
            <i class="ki-filled ki-plus"></i>
            إضافة تاجر
        </a>
    </div>

    <section class="fe-surface-card">
        <div class="fe-table-toolbar">
            <form method="GET" action="{{ route('admin.merchants.index') }}" class="flex flex-wrap items-center gap-2 w-full">
                <input type="text" name="search" value="{{ request('search') }}"
                       class="fe-input fe-search-input" placeholder="بحث بالكود، اسم المتجر، المسؤول، أو الهاتف...">

                <select name="status" class="fe-input fe-filter-select">
                    <option value="">كل الحالات</option>
                    @foreach ($statuses as $status)
                        <option value="{{ $status->value }}" @selected((string) request('status') === (string) $status->value)>
                            {{ $status->label() }}
                        </option>
                    @endforeach
                </select>

                <button type="submit" class="fe-btn-outline fe-btn-sm">تصفية</button>
                @if (request()->hasAny(['search', 'status']))
                    <a href="{{ route('admin.merchants.index') }}" class="fe-btn-outline fe-btn-sm">إلغاء</a>
                @endif
            </form>
        </div>

        <div class="overflow-x-auto">
            <table class="fe-table">
                <thead>
                    <tr>
                        <th>كود التاجر</th>
                        <th>اسم المتجر</th>
                        <th>مسؤول التواصل</th>
                        <th>رقم الهاتف</th>
                        <th>البريد الإلكتروني</th>
                        <th>الرصيد</th>
                        <th>الحالة</th>
                        <th>الإجراءات</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse ($merchants as $merchant)
                        <tr>
                            <td><code>{{ $merchant->merchant_code }}</code></td>
                            <td>
                                <div class="font-semibold text-slate-800">{{ $merchant->store_name }}</div>
                                @if ($merchant->legal_name)
                                    <div class="text-xs text-muted-foreground">{{ $merchant->legal_name }}</div>
                                @endif
                            </td>
                            <td>{{ $merchant->contact_person }}</td>
                            <td dir="ltr">{{ $merchant->phone }}</td>
                            <td>{{ $merchant->email }}</td>
                            <td class="font-bold text-slate-800" dir="ltr">{{ number_format((float) $merchant->balance, 2) }} EGP</td>
                            <td>
                                <span class="fe-badge {{ $merchant->status->badgeClass() }}">
                                    {{ $merchant->status->label() }}
                                </span>
                            </td>
                            <td>
                                <div class="inline-flex items-center justify-center gap-1.5">
                                    @if ($merchant->status !== \App\Enums\Merchant\MerchantStatusEnum::ACTIVE)
                                        <form method="POST" action="{{ route('admin.merchants.approve', $merchant) }}" class="inline-flex">
                                            @csrf
                                            <button type="submit" title="اعتماد وتفعيل" class="fe-icon-btn fe-icon-btn-success">
                                                <i class="ki-filled ki-check"></i>
                                            </button>
                                        </form>
                                    @else
                                        <form method="POST" action="{{ route('admin.merchants.suspend', $merchant) }}" class="inline-flex">
                                            @csrf
                                            <button type="submit" title="إيقاف مؤقت" class="fe-icon-btn fe-icon-btn-warning">
                                                <i class="ki-filled ki-lock"></i>
                                            </button>
                                        </form>
                                    @endif

                                    <a href="{{ route('admin.merchants.edit', $merchant) }}"
                                       title="تعديل" class="fe-icon-btn fe-icon-btn-edit">
                                        <i class="ki-filled ki-pencil"></i>
                                    </a>

                                    <form method="POST" action="{{ route('admin.merchants.destroy', $merchant) }}"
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
                            <td colspan="8" class="fe-empty-cell">لا يوجد تجار مسجلون حالياً.</td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>

        @if ($merchants->hasPages())
            <div class="px-5 py-4 border-t border-slate-100">{{ $merchants->links() }}</div>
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
            text: 'هل أنت متأكد من حذف هذا التاجر؟',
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
