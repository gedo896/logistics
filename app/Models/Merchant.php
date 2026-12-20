<?php

namespace App\Models;

use App\Enums\Merchant\MerchantStatusEnum;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class Merchant extends Authenticatable
{
    use HasFactory, Notifiable, SoftDeletes;

    protected $fillable = [
        'merchant_code',
        'name',
        'username',
        'store_name',
        'legal_name',
        'contact_person',
        'phone',
        'alternate_phone',
        'whatsapp',
        'email',
        'address',
        'tax_number',
        'commercial_register',
        'balance',
        'payout_method',
        'payout_account',
        'status',
        'is_active',
        'approved_by',
        'approved_at',
        'rejection_reason',
        'notes',
        'created_by',
        'password',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'approved_at' => 'datetime',
            'balance' => 'decimal:2',
            'status' => MerchantStatusEnum::class,
            'is_active' => 'boolean',
            'password' => 'hashed',
        ];
    }

    public function approver(): BelongsTo
    {
        return $this->belongsTo(Admin::class, 'approved_by');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(Admin::class, 'created_by');
    }
}
