<?php

namespace App\Http\Controllers\Admin\Financial;

use App\DTOs\Financial\FinancialCategoryDTO;
use App\Enums\Financial\FinancialCategoryStatusEnum;
use App\Enums\Financial\FinancialCategoryTypeEnum;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\Financial\StoreFinancialCategoryRequest;
use App\Http\Requests\Admin\Financial\UpdateFinancialCategoryRequest;
use App\Models\Financial\FinancialCategory;
use App\Services\Financial\FinancialCategoryService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Illuminate\View\View;
use Throwable;

final class FinancialCategoryController extends Controller
{
    public function __construct(private readonly FinancialCategoryService $categoryService) {}

    public function index(Request $request): View
    {
        $categories = $this->categoryService->paginate([
            'search' => $request->string('search')->trim()->toString(),
            'type' => $request->input('type'),
            'status' => $request->input('status'),
            'per_page' => $request->integer('per_page', 15),
        ]);

        $types = FinancialCategoryTypeEnum::cases();
        $statuses = FinancialCategoryStatusEnum::cases();

        return view('admin.financial.categories.index', compact('categories', 'types', 'statuses'));
    }

    public function create(): View
    {
        $types = FinancialCategoryTypeEnum::cases();
        $statuses = FinancialCategoryStatusEnum::cases();
        $parentCategories = FinancialCategory::query()->whereNull('parent_id')->orderBy('sort_order')->get();

        return view('admin.financial.categories.create', compact('types', 'statuses', 'parentCategories'));
    }

    public function store(StoreFinancialCategoryRequest $request): RedirectResponse
    {
        try {
            $data = FinancialCategoryDTO::fromRequest($request);
            $this->categoryService->create($data);

            return redirect()
                ->route('admin.financial.categories.index')
                ->with('success', 'تم إضافة التصنيف المالي بنجاح.');
        } catch (ValidationException $e) {
            return redirect()->back()->withErrors($e->errors())->withInput();
        } catch (Throwable $e) {
            report($e);

            return redirect()->back()->with('failed', 'حدث خطأ أثناء حفظ التصنيف المالي.')->withInput();
        }
    }

    public function edit(FinancialCategory $category): View
    {
        $types = FinancialCategoryTypeEnum::cases();
        $statuses = FinancialCategoryStatusEnum::cases();
        $parentCategories = FinancialCategory::query()
            ->whereNull('parent_id')
            ->where('id', '!=', $category->id)
            ->orderBy('sort_order')
            ->get();

        return view('admin.financial.categories.edit', compact('category', 'types', 'statuses', 'parentCategories'));
    }

    public function update(UpdateFinancialCategoryRequest $request, FinancialCategory $category): RedirectResponse
    {
        try {
            $data = FinancialCategoryDTO::fromRequest($request);
            $this->categoryService->update($category, $data);

            return redirect()
                ->route('admin.financial.categories.index')
                ->with('success', 'تم تحديث التصنيف المالي بنجاح.');
        } catch (ValidationException $e) {
            return redirect()->back()->withErrors($e->errors())->withInput();
        } catch (Throwable $e) {
            report($e);

            return redirect()->back()->with('failed', 'حدث خطأ أثناء تحديث التصنيف المالي.')->withInput();
        }
    }

    public function destroy(FinancialCategory $category): RedirectResponse
    {
        try {
            $this->categoryService->delete($category);

            return redirect()
                ->route('admin.financial.categories.index')
                ->with('success', 'تم حذف التصنيف المالي بنجاح.');
        } catch (ValidationException $e) {
            return redirect()->back()->with('failed', collect($e->errors())->flatten()->first());
        } catch (Throwable $e) {
            report($e);

            return redirect()->back()->with('failed', 'حدث خطأ أثناء حذف التصنيف المالي.');
        }
    }
}
