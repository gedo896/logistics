<!DOCTYPE html>
<html class="h-full" data-kt-theme="true" data-kt-theme-mode="light" dir="rtl" lang="ar">

<head>
    <title>@yield('title', 'لوحة التحكم') | فتح الله إكسبريس</title>
    <meta charset="utf-8" />
    <meta content="width=device-width, initial-scale=1, shrink-to-fit=no" name="viewport">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Alexandria:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">

    @include('admin.layouts.partials.theme')

    {{-- Vendors --}}
    <link href="{{ asset('assets/dashboard/vendors/apexcharts/apexcharts.css') }}" rel="stylesheet" />
    <link href="{{ asset('assets/dashboard/vendors/keenicons/styles.bundle.css') }}" rel="stylesheet" />

    {{-- Core & Design System --}}
    <link href="{{ asset('assets/dashboard/css/styles.css') }}" rel="stylesheet" />
    <link href="{{ asset('assets/dashboard/css/custom.css') }}" rel="stylesheet" />
    <link href="{{ asset('assets/dashboard/css/app/tokens.css') }}" rel="stylesheet" />
    <link href="{{ asset('assets/dashboard/css/app/typography.css') }}" rel="stylesheet" />
    <link href="{{ asset('assets/dashboard/css/app/utilities.css') }}" rel="stylesheet" />
    <link href="{{ asset('assets/dashboard/css/app/icons.css') }}" rel="stylesheet" />

    {{-- Layout --}}
    <link href="{{ asset('assets/dashboard/css/layout/content.css') }}" rel="stylesheet" />
    <link href="{{ asset('assets/dashboard/css/layout/header.css') }}" rel="stylesheet" />
    <link href="{{ asset('assets/dashboard/css/layout/header-actions.css') }}" rel="stylesheet" />
    <link href="{{ asset('assets/dashboard/css/sidebar.css') }}" rel="stylesheet" />
    <link href="{{ asset('assets/dashboard/css/layout/footer.css') }}" rel="stylesheet" />

    {{-- External Vendors --}}
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/sweetalert2@11/dist/sweetalert2.min.css">

    @stack('styles')
</head>

<body class="antialiased flex h-full text-base text-foreground bg-background demo1 kt-sidebar-fixed kt-header-fixed">
<script>
    const defaultThemeMode = 'light';
    let themeMode = localStorage.getItem('kt-theme') || document.documentElement.getAttribute('data-kt-theme-mode') || defaultThemeMode;
    if (themeMode === 'system') {
        themeMode = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    document.documentElement.classList.add(themeMode);
</script>

<div class="flex grow">
    @include('admin.layouts.partials.sidebar')

    <div class="kt-wrapper flex grow flex-col">
        @include('admin.layouts.partials.header')

        <div class="app-page-content {{ request()->routeIs('admin.dashboard', 'admin.home') ? 'app-page-content-home' : 'app-page-content-inner' }}">
            @yield('content')
        </div>

        @include('admin.layouts.partials.footer')
    </div>
</div>

{{-- Scripts --}}
<script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>
<script src="{{ asset('assets/dashboard/js/core.bundle.js') }}"></script>
<script src="{{ asset('assets/dashboard/vendors/ktui/ktui.min.js') }}"></script>
<script src="{{ asset('assets/dashboard/vendors/apexcharts/apexcharts.min.js') }}"></script>
<script src="{{ asset('assets/dashboard/js/layouts/demo1.js') }}"></script>
<script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>

<script>
    const AppToast = Swal.mixin({
        toast: true,
        position: 'top-start',
        showConfirmButton: false,
        showCloseButton: true,
        timer: 4000,
        timerProgressBar: true,
        customClass: {
            popup: 'app-toast',
            closeButton: 'app-toast-close'
        }
    });

    function showAppToast(type, title, message) {
        const icons = { success: 'ki-check', error: 'ki-cross', warning: 'ki-information-2' };
        const icon = icons[type] ?? icons.success;

        const wrapper = document.createElement('div');
        wrapper.className = 'app-toast-inner';

        const iconElement = document.createElement('div');
        iconElement.className = `app-toast-icon app-toast-icon-${type}`;
        const iconTag = document.createElement('i');
        iconTag.className = `ki-filled ${icon}`;
        iconElement.appendChild(iconTag);

        const content = document.createElement('div');
        content.className = 'app-toast-content';

        const titleElement = document.createElement('div');
        titleElement.className = 'app-toast-title';
        titleElement.textContent = title;

        const messageElement = document.createElement('div');
        messageElement.className = 'app-toast-message';
        messageElement.textContent = message;

        content.appendChild(titleElement);
        content.appendChild(messageElement);
        wrapper.appendChild(iconElement);
        wrapper.appendChild(content);

        AppToast.fire({
            html: wrapper,
            didOpen: function(toast) {
                toast.classList.add(`app-toast-${type}`);
                toast.addEventListener('mouseenter', Swal.stopTimer);
                toast.addEventListener('mouseleave', Swal.resumeTimer);
            }
        });
    }

    @if (session()->has('success'))
    showAppToast('success', 'تم بنجاح', @json(session('success')));
    @endif

    @if (session()->has('failed'))
    showAppToast('error', 'خطأ', @json(session('failed')));
    @endif

    @if ($errors->any())
    showAppToast('warning', 'تنبيه', 'يرجى مراجعة الحقول المطلوبة');
    @endif
</script>

@stack('js')
<script src="{{ asset('assets/dashboard/js/form-submit-guard.js') }}"></script>
</body>
</html>
