@php
    $brandName = 'فتح الله إكسبريس';
    $brandSubtitle = 'إدارة الشحن والتوصيل';
    $brandLogoUrl = asset('assets/frontend/images/black-logo.png');

    $sidebarSections = [
        [
            'title' => 'إدارة النظام',
            'menus' => [
                [
                    'title' => 'المستخدمين',
                    'icon' => 'ki-people',
                    'color' => 'sidebar-icon-orange',
                    'active' => ['admin.users.*'],
                    'route' => 'admin.users.index',
                ],
                [
                    'title' => 'التجار',
                    'icon' => 'ki-shop',
                    'color' => 'sidebar-icon-violet',
                    'active' => ['admin.merchants.*'],
                    'route' => 'admin.merchants.index',
                ],
            ],
        ],
        [
            'title' => 'المالية',
            'menus' => [
                [
                    'title' => 'الحسابات المالية',
                    'icon' => 'ki-wallet',
                    'color' => 'sidebar-icon-emerald',
                    'active' => ['admin.financial.accounts.*'],
                    'route' => 'admin.financial.accounts.index',
                ],
                [
                    'title' => 'الإيرادات والمصروفات',
                    'icon' => 'ki-dollar',
                    'color' => 'sidebar-icon-blue',
                    'active' => ['admin.financial.transactions.*'],
                    'route' => 'admin.financial.transactions.index',
                ],
                [
                    'title' => 'التصنيفات المالية',
                    'icon' => 'ki-category',
                    'color' => 'sidebar-icon-amber',
                    'active' => ['admin.financial.categories.*'],
                    'route' => 'admin.financial.categories.index',
                ],
                [
                    'title' => 'الفترات المالية',
                    'icon' => 'ki-calendar-2',
                    'color' => 'sidebar-icon-indigo',
                    'active' => ['admin.financial.periods.*'],
                    'route' => 'admin.financial.periods.index',
                ],
            ],
        ],
    ];
@endphp

<div class="kt-sidebar sidebar-shell" data-kt-drawer="true" data-kt-drawer-class="kt-drawer kt-drawer-start sidebar-drawer"
     data-icon-style="soft" data-sidebar-theme="light" id="sidebar">

    {{-- Header --}}
    <div class="kt-sidebar-header sidebar-header" id="sidebar_header">
        <div class="kt-sidebar-logo sidebar-logo">
            <a class="sidebar-brand" href="{{ route('admin.dashboard') }}">
                <span class="sidebar-brand-mark">
                    <img src="{{ $brandLogoUrl }}" alt="{{ $brandName }}">
                </span>

                <span class="sidebar-brand-content">
                    <span class="sidebar-brand-name">{{ $brandName }}</span>
                    <span class="sidebar-brand-subtitle">{{ $brandSubtitle }}</span>
                </span>
            </a>
        </div>

        <button class="kt-btn kt-btn-outline kt-btn-icon sidebar-toggle" data-kt-toggle="body"
                data-kt-toggle-class="kt-sidebar-collapse" id="sidebar_toggle" type="button">
            <i class="ki-filled ki-black-left-line sidebar-toggle-icon"></i>
        </button>
    </div>

    {{-- Content --}}
    <div class="kt-sidebar-content sidebar-content" id="sidebar_content">
        <div class="kt-scrollable-y-hover sidebar-scrollable" data-kt-scrollable="true"
             data-kt-scrollable-dependencies="#sidebar_header" data-kt-scrollable-height="auto"
             data-kt-scrollable-offset="0px" data-kt-scrollable-wrappers="#sidebar_content" id="sidebar_scrollable">

            <div class="kt-menu sidebar-menu" data-kt-menu="true" data-kt-menu-accordion-expand-all="false"
                 id="sidebar_menu">

                {{-- Dashboard --}}
                <div class="kt-menu-item {{ request()->routeIs('admin.dashboard', 'admin.home') ? 'active' : '' }}">
                    <a class="kt-menu-link sidebar-link" href="{{ route('admin.dashboard') }}" tabindex="0">
                        <span class="kt-menu-icon sidebar-icon sidebar-icon-box sidebar-icon-orange">
                            <i class="ki-filled ki-element-11"></i>
                        </span>
                        <span class="kt-menu-title sidebar-title">لوحة التحكم</span>
                    </a>
                </div>

                {{-- Completed Modules --}}
                @foreach ($sidebarSections as $section)
                    <div class="kt-menu-item sidebar-section">
                        <span class="kt-menu-heading sidebar-heading">{{ $section['title'] }}</span>
                    </div>

                    @foreach ($section['menus'] as $menu)
                        <div class="kt-menu-item {{ request()->routeIs(...$menu['active']) ? 'active' : '' }}">
                            <a class="kt-menu-link sidebar-link" href="{{ route($menu['route']) }}" tabindex="0">
                                <span class="kt-menu-icon sidebar-icon sidebar-icon-box {{ $menu['color'] }}">
                                    <i class="ki-filled {{ $menu['icon'] }}"></i>
                                </span>
                                <span class="kt-menu-title sidebar-title">{{ $menu['title'] }}</span>
                            </a>
                        </div>
                    @endforeach
                @endforeach
            </div>
        </div>
    </div>
</div>
