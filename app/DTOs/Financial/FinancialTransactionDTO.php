<?php

namespace App\DTOs\Financial;

use Illuminate\Http\Request;

final readonly class FinancialTransactionDTO
{
    public function __construct(
        public int $financialAccountId,
        public int $financialPeriodId,
        public int $type,
        public ?int $financialCategoryId,
        public float $amount,
        public string $transactionDate,
        public ?string $referenceNumber,
        public ?string $description,
        public ?string $notes,
        public bool $postImmediately = true,
        public ?int $createdBy = null,
    ) {}

    public static function fromRequest(Request $request): self
    {
        return new self(
            financialAccountId: $request->integer('financial_account_id'),
            financialPeriodId: $request->integer('financial_period_id'),
            type: $request->integer('type'),
            financialCategoryId: $request->filled('financial_category_id') ? $request->integer('financial_category_id') : null,
            amount: (float) $request->input('amount'),
            transactionDate: $request->string('transaction_date')->toString(),
            referenceNumber: $request->filled('reference_number') ? $request->string('reference_number')->trim()->toString() : null,
            description: $request->filled('description') ? $request->string('description')->trim()->toString() : null,
            notes: $request->filled('notes') ? $request->string('notes')->trim()->toString() : null,
            postImmediately: $request->boolean('post_immediately', true),
            createdBy: $request->user('admin')?->id,
        );
    }
}
