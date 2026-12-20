<?php

namespace App\Models\Financial;

use App\Enums\Financial\FinancialPeriodStatusEnum;
use App\Models\Admin;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

class FinancialPeriod extends Model
{
    use HasFactory;

    protected $fillable = [
        'uuid',
        'name',
        'start_date',
        'end_date',
        'status',
        'closed_at',
        'closed_by',
        'locked_at',
        'locked_by',
        'notes',
        'created_by',
    ];

    protected static function booted(): void
    {
        static::creating(function (self $period): void {
            if (empty($period->uuid)) {
                $period->uuid = (string) Str::uuid();
            }
        });
    }

    protected function casts(): array
    {
        return [
            'start_date' => 'date',
            'end_date' => 'date',
            'status' => FinancialPeriodStatusEnum::class,
            'closed_at' => 'datetime',
            'locked_at' => 'datetime',
        ];
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(Admin::class, 'created_by');
    }

    public function closedBy(): BelongsTo
    {
        return $this->belongsTo(Admin::class, 'closed_by');
    }

    public function lockedBy(): BelongsTo
    {
        return $this->belongsTo(Admin::class, 'locked_by');
    }

    public function transactions(): HasMany
    {
        return $this->hasMany(FinancialTransaction::class, 'financial_period_id');
    }
}
