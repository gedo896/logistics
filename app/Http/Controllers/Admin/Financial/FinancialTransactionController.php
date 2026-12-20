<?php

namespace App\Http\Controllers\Admin\Financial;

use App\DTOs\Financial\FinancialTransactionDTO;
use App\Enums\Financial\FinancialAccountStatusEnum;
use App\Enums\Financial\FinancialCategoryStatusEnum;
use App\Enums\Financial\FinancialPeriodStatusEnum;
use App\Enums\Financial\FinancialTransactionStatusEnum;
use App\Enums\Financial\FinancialTransactionTypeEnum;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Financial\StoreFinancialTransactionRequest;
use App\Models\Financial\FinancialAccount;
use App\Models\Financial\FinancialCategory;
use App\Models\Financial\FinancialPeriod;
use App\Models\Financial\FinancialTransaction;
use App\Services\Financial\FinancialTransactionService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Illuminate\View\View;
use Throwable;

final class FinancialTransactionController extends Controller
{
    public function __construct(private readonly FinancialTransactionService $transactionService) {}

    public function index(Request $request): View
    {
        $transactions = $this->transactionService->paginate([
            'search' => $request->string('search')->trim()->toString(),
            'type' => $request->input('type'),
            'status' => $request->input('status'),
            'financial_account_id' => $request->input('financial_account_id'),
            'financial_period_id' => $request->input('financial_period_id'),
            'from_date' => $request->input('from_date'),
            'to_date' => $request->input('to_date'),
            'per_page' => $request->integer('per_page', 15),
        ]);

        $accounts = FinancialAccount::query()->orderBy('name')->get(['id', 'name']);
        $periods = FinancialPeriod::query()->orderByDesc('start_date')->get(['id', 'name']);
        $types = FinancialTransactionTypeEnum::cases();
        $statuses = FinancialTransactionStatusEnum::cases();

        $totalIncome = (float) FinancialTransaction::query()
            ->where('type', FinancialTransactionTypeEnum::INCOME->value)
            ->where('status', FinancialTransactionStatusEnum::POSTED->value)
            ->sum('amount');

        $totalExpense = (float) FinancialTransaction::query()
            ->where('type', FinancialTransactionTypeEnum::EXPENSE->value)
            ->where('status', FinancialTransactionStatusEnum::POSTED->value)
            ->sum('amount');

        return view('admin.financial.transactions.index', compact(
            'transactions',
            'accounts',
            'periods',
            'types',
            'statuses',
            'totalIncome',
            'totalExpense'
        ));
    }

    public function create(Request $request): View
    {
        $accounts = FinancialAccount::query()
            ->where('status', FinancialAccountStatusEnum::ACTIVE->value)
            ->orderBy('name')
            ->get();

        $periods = FinancialPeriod::query()
            ->where('status', FinancialPeriodStatusEnum::OPEN->value)
            ->orderByDesc('start_date')
            ->get();

        $categories = FinancialCategory::query()
            ->where('status', FinancialCategoryStatusEnum::ACTIVE->value)
            ->orderBy('sort_order')
            ->get();

        $types = FinancialTransactionTypeEnum::cases();
        $defaultType = $request->integer('type', FinancialTransactionTypeEnum::INCOME->value);

        return view('admin.financial.transactions.create', compact('accounts', 'periods', 'categories', 'types', 'defaultType'));
    }

    public function store(StoreFinancialTransactionRequest $request): RedirectResponse
    {
        try {
            $data = FinancialTransactionDTO::fromRequest($request);
            $this->transactionService->create($data);

            return redirect()
                ->route('admin.financial.transactions.index')
                ->with('success', 'تم تسجيل الحركة المالية بنجاح.');
        } catch (ValidationException $e) {
            return redirect()->back()->withErrors($e->errors())->withInput();
        } catch (Throwable $e) {
            report($e);

            return redirect()->back()->with('failed', 'حدث خطأ أثناء تسجيل الحركة المالية.')->withInput();
        }
    }

    public function post(Request $request, FinancialTransaction $transaction): RedirectResponse
    {
        try {
            $this->transactionService->post($transaction, $request->user('admin')?->id);

            return redirect()->back()->with('success', 'تم ترحيل الحركة المالية وتحديث رصيد الحساب.');
        } catch (ValidationException $e) {
            return redirect()->back()->with('failed', collect($e->errors())->flatten()->first());
        } catch (Throwable $e) {
            report($e);

            return redirect()->back()->with('failed', 'حدث خطأ أثناء ترحيل الحركة المالية.');
        }
    }

    public function void(Request $request, FinancialTransaction $transaction): RedirectResponse
    {
        try {
            $this->transactionService->void($transaction, $request->user('admin')?->id);

            return redirect()->back()->with('success', 'تم إلغاء الحركة المالية وعكس الأثر على الحساب.');
        } catch (ValidationException $e) {
            return redirect()->back()->with('failed', collect($e->errors())->flatten()->first());
        } catch (Throwable $e) {
            report($e);

            return redirect()->back()->with('failed', 'حدث خطأ أثناء إلغاء الحركة المالية.');
        }
    }
}
