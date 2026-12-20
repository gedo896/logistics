<?php

namespace App\Http\Requests\Admin\Financial;

use App\Enums\Financial\FinancialAccountStatusEnum;
use App\Enums\Financial\FinancialAccountTypeEnum;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreFinancialAccountRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:150'],
            'type' => ['required', 'integer', Rule::enum(FinancialAccountTypeEnum::class)],
            'description' => ['nullable', 'string'],
            'currency' => ['required', 'string', 'size:3'],
            'opening_balance' => ['required', 'numeric', 'min:0'],
            'allow_negative_balance' => ['nullable', 'boolean'],
            'provider_name' => ['nullable', 'string', 'max:150'],
            'account_reference' => ['nullable', 'string', 'max:150'],
            'status' => ['required', 'integer', Rule::enum(FinancialAccountStatusEnum::class)],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'اسم الحساب مطلوب.',
            'type.required' => 'نوع الحساب مطلوب.',
            'opening_balance.required' => 'الرصيد الافتتاحي مطلوب.',
            'opening_balance.numeric' => 'الرصيد الافتتاحي يجب أن يكون رقماً.',
        ];
    }
}
