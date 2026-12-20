<?php

namespace App\Enums\Financial;

enum FinancialPeriodStatusEnum: int
{
    case OPEN = 1;
    case CLOSED = 2;
    case LOCKED = 3;

    public function label(): string
    {
        return match ($this) {
            self::OPEN => 'مفتوحة',
            self::CLOSED => 'مغلقة',
            self::LOCKED => 'مقفلة نهائياً',
        };
    }

    public function badgeClass(): string
    {
        return match ($this) {
            self::OPEN => 'fe-badge-success',
            self::CLOSED => 'fe-badge-warning',
            self::LOCKED => 'fe-badge-danger',
        };
    }
}
