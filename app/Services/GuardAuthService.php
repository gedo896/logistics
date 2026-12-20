<?php

namespace App\Services;

use Illuminate\Auth\EloquentUserProvider;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class GuardAuthService
{
    /**
     * Attempt to authenticate a user against the given guard using username, email, or phone.
     *
     * @throws ValidationException
     */
    public function attemptLogin(string $guard, string $identifier, string $password, bool $remember, Request $request): void
    {
        $identifier = trim($identifier);
        $provider = Auth::guard($guard)->getProvider();

        if (! $provider instanceof EloquentUserProvider) {
            throw ValidationException::withMessages([
                'identifier' => ['إعدادات مزود التوثيق غير صالحة.'],
            ]);
        }

        $modelClass = $provider->getModel();

        $user = $modelClass::query()
            ->where('email', $identifier)
            ->orWhere('username', $identifier)
            ->orWhere('phone', $identifier)
            ->first();

        if (! $user || ! Hash::check($password, $user->password)) {
            throw ValidationException::withMessages([
                'identifier' => ['بيانات الدخول غير صحيحة.'],
            ]);
        }

        if (isset($user->is_active) && ! $user->is_active) {
            throw ValidationException::withMessages([
                'identifier' => ['هذا الحساب غير مفعل حالياً، يرجى التواصل مع الإدارة.'],
            ]);
        }

        if ($user instanceof \App\Models\Merchant && $user->status !== \App\Enums\Merchant\MerchantStatusEnum::ACTIVE) {
            throw ValidationException::withMessages([
                'identifier' => ['حساب التاجر (' . $user->status->label() . ') ولا يمكنه تسجيل الدخول حالياً.'],
            ]);
        }

        Auth::guard($guard)->login($user, $remember);
        $request->session()->regenerate();
    }

    /**
     * Log the user out of the specified guard without invalidating other guards' sessions.
     */
    public function logout(string $guard, Request $request): void
    {
        Auth::guard($guard)->logout();
        $request->session()->regenerateToken();
    }
}
