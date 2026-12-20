<?php

namespace App\Services\Financial;

use App\DTOs\Financial\FinancialAccountDTO;
use App\Models\Financial\FinancialAccount;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Validation\ValidationException;

final class FinancialAccountService
{
    public function paginate(array $filters = []): LengthAwarePaginator
    {
        return FinancialAccount::query()
            ->when(! empty($filters['search']), function ($query) use ($filters) {
                $term = '%'.$filters['search'].'%';
                $query->where(function ($sub) use ($term) {
                    $sub->where('name', 'like', $term)
                        ->orWhere('provider_name', 'like', $term)
                        ->orWhere('account_reference', 'like', $term);
                });
            })
            ->when(isset($filters['type']) && $filters['type'] !== '', fn ($q) => $q->where('type', (int) $filters['type']))
            ->when(isset($filters['status']) && $filters['status'] !== '', fn ($q) => $q->where('status', (int) $filters['status']))
            ->latest('id')
            ->paginate((int) ($filters['per_page'] ?? 15))
            ->withQueryString();
    }

    public function create(FinancialAccountDTO $data): FinancialAccount
    {
        return FinancialAccount::create([
            'name' => $data->name,
            'type' => $data->type,
            'description' => $data->description,
            'currency' => $data->currency,
            'opening_balance' => $data->openingBalance,
            'current_balance' => $data->openingBalance,
            'allow_negative_balance' => $data->allowNegativeBalance,
            'provider_name' => $data->providerName,
            'account_reference' => $data->accountReference,
            'status' => $data->status,
            'created_by' => $data->createdBy,
        ]);
    }

    public function update(FinancialAccount $account, FinancialAccountDTO $data): FinancialAccount
    {
        $account->update([
            'name' => $data->name,
            'type' => $data->type,
            'description' => $data->description,
            'currency' => $data->currency,
            'allow_negative_balance' => $data->allowNegativeBalance,
            'provider_name' => $data->providerName,
            'account_reference' => $data->accountReference,
            'status' => $data->status,
        ]);

        return $account->fresh();
    }

    public function delete(FinancialAccount $account): void
    {
        if ($account->transactions()->exists()) {
            throw ValidationException::withMessages([
                'account' => ['لا يمكن حذف حساب مالي مرتبط بحركات مالية، يمكنك تعطيله بدلاً من ذلك.'],
            ]);
        }

        $account->delete();
    }
}
