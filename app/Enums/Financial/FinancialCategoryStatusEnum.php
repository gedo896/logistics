<?php

namespace App\Enums\Financial;

enum FinancialCategoryStatusEnum: int
{
    case INACTIVE = 0;
    case ACTIVE = 1;

    public function label(): string
    {
        return match ($this) {
            self::INACTIVE => 'غير نشط',
            self::ACTIVE => 'نشط',
        };
    }

    public function badgeClass(): string
    {
        return match ($this) {
            self::INACTIVE => 'fe-badge-danger',
            self::ACTIVE => 'fe-badge-success',
        };
    }
}
