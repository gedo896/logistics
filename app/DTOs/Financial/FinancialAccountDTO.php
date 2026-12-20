<?php

namespace App\DTOs\Financial;

use Illuminate\Http\Request;

final readonly class FinancialAccountDTO
{
    public function __construct(
        public string $name,
        public int $type,
        public ?string $description,
        public string $currency,
        public float $openingBalance,
        public bool $allowNegativeBalance,
        public ?string $providerName,
        public ?string $accountReference,
        public int $status,
        public ?int $createdBy = null,
    ) {}

    public static function fromRequest(Request $request): self
    {
        return new self(
            name: $request->string('name')->trim()->toString(),
            type: $request->integer('type'),
            description: $request->filled('description') ? $request->string('description')->trim()->toString() : null,
            currency: strtoupper($request->string('currency', 'EGP')->trim()->toString()),
            openingBalance: (float) $request->input('opening_balance', 0),
            allowNegativeBalance: $request->boolean('allow_negative_balance', false),
            providerName: $request->filled('provider_name') ? $request->string('provider_name')->trim()->toString() : null,
            accountReference: $request->filled('account_reference') ? $request->string('account_reference')->trim()->toString() : null,
            status: $request->integer('status', 1),
            createdBy: $request->user('admin')?->id,
        );
    }
}
