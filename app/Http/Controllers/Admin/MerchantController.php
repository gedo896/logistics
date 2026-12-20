<?php

namespace App\Http\Controllers\Admin;

use App\DTOs\Merchant\MerchantDTO;
use App\Enums\Merchant\MerchantStatusEnum;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Merchant\StoreMerchantRequest;
use App\Http\Requests\Admin\Merchant\UpdateMerchantRequest;
use App\Models\Merchant;
use App\Services\Merchant\MerchantService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Illuminate\View\View;
use Throwable;

final class MerchantController extends Controller
{
    public function __construct(private readonly MerchantService $merchantService) {}

    public function index(Request $request): View
    {
        $merchants = $this->merchantService->paginate([
            'search' => $request->string('search')->trim()->toString(),
            'status' => $request->input('status'),
            'per_page' => $request->integer('per_page', 15),
        ]);

        $statuses = MerchantStatusEnum::cases();

        return view('admin.merchants.index', compact('merchants', 'statuses'));
    }

    public function create(): View
    {
        $statuses = MerchantStatusEnum::cases();

        return view('admin.merchants.create', compact('statuses'));
    }

    public function store(StoreMerchantRequest $request): RedirectResponse
    {
        try {
            $data = MerchantDTO::fromRequest($request);
            $this->merchantService->create($data);

            return redirect()
                ->route('admin.merchants.index')
                ->with('success', 'تم إضافة التاجر بنجاح.');
        } catch (ValidationException $e) {
            return redirect()->back()->withErrors($e->errors())->withInput();
        } catch (Throwable $e) {
            report($e);

            return redirect()->back()->with('failed', 'حدث خطأ أثناء حفظ بيانات التاجر.')->withInput();
        }
    }

    public function edit(Merchant $merchant): View
    {
        $statuses = MerchantStatusEnum::cases();

        return view('admin.merchants.edit', compact('merchant', 'statuses'));
    }

    public function update(UpdateMerchantRequest $request, Merchant $merchant): RedirectResponse
    {
        try {
            $data = MerchantDTO::fromRequest($request);
            $this->merchantService->update($merchant, $data);

            return redirect()
                ->route('admin.merchants.index')
                ->with('success', 'تم تحديث بيانات التاجر بنجاح.');
        } catch (ValidationException $e) {
            return redirect()->back()->withErrors($e->errors())->withInput();
        } catch (Throwable $e) {
            report($e);

            return redirect()->back()->with('failed', 'حدث خطأ أثناء تحديث بيانات التاجر.')->withInput();
        }
    }

    public function approve(Request $request, Merchant $merchant): RedirectResponse
    {
        $this->merchantService->approve($merchant, $request->user('admin')?->id);

        return redirect()->back()->with('success', 'تم تفعيل واعتماد حساب التاجر بنجاح.');
    }

    public function suspend(Merchant $merchant): RedirectResponse
    {
        $this->merchantService->suspend($merchant);

        return redirect()->back()->with('success', 'تم إيقاف حساب التاجر مؤقتاً.');
    }

    public function reject(Request $request, Merchant $merchant): RedirectResponse
    {
        $this->merchantService->reject($merchant, $request->string('rejection_reason')->trim()->toString() ?: null);

        return redirect()->back()->with('success', 'تم رفض حساب التاجر.');
    }

    public function destroy(Merchant $merchant): RedirectResponse
    {
        $this->merchantService->delete($merchant);

        return redirect()
            ->route('admin.merchants.index')
            ->with('success', 'تم حذف التاجر بنجاح.');
    }
}
