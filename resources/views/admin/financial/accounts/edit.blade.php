@extends('layouts.admin')

@section('title', 'تعديل حساب مالي')
@section('page_title', 'تعديل حساب مالي')

@section('breadcrumbs')
    <a href="{{ route('admin.financial.accounts.index') }}" class="text-secondary-foreground hover:text-primary">الحسابات المالية</a>
    <i class="ki-filled ki-left text-muted-foreground text-[10px]"></i>
    <span class="text-slate-700 font-semibold">تعديل: {{ $account->name }}</span>
@endsection

@section('content')
<div class="kt-container-fixed py-5">

    <div class="fe-page-header">
        <div>
            <h2 class="fe-page-title">تعديل حساب مالي</h2>
            <p class="fe-page-subtitle">الرصيد الحالي: <strong>{{ number_format((float) $account->current_balance, 2) }} {{ $account->currency }}</strong> (يتغير تلقائياً عبر الحركات المالية فقط)</p>
        </div>

        <a href="{{ route('admin.financial.accounts.index') }}" class="fe-btn-primary">
            <i class="ki-filled ki-right"></i>
            العودة إلى الحسابات
        </a>
    </div>

    <section class="fe-form-card">
        <form method="POST" action="{{ route('admin.financial.accounts.update', $account) }}">
            @csrf
            @method('PUT')

            <div class="fe-form-section">
                <h3 class="fe-form-section-title">بيانات الحساب</h3>
                <p class="fe-form-section-desc">تعديل البيانات الأساسية للحساب المالي.</p>

                <div class="fe-form-grid">
                    <div class="fe-field">
                        <label for="name" class="fe-label">اسم الحساب <span class="text-danger">*</span></label>
                        <input id="name" type="text" name="name" value="{{ old('name', $account->name) }}"
                               class="fe-input @error('name') is-invalid @enderror" required>
                        @error('name') <span class="fe-error-text">{{ $message }}</span> @enderror
                    </div>

                    <div class="fe-field">
                        <label for="type" class="fe-label">نوع الحساب <span class="text-danger">*</span></label>
                        <select id="type" name="type" class="fe-input @error('type') is-invalid @enderror" required>
                            @foreach ($types as $type)
                                <option value="{{ $type->value }}" @selected((string) old('type', $account->type->value) === (string) $type->value)>
                                    {{ $type->label() }}
                                </option>
                            @endforeach
                        </select>
                        @error('type') <span class="fe-error-text">{{ $message }}</span> @enderror
                    </div>

                    <div class="fe-field">
                        <label for="status" class="fe-label">الحالة <span class="text-danger">*</span></label>
                        <select id="status" name="status" class="fe-input @error('status') is-invalid @enderror" required>
                            @foreach ($statuses as $status)
                                <option value="{{ $status->value }}" @selected((string) old('status', $account->status->value) === (string) $status->value)>
                                    {{ $status->label() }}
                                </option>
                            @endforeach
                        </select>
                        @error('status') <span class="fe-error-text">{{ $message }}</span> @enderror
                    </div>

                    <div class="fe-field">
                        <label for="currency" class="fe-label">العملة <span class="text-danger">*</span></label>
                        <input id="currency" type="text" maxlength="3" name="currency" value="{{ old('currency', $account->currency) }}"
                               class="fe-input" required>
                    </div>

                    <div class="fe-field">
                        <label for="provider_name" class="fe-label">اسم البنك / مزود المحفظة</label>
                        <input id="provider_name" type="text" name="provider_name" value="{{ old('provider_name', $account->provider_name) }}"
                               class="fe-input">
                    </div>

                    <div class="fe-field">
                        <label for="account_reference" class="fe-label">رقم الحساب / المحفظة</label>
                        <input id="account_reference" type="text" name="account_reference" value="{{ old('account_reference', $account->account_reference) }}"
                               class="fe-input">
                    </div>

                    <div class="fe-field">
                        <label for="description" class="fe-label">ملاحظات / وصف</label>
                        <input id="description" type="text" name="description" value="{{ old('description', $account->description) }}"
                               class="fe-input">
                    </div>
                </div>

                <div class="mt-4">
                    <label class="inline-flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" name="allow_negative_balance" value="1" class="kt-checkbox"
                               {{ old('allow_negative_balance', $account->allow_negative_balance) ? 'checked' : '' }}>
                        <span class="text-sm font-semibold text-slate-700">السماح بالرصيد السالب</span>
                    </label>
                </div>
            </div>

            <div class="fe-form-section flex items-center justify-end gap-3">
                <a href="{{ route('admin.financial.accounts.index') }}" class="fe-btn-outline">إلغاء</a>
                <button type="submit" class="fe-btn-primary">
                    <i class="ki-filled ki-check"></i>
                    تحديث الحساب
                </button>
            </div>
        </form>
    </section>

</div>
@endsection
