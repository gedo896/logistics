<?php

namespace App\Enums\Financial;

enum FinancialAccountStatusEnum: int
{
    case INACTIVE = 0;
    case ACTIVE = 1;
    case SUSPENDED = 2;
    case CLOSED = 3;

    public function label(): string
    {
        return match ($this) {
            self::INACTIVE => 'غير نشط',
            self::ACTIVE => 'نشط',
            self::SUSPENDED => 'معلق',
            self::CLOSED => 'مغلق',
        };
    }

    public function badgeClass(): string
    {
        return match ($this) {
            self::INACTIVE => 'fe-badge-secondary',
            self::ACTIVE => 'fe-badge-success',
            self::SUSPENDED => 'fe-badge-warning',
            self::CLOSED => 'fe-badge-danger',
        };
    }
}
