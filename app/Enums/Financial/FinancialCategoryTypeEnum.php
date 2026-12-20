<?php

namespace App\Enums\Financial;

enum FinancialCategoryTypeEnum: int
{
    case INCOME = 1;
    case EXPENSE = 2;

    public function label(): string
    {
        return match ($this) {
            self::INCOME => 'إيراد',
            self::EXPENSE => 'مصروف',
        };
    }

    public function badgeClass(): string
    {
        return match ($this) {
            self::INCOME => 'fe-badge-success',
            self::EXPENSE => 'fe-badge-danger',
        };
    }

    public function icon(): string
    {
        return match ($this) {
            self::INCOME => 'ki-arrow-up',
            self::EXPENSE => 'ki-arrow-down',
        };
    }
}
