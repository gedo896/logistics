<?php

namespace App\Models\Financial;

use App\Enums\Financial\FinancialTransactionStatusEnum;
use App\Enums\Financial\FinancialTransactionTypeEnum;
use App\Models\Admin;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use Illuminate\Support\Str;

class FinancialTransaction extends Model
{
    use HasFactory;

    protected $fillable = [
        'uuid',
        'transaction_number',
        'financial_account_id',
        'financial_period_id',
        'type',
        'financial_category_id',
        'amount',
        'currency',
        'transaction_date',
        'reference_number',
        'description',
        'notes',
        'source_type',
        'source_id',
        'reversal_of_transaction_id',
        'status',
        'approved_by',
        'approved_at',
        'posted_by',
        'posted_at',
        'voided_by',
        'voided_at',
        'void_reason',
        'created_by',
    ];

    protected static function booted(): void
    {
        static::creating(function (self $transaction): void {
            if (empty($transaction->uuid)) {
                $transaction->uuid = (string) Str::uuid();
            }
        });
    }

    protected function casts(): array
    {
        return [
            'type' => FinancialTransactionTypeEnum::class,
            'status' => FinancialTransactionStatusEnum::class,
            'amount' => 'decimal:2',
            'transaction_date' => 'date',
            'approved_at' => 'datetime',
            'posted_at' => 'datetime',
            'voided_at' => 'datetime',
        ];
    }

    public function account(): BelongsTo
    {
        return $this->belongsTo(FinancialAccount::class, 'financial_account_id');
    }

    public function period(): BelongsTo
    {
        return $this->belongsTo(FinancialPeriod::class, 'financial_period_id');
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(FinancialCategory::class, 'financial_category_id');
    }

    public function source(): MorphTo
    {
        return $this->morphTo();
    }

    public function reversalOf(): BelongsTo
    {
        return $this->belongsTo(self::class, 'reversal_of_transaction_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(Admin::class, 'created_by');
    }
}
