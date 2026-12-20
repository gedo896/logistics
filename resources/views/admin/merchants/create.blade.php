@extends('layouts.admin')

@section('title', 'إضافة تاجر')
@section('page_title', 'إضافة تاجر')

@section('breadcrumbs')
    <a href="{{ route('admin.merchants.index') }}" class="text-secondary-foreground hover:text-primary">التجار</a>
    <i class="ki-filled ki-left text-muted-foreground text-[10px]"></i>
    <span class="text-slate-700 font-semibold">إضافة تاجر</span>
@endsection

@section('content')
<div class="kt-container-fixed py-5">

    <div class="fe-page-header">
        <div>
            <h2 class="fe-page-title">إضافة تاجر جديد</h2>
            <p class="fe-page-subtitle">يتم توليد كود التاجر (Merchant Code) تلقائياً عند الحفظ.</p>
        </div>

        <a href="{{ route('admin.merchants.index') }}" class="fe-btn-primary">
            <i class="ki-filled ki-right"></i>
            العودة إلى التجار
        </a>
    </div>

    <section class="fe-form-card">
        <form method="POST" action="{{ route('admin.merchants.store') }}">
            @csrf

            {{-- Basic & Contact Info --}}
            <div class="fe-form-section">
                <h3 class="fe-form-section-title">البيانات الأساسية والتواصل</h3>
                <p class="fe-form-section-desc">بيانات المتجر ومسؤول التواصل وعنوان الاستلام (البيك اب).</p>

                <div class="fe-form-grid">
                    <div class="fe-field">
                        <label for="store_name" class="fe-label">اسم المتجر <span class="text-danger">*</span></label>
                        <input id="store_name" type="text" name="store_name" value="{{ old('store_name') }}"
                               class="fe-input @error('store_name') is-invalid @enderror" placeholder="مثال: متجر رواياتي" required>
                        @error('store_name') <span class="fe-error-text">{{ $message }}</span> @enderror
                    </div>

                    <div class="fe-field">
                        <label for="legal_name" class="fe-label">الاسم القانوني / التجاري (اختياري)</label>
                        <input id="legal_name" type="text" name="legal_name" value="{{ old('legal_name') }}"
                               class="fe-input" placeholder="الاسم المسجل بالسجل التجاري">
                    </div>

                    <div class="fe-field">
                        <label for="name" class="fe-label">اسم صاحب الحساب <span class="text-danger">*</span></label>
                        <input id="name" type="text" name="name" value="{{ old('name') }}"
                               class="fe-input @error('name') is-invalid @enderror" placeholder="الاسم الكامل" required>
                        @error('name') <span class="fe-error-text">{{ $message }}</span> @enderror
                    </div>

                    <div class="fe-field">
                        <label for="contact_person" class="fe-label">مسؤول التواصل</label>
                        <input id="contact_person" type="text" name="contact_person" value="{{ old('contact_person') }}"
                               class="fe-input" placeholder="يُستخدم اسم صاحب الحساب إذا تُرك فارغاً">
                    </div>

                    <div class="fe-field">
                        <label for="phone" class="fe-label">رقم الهاتف <span class="text-danger">*</span></label>
                        <input id="phone" type="text" name="phone" value="{{ old('phone') }}"
                               class="fe-input @error('phone') is-invalid @enderror" placeholder="01xxxxxxxxx" required>
                        @error('phone') <span class="fe-error-text">{{ $message }}</span> @enderror
                    </div>

                    <div class="fe-field">
                        <label for="alternate_phone" class="fe-label">هاتف بديل</label>
                        <input id="alternate_phone" type="text" name="alternate_phone" value="{{ old('alternate_phone') }}"
                               class="fe-input" placeholder="01xxxxxxxxx">
                    </div>

                    <div class="fe-field">
                        <label for="whatsapp" class="fe-label">رقم الواتساب</label>
                        <input id="whatsapp" type="text" name="whatsapp" value="{{ old('whatsapp') }}"
                               class="fe-input" placeholder="01xxxxxxxxx">
                    </div>

                    <div class="fe-field">
                        <label for="address" class="fe-label">عنوان الاستلام (البيك اب)</label>
                        <input id="address" type="text" name="address" value="{{ old('address') }}"
                               class="fe-input" placeholder="المحافظة / المنطقة / الشارع">
                    </div>
                </div>
            </div>

            {{-- Legal & Payout Info --}}
            <div class="fe-form-section">
                <h3 class="fe-form-section-title">البيانات القانونية وبيانات السداد</h3>
                <p class="fe-form-section-desc">السجل الضريبي وبيانات تحويل مستحقات التاجر.</p>

                <div class="fe-form-grid">
                    <div class="fe-field">
                        <label for="tax_number" class="fe-label">الرقم الضريبي</label>
                        <input id="tax_number" type="text" name="tax_number" value="{{ old('tax_number') }}" class="fe-input">
                    </div>

                    <div class="fe-field">
                        <label for="commercial_register" class="fe-label">السجل التجاري</label>
                        <input id="commercial_register" type="text" name="commercial_register" value="{{ old('commercial_register') }}" class="fe-input">
                    </div>

                    <div class="fe-field">
                        <label for="payout_method" class="fe-label">طريقة استلام المستحقات</label>
                        <select id="payout_method" name="payout_method" class="fe-input">
                            <option value="">اختر طريقة السداد...</option>
                            <option value="bank_transfer" @selected(old('payout_method') === 'bank_transfer')>تحويل بنكي</option>
                            <option value="vodafone_cash" @selected(old('payout_method') === 'vodafone_cash')>فودافون كاش / محفظة</option>
                            <option value="instapay" @selected(old('payout_method') === 'instapay')>إنستاباي (InstaPay)</option>
                            <option value="cash" @selected(old('payout_method') === 'cash')>نقدي</option>
                        </select>
                    </div>

                    <div class="fe-field">
                        <label for="payout_account" class="fe-label">رقم الحساب / المحفظة / عنوان الدفع</label>
                        <input id="payout_account" type="text" name="payout_account" value="{{ old('payout_account') }}"
                               class="fe-input" placeholder="رقم المحفظة أو IBAN أو InstaPay">
                    </div>

                    <div class="fe-field" style="grid-column: 1 / -1;">
                        <label for="notes" class="fe-label">ملاحظات</label>
                        <input id="notes" type="text" name="notes" value="{{ old('notes') }}" class="fe-input">
                    </div>
                </div>
            </div>

            {{-- Auth & Status --}}
            <div class="fe-form-section">
                <h3 class="fe-form-section-title">بيانات الدخول والحالة</h3>
                <p class="fe-form-section-desc">بيانات تسجيل دخول التاجر إلى لوحته وحالة تفعيل الحساب.</p>

                <div class="fe-form-grid">
                    <div class="fe-field">
                        <label for="email" class="fe-label">البريد الإلكتروني <span class="text-danger">*</span></label>
                        <input id="email" type="email" name="email" value="{{ old('email') }}"
                               class="fe-input @error('email') is-invalid @enderror" required>
                        @error('email') <span class="fe-error-text">{{ $message }}</span> @enderror
                    </div>

                    <div class="fe-field">
                        <label for="username" class="fe-label">اسم المستخدم (اختياري)</label>
                        <input id="username" type="text" name="username" value="{{ old('username') }}"
                               class="fe-input @error('username') is-invalid @enderror" placeholder="يتم توليده تلقائياً إذا تُرك فارغاً">
                        @error('username') <span class="fe-error-text">{{ $message }}</span> @enderror
                    </div>

                    <div class="fe-field">
                        <label for="password" class="fe-label">كلمة المرور <span class="text-danger">*</span></label>
                        <input id="password" type="password" name="password"
                               class="fe-input @error('password') is-invalid @enderror" placeholder="••••••••" required>
                        @error('password') <span class="fe-error-text">{{ $message }}</span> @enderror
                    </div>

                    <div class="fe-field">
                        <label for="password_confirmation" class="fe-label">تأكيد كلمة المرور <span class="text-danger">*</span></label>
                        <input id="password_confirmation" type="password" name="password_confirmation"
                               class="fe-input" placeholder="••••••••" required>
                    </div>

                    <div class="fe-field">
                        <label for="status" class="fe-label">حالة الحساب <span class="text-danger">*</span></label>
                        <select id="status" name="status" class="fe-input" required>
                            @foreach ($statuses as $status)
                                <option value="{{ $status->value }}" @selected((string) old('status', 1) === (string) $status->value)>
                                    {{ $status->label() }}
                                </option>
                            @endforeach
                        </select>
                    </div>
                </div>
            </div>

            <div class="fe-form-section flex items-center justify-end gap-3">
                <a href="{{ route('admin.merchants.index') }}" class="fe-btn-outline">إلغاء</a>
                <button type="submit" class="fe-btn-primary">
                    <i class="ki-filled ki-check"></i>
                    حفظ التاجر
                </button>
            </div>
        </form>
    </section>

</div>
@endsection
