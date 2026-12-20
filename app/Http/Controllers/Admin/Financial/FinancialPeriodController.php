<?php

namespace App\Http\Controllers\Admin\Financial;

use App\DTOs\Financial\FinancialPeriodDTO;
use App\Enums\Financial\FinancialPeriodStatusEnum;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Financial\StoreFinancialPeriodRequest;
use App\Http\Requests\Admin\Financial\UpdateFinancialPeriodRequest;
use App\Models\Financial\FinancialPeriod;
use App\Services\Financial\FinancialPeriodService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Illuminate\View\View;
use Throwable;

final class FinancialPeriodController extends Controller
{
    public function __construct(private readonly FinancialPeriodService $financialPeriodService) {}

    public function index(Request $request): View
    {
        $currentFinancialPeriod = $this->financialPeriodService->currentOrNull();

        $periods = $this->financialPeriodService->paginate([
            'search' => $request->string('search')->trim()->toString(),
            'status' => $request->input('status'),
            'per_page' => $request->integer('per_page', 15),
        ]);

        $statuses = FinancialPeriodStatusEnum::cases();

        return view('admin.financial.periods.index', compact('periods', 'currentFinancialPeriod', 'statuses'));
    }

    public function create(): View
    {
        $latestPeriod = FinancialPeriod::query()->orderByDesc('end_date')->first();

        return view('admin.financial.periods.create', compact('latestPeriod'));
    }

    public function store(StoreFinancialPeriodRequest $request): RedirectResponse
    {
        try {
            $data = FinancialPeriodDTO::fromRequest($request);
            $this->financialPeriodService->create($data);

            return redirect()
                ->route('admin.financial.periods.index')
                ->with('success', 'تم إضافة الفترة المالية بنجاح.');
        } catch (ValidationException $e) {
            return redirect()->back()->withErrors($e->errors())->withInput();
        } catch (Throwable $e) {
            report($e);

            return redirect()->back()->with('failed', 'حدث خطأ أثناء حفظ الفترة المالية.')->withInput();
        }
    }

    public function edit(FinancialPeriod $period): View
    {
        return view('admin.financial.periods.edit', compact('period'));
    }

    public function update(UpdateFinancialPeriodRequest $request, FinancialPeriod $period): RedirectResponse
    {
        try {
            $data = FinancialPeriodDTO::fromRequest($request);
            $this->financialPeriodService->update($period, $data);

            return redirect()
                ->route('admin.financial.periods.index')
                ->with('success', 'تم تحديث الفترة المالية بنجاح.');
        } catch (ValidationException $e) {
            return redirect()->back()->withErrors($e->errors())->withInput();
        } catch (Throwable $e) {
            report($e);

            return redirect()->back()->with('failed', 'حدث خطأ أثناء تحديث الفترة المالية.')->withInput();
        }
    }

    public function close(Request $request, FinancialPeriod $period): RedirectResponse
    {
        try {
            $this->financialPeriodService->close($period, $request->user('admin')?->id);

            return redirect()->back()->with('success', 'تم إغلاق الفترة المالية بنجاح.');
        } catch (ValidationException $e) {
            return redirect()->back()->with('failed', collect($e->errors())->flatten()->first());
        } catch (Throwable $e) {
            report($e);

            return redirect()->back()->with('failed', 'حدث خطأ أثناء إغلاق الفترة المالية.');
        }
    }

    public function reopen(FinancialPeriod $period): RedirectResponse
    {
        try {
            $this->financialPeriodService->reopen($period);

            return redirect()->back()->with('success', 'تم إعادة فتح الفترة المالية بنجاح.');
        } catch (ValidationException $e) {
            return redirect()->back()->with('failed', collect($e->errors())->flatten()->first());
        } catch (Throwable $e) {
            report($e);

            return redirect()->back()->with('failed', 'حدث خطأ أثناء إعادة فتح الفترة المالية.');
        }
    }

    public function lock(Request $request, FinancialPeriod $period): RedirectResponse
    {
        try {
            $this->financialPeriodService->lock($period, $request->user('admin')?->id);

            return redirect()->back()->with('success', 'تم قفل الفترة المالية نهائياً بنجاح.');
        } catch (ValidationException $e) {
            return redirect()->back()->with('failed', collect($e->errors())->flatten()->first());
        } catch (Throwable $e) {
            report($e);

            return redirect()->back()->with('failed', 'حدث خطأ أثناء قفل الفترة المالية.');
        }
    }
}
