<?php

namespace App\Enums\Financial;

enum FinancialTransactionStatusEnum: int
{
    case DRAFT = 1;
    case POSTED = 2;
    case VOIDED = 3;

    public function label(): string
    {
        return match ($this) {
            self::DRAFT => 'مسودة',
            self::POSTED => 'مرحّلة',
            self::VOIDED => 'ملغاة',
        };
    }

    public function badgeClass(): string
    {
        return match ($this) {
            self::DRAFT => 'fe-badge-warning',
            self::POSTED => 'fe-badge-success',
            self::VOIDED => 'fe-badge-danger',
        };
    }
}
