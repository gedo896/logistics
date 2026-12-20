<?php

namespace App\Enums\Merchant;

enum MerchantStatusEnum: int
{
    case PENDING = 0;
    case ACTIVE = 1;
    case SUSPENDED = 2;
    case REJECTED = 3;

    public function label(): string
    {
        return match ($this) {
            self::PENDING => 'قيد المراجعة',
            self::ACTIVE => 'نشط',
            self::SUSPENDED => 'موقوف',
            self::REJECTED => 'مرفوض',
        };
    }

    public function badgeClass(): string
    {
        return match ($this) {
            self::PENDING => 'fe-badge-warning',
            self::ACTIVE => 'fe-badge-success',
            self::SUSPENDED => 'fe-badge-secondary',
            self::REJECTED => 'fe-badge-danger',
        };
    }
}
