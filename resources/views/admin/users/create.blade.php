@extends('layouts.admin')

@section('title', 'إضافة مستخدم')
@section('page_title', 'إضافة مستخدم')

@section('breadcrumbs')
    <a href="{{ route('admin.users.index') }}" class="text-secondary-foreground hover:text-primary">جميع مستخدمي النظام</a>
    <i class="ki-filled ki-left text-muted-foreground text-[10px]"></i>
    <span class="text-slate-700 font-semibold">إضافة مستخدم</span>
@endsection

@section('content')
<div class="kt-container-fixed py-5">

    <div class="fe-page-header">
        <div>
            <h2 class="fe-page-title">إضافة مستخدم</h2>
            <p class="fe-page-subtitle">إنشاء مستخدم جديد وتحديد بيانات الحساب الخاصة به.</p>
        </div>

        <a href="{{ route('admin.users.index') }}" class="fe-btn-primary">
            <i class="ki-filled ki-right"></i>
            العودة إلى المستخدمين
        </a>
    </div>

    <section class="fe-form-card">
        <form method="POST" action="{{ route('admin.users.store') }}">
            @csrf

            <div class="fe-form-section">
                <h3 class="fe-form-section-title">البيانات الأساسية</h3>
                <p class="fe-form-section-desc">أدخل البيانات الأساسية الخاصة بالمستخدم.</p>

                <div class="fe-form-grid">
                    <div class="fe-field">
                        <label for="name" class="fe-label">الاسم <span class="text-danger">*</span></label>
                        <input id="name" type="text" name="name" value="{{ old('name') }}"
                               class="fe-input @error('name') is-invalid @enderror"
                               placeholder="أدخل الاسم" required>
                        @error('name') <span class="fe-error-text">{{ $message }}</span> @enderror
                    </div>

                    <div class="fe-field">
                        <label for="username" class="fe-label">اسم المستخدم</label>
                        <input id="username" type="text" name="username" value="{{ old('username') }}"
                               class="fe-input @error('username') is-invalid @enderror"
                               placeholder="أدخل اسم المستخدم (أو اتركه للتوليد التلقائي)">
                        @error('username') <span class="fe-error-text">{{ $message }}</span> @enderror
                    </div>

                    <div class="fe-field">
                        <label for="email" class="fe-label">البريد الإلكتروني <span class="text-danger">*</span></label>
                        <input id="email" type="email" name="email" value="{{ old('email') }}"
                               class="fe-input @error('email') is-invalid @enderror"
                               placeholder="أدخل البريد الإلكتروني" required>
                        @error('email') <span class="fe-error-text">{{ $message }}</span> @enderror
                    </div>

                    <div class="fe-field">
                        <label for="phone" class="fe-label">رقم الهاتف <span class="text-danger">*</span></label>
                        <input id="phone" type="text" name="phone" value="{{ old('phone') }}"
                               class="fe-input @error('phone') is-invalid @enderror"
                               placeholder="أدخل رقم الهاتف" required>
                        @error('phone') <span class="fe-error-text">{{ $message }}</span> @enderror
                    </div>
                </div>
            </div>

            <div class="fe-form-section">
                <h3 class="fe-form-section-title">بيانات تسجيل الدخول</h3>
                <p class="fe-form-section-desc">حدد كلمة المرور التي سيستخدمها المستخدم لتسجيل الدخول إلى النظام.</p>

                <div class="fe-form-grid">
                    <div class="fe-field">
                        <label for="password" class="fe-label">كلمة المرور <span class="text-danger">*</span></label>
                        <input id="password" type="password" name="password"
                               class="fe-input @error('password') is-invalid @enderror"
                               placeholder="أدخل كلمة المرور" required>
                        @error('password') <span class="fe-error-text">{{ $message }}</span> @enderror
                    </div>

                    <div class="fe-field">
                        <label for="password_confirmation" class="fe-label">تأكيد كلمة المرور <span class="text-danger">*</span></label>
                        <input id="password_confirmation" type="password" name="password_confirmation"
                               class="fe-input" placeholder="تأكيد كلمة المرور" required>
                    </div>
                </div>
            </div>

            <div class="fe-form-section">
                <h3 class="fe-form-section-title">حالة الحساب</h3>
                <p class="fe-form-section-desc">تحديد إمكانية تسجيل دخول المستخدم للوحة التحكم.</p>

                <label class="inline-flex items-center gap-2 cursor-pointer">
                    <input id="is_active" type="checkbox" name="is_active" value="1" class="kt-checkbox"
                           {{ old('is_active', '1') ? 'checked' : '' }}>
                    <span class="text-sm font-semibold text-slate-700">حساب نشط</span>
                </label>
            </div>

            <div class="fe-form-section flex items-center justify-end gap-3">
                <a href="{{ route('admin.users.index') }}" class="fe-btn-outline">إلغاء</a>
                <button type="submit" class="fe-btn-primary">
                    <i class="ki-filled ki-check"></i>
                    حفظ المستخدم
                </button>
            </div>
        </form>
    </section>

</div>
@endsection
