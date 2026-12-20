<?php

namespace App\Http\Controllers\Courier\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Services\GuardAuthService;
use Illuminate\Contracts\View\View;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class LoginController extends Controller
{
    public function __construct(protected GuardAuthService $authService)
    {
    }

    public function showLoginForm(): View
    {
        return view('courier.auth.login');
    }

    public function login(LoginRequest $request): RedirectResponse
    {
        $this->authService->attemptLogin(
            'courier',
            $request->string('identifier')->toString(),
            $request->string('password')->toString(),
            $request->boolean('remember'),
            $request
        );

        return redirect()->intended(route('courier.dashboard'));
    }

    public function logout(Request $request): RedirectResponse
    {
        $this->authService->logout('courier', $request);

        return redirect()->route('courier.login');
    }
}
