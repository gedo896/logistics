<!DOCTYPE html>
<html class="h-full" data-kt-theme="true" data-kt-theme-mode="light" dir="rtl" lang="ar">
<head>
    <title>@yield('title', 'تسجيل الدخول') | فتح الله إكسبريس</title>
    <meta charset="utf-8" />
    <meta content="width=device-width, initial-scale=1" name="viewport" />

    <link href="https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@400;700&family=Cairo:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <link href="{{ asset('assets/auth/vendors/keenicons/styles.bundle.css') }}" rel="stylesheet" />
    <link href="{{ asset('assets/auth/css/styles.css') }}" rel="stylesheet" />
    <link href="{{ asset('assets/auth/css/login.css') }}" rel="stylesheet" />

    <style>
        :root {
            --auth-primary: #ff6b35;
            --auth-secondary: #0b132b;
            --auth-accent: #f97316;
        }
        .auth-showcase {
            background-color: #0b132b;
        }
        .auth-brand-logo img {
            max-height: 52px;
            width: auto;
            object-fit: contain;
        }
    </style>
</head>
<body class="auth-page">

<script>
    const defaultThemeMode = 'light';
    let themeMode = localStorage.getItem('kt-theme') || document.documentElement.getAttribute('data-kt-theme-mode') || defaultThemeMode;
    if (themeMode === 'system') {
        themeMode = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    document.documentElement.classList.add(themeMode);
</script>

<div class="auth-layout">

    {{-- System Showcase --}}
    <section class="auth-showcase" dir="rtl"
             style="--auth-hero-image: url('{{ asset('assets/frontend/images/about-delivery.webp') }}');">

        <div class="auth-corner-note">
            <span class="auth-corner-note-line"></span>
            <div>
                <span>معاً نصنع</span>
                <strong>تجربة شحن أسرع وأذكى</strong>
            </div>
        </div>

        <div class="auth-showcase-content">
            <div class="auth-showcase-main">
                <div class="auth-hero-copy">
                    <div class="auth-system-badge">
                        <span>فتح الله إكسبريس • نظام الشحن</span>
                        <span class="auth-system-badge-icon">
                            <i class="ki-filled ki-crown"></i>
                        </span>
                    </div>

                    <h1 class="auth-showcase-title">
                        <span>توصيل أسرع</span>
                        <span class="auth-showcase-title-second">
                            في كل <strong>خطوة</strong>
                        </span>
                    </h1>

                    <p class="auth-showcase-description">
                        منصة متكاملة لإدارة الشحنات، المناديب، التجار، والتحصيلات المالية (COD) بدقة وسرعة عالية.
                    </p>
                </div>

                {{-- 4 Shipping Feature Cards --}}
                <div class="auth-features">
                    <div class="auth-feature-card">
                        <div class="auth-feature-icon auth-feature-icon-members">
                            <i class="ki-filled ki-package"></i>
                        </div>
                        <div class="auth-feature-content">
                            <h3>إدارة الشحنات والتتبع</h3>
                            <p>متابعة كل شحنة من لحظة الاستلام حتى التسليم أو المرتجع بسهولة.</p>
                        </div>
                    </div>

                    <div class="auth-feature-card">
                        <div class="auth-feature-icon auth-feature-icon-attendance">
                            <i class="ki-filled ki-delivery"></i>
                        </div>
                        <div class="auth-feature-content">
                            <h3>توجيه المناديب والبيك اب</h3>
                            <p>توزيع المهام اليومية وطلبات البيك اب ومتابعة خطوط السير.</p>
                        </div>
                    </div>

                    <div class="auth-feature-card">
                        <div class="auth-feature-icon auth-feature-icon-finance">
                            <i class="ki-filled ki-chart-simple"></i>
                        </div>
                        <div class="auth-feature-content">
                            <h3>التقارير والمالية (COD)</h3>
                            <p>ضبط عهدة المناديب وتسويات التجار والفواتير بدقة متناهية.</p>
                        </div>
                    </div>

                    <div class="auth-feature-card">
                        <div class="auth-feature-icon auth-feature-icon-branches">
                            <i class="ki-filled ki-geolocation"></i>
                        </div>
                        <div class="auth-feature-content">
                            <h3>المحافظات والمناطق</h3>
                            <p>تسعير مرن لكل منطقة وتقارير تفصيلية لنسب التسليم الناجحة.</p>
                        </div>
                    </div>
                </div>
            </div>

            {{-- Showcase Footer --}}
            <div class="auth-showcase-footer">
                <div class="auth-showcase-slogan-image">
                    <img src="{{ asset('assets/frontend/images/white-logo.png') }}" alt="Fathallah Express" style="max-height: 46px; width: auto;" />
                </div>

                <div class="auth-showcase-metrics" dir="rtl">
                    <div class="auth-showcase-metric">
                        <strong>+10K</strong>
                        <span>شحنة منجزة</span>
                    </div>
                    <div class="auth-showcase-metric">
                        <strong>+50</strong>
                        <span>منطقة تغطية</span>
                    </div>
                    <div class="auth-showcase-metric">
                        <strong>99%</strong>
                        <span>دقة التسويات</span>
                    </div>
                </div>
            </div>
        </div>
    </section>

    {{-- Login Section --}}
    <section class="auth-login" dir="rtl">
        <div class="auth-login-decoration auth-login-decoration-one"></div>
        <div class="auth-login-decoration auth-login-decoration-two"></div>

        <div class="auth-login-container">
            {{-- Brand --}}
            <div class="auth-brand">
                <div class="auth-brand-content">
                    <div class="auth-brand-title">
                        <span class="auth-brand-primary">فتح الله إكسبريس</span>
                        <span class="auth-brand-secondary">@yield('portal_badge', 'بوابة النظام')</span>
                    </div>
                    <span class="auth-brand-subtitle">FATHALLAH EXPRESS LOGISTICS</span>
                </div>

                <div class="auth-brand-logo">
                    <a href="{{ route('home') }}">
                        <img src="{{ asset('assets/frontend/images/black-logo.png') }}" alt="Fathallah Express" />
                    </a>
                </div>
            </div>

            {{-- Login Card --}}
            <div class="auth-login-card">
                <div class="auth-login-header">
                    <h2>@yield('heading', 'تسجيل الدخول')</h2>
                    <p>@yield('subheading', 'أدخل اسم المستخدم أو البريد الإلكتروني أو رقم الهاتف للبدء')</p>
                </div>

                <form action="@yield('form_action')" class="auth-login-form" method="post">
                    @csrf

                    {{-- Identifier (username / email / phone) --}}
                    <div class="auth-form-group">
                        <label class="auth-form-label" for="identifier">
                            اسم المستخدم أو البريد الإلكتروني أو رقم الهاتف
                        </label>

                        <div class="kt-input auth-input @error('identifier') auth-input-error @enderror">
                            <span class="auth-input-leading">
                                <i class="ki-filled ki-profile-circle"></i>
                            </span>

                            <input
                                id="identifier"
                                autocomplete="username"
                                name="identifier"
                                placeholder="username / email / 01xxxxxxxxx"
                                type="text"
                                value="{{ old('identifier') }}"
                                autofocus />
                        </div>

                        @error('identifier')
                            <small class="auth-error">{{ $message }}</small>
                        @enderror
                    </div>

                    {{-- Password --}}
                    <div class="auth-form-group">
                        <div class="auth-password-header">
                            <label class="auth-form-label" for="password">كلمة المرور</label>
                            <a class="auth-forgot-password" href="#!">نسيت كلمة المرور؟</a>
                        </div>

                        <div class="kt-input auth-input @error('password') auth-input-error @enderror"
                             data-kt-toggle-password="true">
                            <span class="auth-input-leading">
                                <i class="ki-filled ki-lock-2"></i>
                            </span>

                            <input
                                id="password"
                                autocomplete="current-password"
                                name="password"
                                placeholder="••••••••"
                                type="password" />

                            <button class="auth-password-toggle" data-kt-toggle-password-trigger="true" type="button">
                                <span class="kt-toggle-password-active:hidden">
                                    <i class="ki-filled ki-eye"></i>
                                </span>
                                <span class="hidden kt-toggle-password-active:block">
                                    <i class="ki-filled ki-eye-slash"></i>
                                </span>
                            </button>
                        </div>

                        @error('password')
                            <small class="auth-error">{{ $message }}</small>
                        @enderror
                    </div>

                    {{-- Remember --}}
                    <label class="auth-remember">
                        <input class="kt-checkbox" name="remember" type="checkbox" value="1" {{ old('remember') ? 'checked' : '' }} />
                        <span>تذكرني</span>
                    </label>

                    {{-- Submit --}}
                    <button class="kt-btn kt-btn-primary auth-submit" type="submit">
                        <span>تسجيل الدخول</span>
                        <i class="ki-filled ki-entrance-right"></i>
                    </button>
                </form>

                <div class="auth-divider">
                    <span></span>
                    <strong>أو</strong>
                    <span></span>
                </div>

                <div class="auth-security">
                    <span class="auth-security-icon">
                        <i class="ki-filled ki-check-circle"></i>
                    </span>
                    <div class="auth-security-content">
                        <strong>بياناتك محمية وآمنة</strong>
                        <span>نستخدم أعلى معايير الأمان لحماية حسابك وشحناتك</span>
                    </div>
                </div>
            </div>

            {{-- Copyright --}}
            <div class="auth-copyright">
                © {{ now()->year }} فتح الله إكسبريس (Fathallah Express). جميع الحقوق محفوظة.
            </div>
        </div>
    </section>

</div>

<script src="{{ asset('assets/auth/vendors/ktui/ktui.min.js') }}"></script>
<script src="{{ asset('assets/auth/js/core.bundle.js') }}"></script>
</body>
</html>
