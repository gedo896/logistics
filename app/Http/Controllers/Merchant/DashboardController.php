<?php

namespace App\Http\Controllers\Merchant;

use App\Http\Controllers\Controller;
use Illuminate\Contracts\View\View;
use Illuminate\Support\Facades\Auth;

class DashboardController extends Controller
{
    public function index(): View
    {
        $merchant = Auth::guard('merchant')->user();

        return view('merchant.dashboard', compact('merchant'));
    }
}
