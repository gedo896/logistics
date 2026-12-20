<?php

namespace App\Services\Financial;

use App\DTOs\Financial\FinancialCategoryDTO;
use App\Models\Financial\FinancialCategory;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Validation\ValidationException;

final class FinancialCategoryService
{
    public function paginate(array $filters = []): LengthAwarePaginator
    {
        return FinancialCategory::query()
            ->with('parent:id,name')
            ->when(! empty($filters['search']), function ($query) use ($filters) {
                $term = '%'.$filters['search'].'%';
                $query->where('name', 'like', $term);
            })
            ->when(isset($filters['type']) && $filters['type'] !== '', fn ($q) => $q->where('type', (int) $filters['type']))
            ->when(isset($filters['status']) && $filters['status'] !== '', fn ($q) => $q->where('status', (int) $filters['status']))
            ->orderBy('sort_order')
            ->latest('id')
            ->paginate((int) ($filters['per_page'] ?? 15))
            ->withQueryString();
    }

    public function create(FinancialCategoryDTO $data): FinancialCategory
    {
        return FinancialCategory::create([
            'parent_id' => $data->parentId,
            'name' => $data->name,
            'description' => $data->description,
            'type' => $data->type,
            'status' => $data->status,
            'sort_order' => $data->sortOrder,
            'is_system' => false,
            'created_by' => $data->createdBy,
        ]);
    }

    public function update(FinancialCategory $category, FinancialCategoryDTO $data): FinancialCategory
    {
        $category->update([
            'parent_id' => $data->parentId,
            'name' => $data->name,
            'description' => $data->description,
            'type' => $data->type,
            'status' => $data->status,
            'sort_order' => $data->sortOrder,
        ]);

        return $category->fresh();
    }

    public function delete(FinancialCategory $category): void
    {
        if ($category->is_system) {
            throw ValidationException::withMessages([
                'category' => ['لا يمكن حذف تصنيف نظامي أساسي.'],
            ]);
        }

        if ($category->transactions()->exists() || $category->children()->exists()) {
            throw ValidationException::withMessages([
                'category' => ['لا يمكن حذف تصنيف مرتبط بحركات مالية أو تصنيفات فرعية.'],
            ]);
        }

        $category->delete();
    }
}
