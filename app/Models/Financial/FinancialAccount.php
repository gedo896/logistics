<?php

namespace App\Models\Financial;

use App\Enums\Financial\FinancialAccountStatusEnum;
use App\Enums\Financial\FinancialAccountTypeEnum;
use App\Models\Admin;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class FinancialAccount extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'uuid',
        'name',
        'type',
        'description',
        'currency',
        'opening_balance',
        'current_balance',
        'allow_negative_balance',
        'provider_name',
        'account_reference',
        'status',
        'created_by',
    ];

    protected static function booted(): void
    {
        static::creating(function (self $account): void {
            if (empty($account->uuid)) {
                $account->uuid = (string) Str::uuid();
            }
        });
    }

    protected function casts(): array
    {
        return [
            'type' => FinancialAccountTypeEnum::class,
            'status' => FinancialAccountStatusEnum::class,
            'opening_balance' => 'decimal:2',
            'current_balance' => 'decimal:2',
            'allow_negative_balance' => 'boolean',
        ];
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(Admin::class, 'created_by');
    }

    public function transactions(): HasMany
    {
        return $this->hasMany(FinancialTransaction::class, 'financial_account_id');
    }
}
