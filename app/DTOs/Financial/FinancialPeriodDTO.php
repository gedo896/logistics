<?php

namespace App\DTOs\Financial;

use Illuminate\Http\Request;

final readonly class FinancialPeriodDTO
{
    public function __construct(
        public string $name,
        public string $startDate,
        public string $endDate,
        public ?string $notes,
        public ?int $createdBy = null,
    ) {}

    public static function fromRequest(Request $request): self
    {
        return new self(
            name: $request->string('name')->trim()->toString(),
            startDate: $request->string('start_date')->toString(),
            endDate: $request->string('end_date')->toString(),
            notes: $request->filled('notes') ? $request->string('notes')->trim()->toString() : null,
            createdBy: $request->user('admin')?->id,
        );
    }
}
