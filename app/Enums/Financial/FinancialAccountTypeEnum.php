<?php

namespace App\Enums\Financial;

enum FinancialAccountTypeEnum: int
{
    case CASH = 1;
    case BANK = 2;
    case POS = 3;
    case WALLET = 4;

    public function label(): string
    {
        return match ($this) {
            self::CASH => 'خزنة نقدية',
            self::BANK => 'حساب بنكي',
            self::POS => 'نقطة بيع (POS)',
            self::WALLET => 'محفظة إلكترونية',
        };
    }

    public function badgeClass(): string
    {
        return match ($this) {
            self::CASH => 'fe-badge-success',
            self::BANK => 'fe-badge-info',
            self::POS => 'fe-badge-warning',
            self::WALLET => 'fe-badge-primary',
        };
    }
}
