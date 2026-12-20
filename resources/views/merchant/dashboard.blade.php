<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>لوحة تحكم التاجر | فتح الله إكسبريس</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.rtl.min.css">
    <style>
        body { font-family: 'Cairo', sans-serif; background-color: #f7f8fa; }
    </style>
</head>
<body>
    <nav class="navbar navbar-expand-lg bg-white border-bottom px-4 py-3">
        <div class="container-fluid">
            <a class="navbar-brand d-flex align-items-center gap-2 fw-bold" href="{{ route('merchant.dashboard') }}">
                <img src="{{ asset('assets/frontend/images/black-logo.png') }}" alt="Fathallah Express" style="height: 36px;">
                <span class="badge bg-primary-subtle text-primary">التاجر (Merchant)</span>
            </a>
            <div class="d-flex align-items-center gap-3">
                <span class="small text-muted">مرحباً، <strong>{{ $merchant->store_name }}</strong></span>
                <form method="POST" action="{{ route('merchant.logout') }}">
                    @csrf
                    <button type="submit" class="btn btn-outline-danger btn-sm">تسجيل الخروج</button>
                </form>
            </div>
        </div>
    </nav>

    <main class="container py-5">
        <div class="card border-0 shadow-sm rounded-4 p-4">
            <h1 class="h4 fw-bold mb-2">لوحة تحكم التاجر — {{ $merchant->store_name }}</h1>
            <p class="text-muted mb-0">تم تسجيل الدخول بنجاح على Guard: <code>merchant</code>. الرصيد الحالي: <strong>{{ number_format((float) $merchant->balance, 2) }} ج.م</strong>.</p>
        </div>
    </main>
</body>
</html>
