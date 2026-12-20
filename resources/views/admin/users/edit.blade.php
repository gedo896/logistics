@extends('layouts.admin')

@section('title', 'تعديل مستخدم')
@section('page_title', 'تعديل مستخدم')

@section('breadcrumbs')
    <a href="{{ route('admin.users.index') }}" class="text-secondary-foreground hover:text-primary">جميع مستخدمي النظام</a>
    <i class="ki-filled ki-left text-muted-foreground text-[10px]"></i>
    <span class="text-slate-700 font-semibold">تعديل: {{ $user->name }}</span>
@endsection

@section('content')
<div class="kt-container-fixed py-5">

    <div class="fe-page-header">
        <div>
            <h2 class="fe-page-title">تعديل مستخدم</h2>
            <p class="fe-page-subtitle">تحديث بيانات الحساب وكلمة المرور للمستخدم: {{ $user->name }}.</p>
        </div>

        <a href="{{ route('admin.users.index') }}" class="fe-btn-primary">
            <i class="ki-filled ki-right"></i>
            العودة إلى المستخدمين
        </a>
    </div>

    <section class="fe-form-card">
        <form method="POST" action="{{ route('admin.users.update', $user) }}">
            @csrf
            @method('PUT')

            <div class="fe-form-section">
                <h3 class="fe-form-section-title">البيانات الأساسية</h3>
                <p class="fe-form-section-desc">تعديل البيانات الأساسية الخاصة بالمستخدم.</p>

                <div class="fe-form-grid">
                    <div class="fe-field">
                        <label for="name" class="fe-label">الاسم <span class="text-danger">*</span></label>
                        <input id="name" type="text" name="name" value="{{ old('name', $user->name) }}"
                               class="fe-input @error('name') is-invalid @enderror"
                               placeholder="أدخل الاسم" required>
                        @error('name') <span class="fe-error-text">{{ $message }}</span> @enderror
                    </div>

                    <div class="fe-field">
                        <label for="username" class="fe-label">اسم المستخدم</label>
                        <input id="username" type="text" name="username" value="{{ old('username', $user->username) }}"
                               class="fe-input @error('username') is-invalid @enderror"
                               placeholder="أدخل اسم المستخدم">
                        @error('username') <span class="fe-error-text">{{ $message }}</span> @enderror
                    </div>

                    <div class="fe-field">
                        <label for="email" class="fe-label">البريد الإلكتروني <span class="text-danger">*</span></label>
                        <input id="email" type="email" name="email" value="{{ old('email', $user->email) }}"
                               class="fe-input @error('email') is-invalid @enderror"
                               placeholder="أدخل البريد الإلكتروني" required>
                        @error('email') <span class="fe-error-text">{{ $message }}</span> @enderror
                    </div>

                    <div class="fe-field">
                        <label for="phone" class="fe-label">رقم الهاتف <span class="text-danger">*</span></label>
                        <input id="phone" type="text" name="phone" value="{{ old('phone', $user->phone) }}"
                               class="fe-input @error('phone') is-invalid @enderror"
                               placeholder="أدخل رقم الهاتف" required>
                        @error('phone') <span class="fe-error-text">{{ $message }}</span> @enderror
                    </div>
                </div>
            </div>

            <div class="fe-form-section">
                <h3 class="fe-form-section-title">بيانات تسجيل الدخول</h3>
                <p class="fe-form-section-desc">اترك حقول كلمة المرور فارغة إذا لم ترغب في تغييرها.</p>

                <div class="fe-form-grid">
                    <div class="fe-field">
                        <label for="password" class="fe-label">كلمة المرور الجديدة</label>
                        <input id="password" type="password" name="password"
                               class="fe-input @error('password') is-invalid @enderror"
                               placeholder="أدخل كلمة المرور الجديدة">
                        @error('password') <span class="fe-error-text">{{ $message }}</span> @enderror
                    </div>

                    <div class="fe-field">
                        <label for="password_confirmation" class="fe-label">تأكيد كلمة المرور الجديدة</label>
                        <input id="password_confirmation" type="password" name="password_confirmation"
                               class="fe-input" placeholder="تأكيد كلمة المرور الجديدة">
                    </div>
                </div>
            </div>

            <div class="fe-form-section">
                <h3 class="fe-form-section-title">حالة الحساب</h3>
                <p class="fe-form-section-desc">تحديد إمكانية تسجيل دخول المستخدم للوحة التحكم.</p>

                <label class="inline-flex items-center gap-2 cursor-pointer">
                    <input id="is_active" type="checkbox" name="is_active" value="1" class="kt-checkbox"
                           {{ old('is_active', $user->is_active) ? 'checked' : '' }}>
                    <span class="text-sm font-semibold text-slate-700">حساب نشط</span>
                </label>
            </div>

            <div class="fe-form-section flex items-center justify-end gap-3">
                <a href="{{ route('admin.users.index') }}" class="fe-btn-outline">إلغاء</a>
                <button type="submit" class="fe-btn-primary">
                    <i class="ki-filled ki-check"></i>
                    تحديث البيانات
                </button>
            </div>
        </form>
    </section>

</div>
@endsection
