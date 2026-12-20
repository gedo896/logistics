@php
    $adminUser = auth('admin')->user();
    $brandName = 'فتح الله إكسبريس';
    $brandLogoUrl = asset('assets/frontend/images/black-logo.png');
@endphp

<header class="kt-header fixed top-0 z-10 start-0 end-0 flex items-stretch shrink-0 bg-background" data-kt-sticky="true"
        data-kt-sticky-class="border-b border-border" data-kt-sticky-name="header" id="header">
    <div class="kt-container-fixed flex justify-between items-stretch lg:gap-4" id="headerContainer">

        {{-- Mobile Brand --}}
        <div class="mobile-header-brand-wrap lg:hidden">
            <a class="mobile-header-brand" href="{{ route('admin.dashboard') }}">
                <span class="mobile-header-brand-mark">
                    <img src="{{ $brandLogoUrl }}" alt="{{ $brandName }}">
                </span>
            </a>
            <button type="button" class="kt-btn kt-btn-icon kt-btn-ghost mobile-header-menu-toggle"
                    data-kt-drawer-toggle="#sidebar" aria-label="فتح القائمة">
                <i class="ki-filled ki-menu"></i>
            </button>
        </div>

        {{-- Breadcrumbs --}}
        <div class="hidden lg:flex items-center gap-1.5 text-xs lg:text-sm font-medium mb-0">
            <a href="{{ route('admin.dashboard') }}" class="group">
                <span class="text-secondary-foreground group-hover:text-primary font-semibold">
                    @yield('page_title', 'لوحة التحكم')
                </span>
            </a>

            @hasSection('breadcrumbs')
                <i class="ki-filled ki-left text-muted-foreground text-[10px]"></i>
                @yield('breadcrumbs')
            @endif
        </div>

        {{-- Topbar Actions --}}
        <div class="flex items-center gap-2.5">
            <a href="{{ route('admin.users.index') }}" class="kt-btn kt-btn-ghost kt-btn-icon" title="المستخدمين">
                <i class="ki-filled ki-people text-lg"></i>
            </a>

            {{-- Admin User Dropdown --}}
            <div class="shrink-0" data-kt-dropdown="true" data-kt-dropdown-offset="10px, 10px"
                 data-kt-dropdown-placement="bottom-start" data-kt-dropdown-trigger="click">
                <button type="button" class="fe-avatar-btn" data-kt-dropdown-toggle="true">
                    <span class="fe-avatar-circle">
                        {{ mb_substr($adminUser?->name ?? 'أ', 0, 1) }}
                    </span>
                </button>

                <div class="kt-dropdown-menu w-[240px]" data-kt-dropdown-menu="true">
                    <div class="flex items-center justify-between px-3 py-2.5 gap-2 border-b border-border">
                        <div class="flex items-center gap-2.5">
                            <span class="fe-avatar-circle" style="width: 36px; height: 36px;">
                                {{ mb_substr($adminUser?->name ?? 'أ', 0, 1) }}
                            </span>
                            <div class="flex flex-col">
                                <span class="text-sm font-semibold text-mono">{{ $adminUser?->name ?? 'أدمن النظام' }}</span>
                                <span class="text-xs text-muted-foreground">{{ $adminUser?->email ?? '' }}</span>
                            </div>
                        </div>
                    </div>

                    <div class="px-2.5 py-2.5">
                        <form method="POST" action="{{ route('admin.logout') }}">
                            @csrf
                            <button type="submit" class="kt-btn kt-btn-outline justify-center w-full text-danger">
                                <i class="ki-filled ki-exit-left"></i>
                                تسجيل الخروج
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    </div>
</header>
