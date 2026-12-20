<?php

namespace App\Services\Financial;

use App\DTOs\Financial\FinancialTransactionDTO;
use App\Enums\Financial\FinancialAccountStatusEnum;
use App\Enums\Financial\FinancialPeriodStatusEnum;
use App\Enums\Financial\FinancialTransactionStatusEnum;
use App\Enums\Financial\FinancialTransactionTypeEnum;
use App\Models\Financial\FinancialAccount;
use App\Models\Financial\FinancialPeriod;
use App\Models\Financial\FinancialTransaction;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

final class FinancialTransactionService
{
    public function paginate(array $filters = []): LengthAwarePaginator
    {
        return FinancialTransaction::query()
            ->with(['account:id,name,type,currency', 'category:id,name', 'period:id,name', 'creator:id,name'])
            ->when(! empty($filters['search']), function ($query) use ($filters) {
                $term = '%'.$filters['search'].'%';
                $query->where(function ($sub) use ($term) {
                    $sub->where('transaction_number', 'like', $term)
                        ->orWhere('reference_number', 'like', $term)
                        ->orWhere('description', 'like', $term);
                });
            })
            ->when(isset($filters['type']) && $filters['type'] !== '', fn ($q) => $q->where('type', (int) $filters['type']))
            ->when(isset($filters['status']) && $filters['status'] !== '', fn ($q) => $q->where('status', (int) $filters['status']))
            ->when(isset($filters['financial_account_id']) && $filters['financial_account_id'] !== '', fn ($q) => $q->where('financial_account_id', (int) $filters['financial_account_id']))
            ->when(isset($filters['financial_period_id']) && $filters['financial_period_id'] !== '', fn ($q) => $q->where('financial_period_id', (int) $filters['financial_period_id']))
            ->when(! empty($filters['from_date']), fn ($q) => $q->whereDate('transaction_date', '>=', $filters['from_date']))
            ->when(! empty($filters['to_date']), fn ($q) => $q->whereDate('transaction_date', '<=', $filters['to_date']))
            ->latest('transaction_date')
            ->latest('id')
            ->paginate((int) ($filters['per_page'] ?? 15))
            ->withQueryString();
    }

    public function create(FinancialTransactionDTO $data): FinancialTransaction
    {
        return DB::transaction(function () use ($data): FinancialTransaction {
            $period = FinancialPeriod::query()->lockForUpdate()->findOrFail($data->financialPeriodId);
            if ($period->status !== FinancialPeriodStatusEnum::OPEN) {
                throw ValidationException::withMessages([
                    'financial_period_id' => ['الفترة المالية المختارة غير مفتوحة لتسجيل حركات جديدة.'],
                ]);
            }

            $account = FinancialAccount::query()->lockForUpdate()->findOrFail($data->financialAccountId);
            if ($account->status !== FinancialAccountStatusEnum::ACTIVE) {
                throw ValidationException::withMessages([
                    'financial_account_id' => ['الحساب المالي المختار غير نشط.'],
                ]);
            }

            $transaction = FinancialTransaction::create([
                'transaction_number' => $this->generateTransactionNumber(),
                'financial_account_id' => $account->id,
                'financial_period_id' => $period->id,
                'type' => $data->type,
                'financial_category_id' => $data->financialCategoryId,
                'amount' => $data->amount,
                'currency' => $account->currency,
                'transaction_date' => $data->transactionDate,
                'reference_number' => $data->referenceNumber,
                'description' => $data->description,
                'notes' => $data->notes,
                'status' => FinancialTransactionStatusEnum::DRAFT->value,
                'created_by' => $data->createdBy,
            ]);

            if ($data->postImmediately) {
                $this->applyPosting($transaction, $account, $data->createdBy);
            }

            return $transaction->fresh(['account', 'category', 'period']);
        });
    }

    public function post(FinancialTransaction $transaction, ?int $adminId): FinancialTransaction
    {
        return DB::transaction(function () use ($transaction, $adminId): FinancialTransaction {
            $lockedTx = FinancialTransaction::query()->lockForUpdate()->findOrFail($transaction->id);

            if ($lockedTx->status !== FinancialTransactionStatusEnum::DRAFT) {
                throw ValidationException::withMessages([
                    'transaction' => ['يمكن ترحيل الحركات المسودة فقط.'],
                ]);
            }

            $account = FinancialAccount::query()->lockForUpdate()->findOrFail($lockedTx->financial_account_id);
            $this->applyPosting($lockedTx, $account, $adminId);

            return $lockedTx->fresh();
        });
    }

    public function void(FinancialTransaction $transaction, ?int $adminId, ?string $reason = null): FinancialTransaction
    {
        return DB::transaction(function () use ($transaction, $adminId, $reason): FinancialTransaction {
            $lockedTx = FinancialTransaction::query()->lockForUpdate()->findOrFail($transaction->id);

            if ($lockedTx->status === FinancialTransactionStatusEnum::VOIDED) {
                throw ValidationException::withMessages([
                    'transaction' => ['هذه الحركة ملغاة بالفعل.'],
                ]);
            }

            if ($lockedTx->status === FinancialTransactionStatusEnum::POSTED) {
                $account = FinancialAccount::query()->lockForUpdate()->findOrFail($lockedTx->financial_account_id);
                $delta = $lockedTx->type === FinancialTransactionTypeEnum::INCOME
                    ? -(float) $lockedTx->amount
                    : (float) $lockedTx->amount;

                $newBalance = (float) $account->current_balance + $delta;
                if ($newBalance < 0 && ! $account->allow_negative_balance) {
                    throw ValidationException::withMessages([
                        'transaction' => ['لا يمكن إلغاء الحركة لأن رصيد الحساب لا يسمح بالسالب.'],
                    ]);
                }

                $account->update(['current_balance' => $newBalance]);
            }

            $lockedTx->update([
                'status' => FinancialTransactionStatusEnum::VOIDED->value,
                'voided_by' => $adminId,
                'voided_at' => now(),
                'void_reason' => $reason ?: 'إلغاء يدوي من الإدارة',
            ]);

            return $lockedTx->fresh();
        });
    }

    private function applyPosting(FinancialTransaction $transaction, FinancialAccount $account, ?int $adminId): void
    {
        $amount = (float) $transaction->amount;
        $delta = $transaction->type === FinancialTransactionTypeEnum::INCOME ? $amount : -$amount;
        $newBalance = (float) $account->current_balance + $delta;

        if ($newBalance < 0 && ! $account->allow_negative_balance) {
            throw ValidationException::withMessages([
                'amount' => ['رصيد الحساب غير كافٍ لإتمام هذا المصروف (الرصيد الحالي: '.number_format((float) $account->current_balance, 2).' '.$account->currency.').'],
            ]);
        }

        $account->update(['current_balance' => $newBalance]);

        $transaction->update([
            'status' => FinancialTransactionStatusEnum::POSTED->value,
            'posted_by' => $adminId,
            'posted_at' => now(),
        ]);
    }

    private function generateTransactionNumber(): string
    {
        return 'TRX-'.now()->format('Ymd').'-'.strtoupper(Str::random(5));
    }
}
