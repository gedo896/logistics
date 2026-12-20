<?php

namespace App\DTOs\Financial;

use Illuminate\Http\Request;

final readonly class FinancialCategoryDTO
{
    public function __construct(
        public ?int $parentId,
        public string $name,
        public ?string $description,
        public int $type,
        public int $status,
        public int $sortOrder,
        public ?int $createdBy = null,
    ) {}

    public static function fromRequest(Request $request): self
    {
        return new self(
            parentId: $request->filled('parent_id') ? $request->integer('parent_id') : null,
            name: $request->string('name')->trim()->toString(),
            description: $request->filled('description') ? $request->string('description')->trim()->toString() : null,
            type: $request->integer('type'),
            status: $request->integer('status', 1),
            sortOrder: $request->integer('sort_order', 0),
            createdBy: $request->user('admin')?->id,
        );
    }
}
