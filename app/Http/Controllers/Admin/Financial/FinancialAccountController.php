<?php

namespace App\Http\Controllers\Admin\Financial;

use App\DTOs\Financial\FinancialAccountDTO;
use App\Enums\Financial\FinancialAccountStatusEnum;
use App\Enums\Financial\FinancialAccountTypeEnum;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Financial\StoreFinancialAccountRequest;
use App\Http\Requests\Admin\Financial\UpdateFinancialAccountRequest;
use App\Models\Financial\FinancialAccount;
use App\Services\Financial\FinancialAccountService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Illuminate\View\View;
use Throwable;

final class FinancialAccountController extends Controller
{
    public function __construct(private readonly FinancialAccountService $accountService) {}

    public function index(Request $request): View
    {
        $accounts = $this->accountService->paginate([
            'search' => $request->string('search')->trim()->toString(),
            'type' => $request->input('type'),
            'status' => $request->input('status'),
            'per_page' => $request->integer('per_page', 15),
        ]);

        $types = FinancialAccountTypeEnum::cases();
        $statuses = FinancialAccountStatusEnum::cases();

        return view('admin.financial.accounts.index', compact('accounts', 'types', 'statuses'));
    }

    public function create(): View
    {
        $types = FinancialAccountTypeEnum::cases();
        $statuses = FinancialAccountStatusEnum::cases();

        return view('admin.financial.accounts.create', compact('types', 'statuses'));
    }

    public function store(StoreFinancialAccountRequest $request): RedirectResponse
    {
        try {
            $data = FinancialAccountDTO::fromRequest($request);
            $this->accountService->create($data);

            return redirect()
                ->route('admin.financial.accounts.index')
                ->with('success', 'تم إضافة الحساب المالي بنجاح.');
        } catch (ValidationException $e) {
            return redirect()->back()->withErrors($e->errors())->withInput();
        } catch (Throwable $e) {
            report($e);

            return redirect()->back()->with('failed', 'حدث خطأ أثناء حفظ الحساب المالي.')->withInput();
        }
    }

    public function edit(FinancialAccount $account): View
    {
        $types = FinancialAccountTypeEnum::cases();
        $statuses = FinancialAccountStatusEnum::cases();

        return view('admin.financial.accounts.edit', compact('account', 'types', 'statuses'));
    }

    public function update(UpdateFinancialAccountRequest $request, FinancialAccount $account): RedirectResponse
    {
        try {
            $data = FinancialAccountDTO::fromRequest($request);
            $this->accountService->update($account, $data);

            return redirect()
                ->route('admin.financial.accounts.index')
                ->with('success', 'تم تحديث الحساب المالي بنجاح.');
        } catch (ValidationException $e) {
            return redirect()->back()->withErrors($e->errors())->withInput();
        } catch (Throwable $e) {
            report($e);

            return redirect()->back()->with('failed', 'حدث خطأ أثناء تحديث الحساب المالي.')->withInput();
        }
    }

    public function destroy(FinancialAccount $account): RedirectResponse
    {
        try {
            $this->accountService->delete($account);

            return redirect()
                ->route('admin.financial.accounts.index')
                ->with('success', 'تم حذف الحساب المالي بنجاح.');
        } catch (ValidationException $e) {
            return redirect()->back()->with('failed', collect($e->errors())->flatten()->first());
        } catch (Throwable $e) {
            report($e);

            return redirect()->back()->with('failed', 'حدث خطأ أثناء حذف الحساب المالي.');
        }
    }
}
