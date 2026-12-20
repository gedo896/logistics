@extends('layouts.admin')

@section('title', 'المستخدمين')
@section('page_title', 'المستخدمين')

@section('breadcrumbs')
    <span class="text-slate-700 font-semibold">جميع مستخدمي النظام</span>
@endsection

@section('content')
<div class="kt-container-fixed py-5">

    {{-- Top Page Header --}}
    <div class="fe-page-header">
        <div>
            <h2 class="fe-page-title">المستخدمين</h2>
            <p class="fe-page-subtitle">جميع مستخدمي النظام: {{ $users->total() }}</p>
        </div>

        <a href="{{ route('admin.users.create') }}" class="fe-btn-primary">
            <i class="ki-filled ki-plus"></i>
            إضافة مستخدم
        </a>
    </div>

    {{-- Table Card --}}
    <section class="fe-surface-card">
        <div class="fe-table-toolbar">
            <form method="GET" action="{{ route('admin.users.index') }}" class="flex items-center gap-2 w-full sm:w-auto">
                <input
                    type="text"
                    name="search"
                    value="{{ $search }}"
                    class="fe-input"
                    style="max-width: 300px; height: 38px;"
                    placeholder="بحث بالاسم، اسم المستخدم، الإيميل أو الهاتف..."
                >
                <button type="submit" class="fe-btn-outline" style="height: 38px;">بحث</button>
                @if ($search !== '')
                    <a href="{{ route('admin.users.index') }}" class="fe-btn-outline" style="height: 38px;">إلغاء</a>
                @endif
            </form>
        </div>

        <div class="overflow-x-auto">
            <table class="fe-table">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>الاسم</th>
                        <th>اسم المستخدم</th>
                        <th>البريد الإلكتروني</th>
                        <th>رقم الهاتف</th>
                        <th>الحالة</th>
                        <th>تاريخ الإنشاء</th>
                        <th>الإجراءات</th>
                    </tr>
                </thead>
                <tbody>
                    @forelse ($users as $user)
                        <tr>
                            <td>{{ $user->id }}</td>
                            <td class="font-semibold text-slate-800">
                                <span>{{ $user->name }}</span>
                                @if (auth('admin')->id() === $user->id)
                                    <span class="fe-badge fe-badge-info ms-1">حسابك</span>
                                @endif
                            </td>
                            <td>{{ $user->username }}</td>
                            <td>{{ $user->email }}</td>
                            <td dir="ltr">{{ $user->phone ?? '—' }}</td>
                            <td>
                                @if ($user->is_active)
                                    <span class="fe-badge fe-badge-success">نشط</span>
                                @else
                                    <span class="fe-badge fe-badge-danger">معطل</span>
                                @endif
                            </td>
                            <td dir="ltr">{{ $user->created_at?->format('Y-m-d H:i:s') }}</td>
                            <td>
                                <div class="inline-flex items-center justify-center gap-2">
                                    <a href="{{ route('admin.users.edit', $user) }}"
                                       title="تعديل"
                                       class="fe-icon-btn fe-icon-btn-edit">
                                        <i class="ki-filled ki-pencil"></i>
                                    </a>

                                    @if (auth('admin')->id() !== $user->id)
                                        <form method="POST"
                                              action="{{ route('admin.users.destroy', $user) }}"
                                              class="fe-delete-user-form inline-flex">
                                            @csrf
                                            @method('DELETE')
                                            <button type="submit"
                                                    title="حذف"
                                                    class="fe-icon-btn fe-icon-btn-delete">
                                                <i class="ki-filled ki-trash"></i>
                                            </button>
                                        </form>
                                    @endif
                                </div>
                            </td>
                        </tr>
                    @empty
                        <tr>
                            <td colspan="8" style="padding: 36px; color: #64748b;">
                                لا يوجد مستخدمين مطابقين للبحث حالياً.
                            </td>
                        </tr>
                    @endforelse
                </tbody>
            </table>
        </div>

        @if ($users->hasPages())
            <div class="px-5 py-4 border-t border-slate-100">
                {{ $users->links() }}
            </div>
        @endif
    </section>

</div>
@endsection

@push('js')
<script>
document.querySelectorAll('.fe-delete-user-form').forEach(function (form) {
    form.addEventListener('submit', function (event) {
        event.preventDefault();
        Swal.fire({
            title: 'تأكيد الحذف',
            text: 'هل أنت متأكد من حذف هذا المستخدم نهائياً؟',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ff6b35',
            cancelButtonColor: '#64748b',
            confirmButtonText: 'نعم، احذف',
            cancelButtonText: 'إلغاء'
        }).then(function (result) {
            if (result.isConfirmed) {
                form.submit();
            }
        });
    });
});
</script>
@endpush
