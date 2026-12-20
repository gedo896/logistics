<?php

namespace App\Http\Requests\Admin\Financial;

use App\Enums\Financial\FinancialTransactionTypeEnum;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreFinancialTransactionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'financial_account_id' => ['required', 'integer', 'exists:financial_accounts,id'],
            'financial_period_id' => ['required', 'integer', 'exists:financial_periods,id'],
            'type' => ['required', 'integer', Rule::enum(FinancialTransactionTypeEnum::class)],
            'financial_category_id' => ['required', 'integer', 'exists:financial_categories,id'],
            'amount' => ['required', 'numeric', 'gt:0'],
            'transaction_date' => ['required', 'date'],
            'reference_number' => ['nullable', 'string', 'max:100'],
            'description' => ['nullable', 'string', 'max:500'],
            'notes' => ['nullable', 'string'],
            'post_immediately' => ['nullable', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'financial_account_id.required' => 'الحساب المالي مطلوب.',
            'financial_period_id.required' => 'الفترة المالية مطلوبة.',
            'type.required' => 'نوع الحركة (إيراد / مصروف) مطلوب.',
            'financial_category_id.required' => 'التصنيف المالي مطلوب.',
            'amount.required' => 'المبلغ مطلوب.',
            'amount.gt' => 'المبلغ يجب أن يكون أكبر من صفر.',
            'transaction_date.required' => 'تاريخ الحركة مطلوب.',
        ];
    }
}
