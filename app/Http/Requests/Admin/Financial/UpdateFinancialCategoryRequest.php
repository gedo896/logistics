<?php

namespace App\Http\Requests\Admin\Financial;

use App\Enums\Financial\FinancialCategoryStatusEnum;
use App\Enums\Financial\FinancialCategoryTypeEnum;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateFinancialCategoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $categoryId = $this->route('category')?->id ?? $this->route('category');

        return [
            'parent_id' => ['nullable', 'integer', 'exists:financial_categories,id', Rule::notIn([$categoryId])],
            'name' => ['required', 'string', 'max:150'],
            'description' => ['nullable', 'string'],
            'type' => ['required', 'integer', Rule::enum(FinancialCategoryTypeEnum::class)],
            'status' => ['required', 'integer', Rule::enum(FinancialCategoryStatusEnum::class)],
            'sort_order' => ['nullable', 'integer', 'min:0'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'اسم التصنيف مطلوب.',
            'type.required' => 'نوع التصنيف مطلوب.',
            'parent_id.not_in' => 'لا يمكن اختيار التصنيف نفسه كتصنيف أب.',
        ];
    }
}
