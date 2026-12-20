<?php

use App\Enums\Merchant\MerchantStatusEnum;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('merchants', function (Blueprint $table): void {
            $table->id();

            // Basic & Auth Information
            $table->string('merchant_code', 30)->unique();
            $table->string('name');
            $table->string('username')->unique();
            $table->string('store_name');
            $table->string('legal_name')->nullable();

            // Contact Information
            $table->string('contact_person');
            $table->string('phone')->unique();
            $table->string('alternate_phone')->nullable();
            $table->string('whatsapp')->nullable();
            $table->string('email')->unique();
            $table->string('address')->nullable();

            // Legal Information
            $table->string('tax_number')->nullable();
            $table->string('commercial_register')->nullable();

            // Financial & Payout Information
            $table->decimal('balance', 12, 2)->default(0);
            $table->string('payout_method', 50)->nullable();
            $table->string('payout_account')->nullable();

            // Status & Approval
            $table->unsignedTinyInteger('status')
                ->default(MerchantStatusEnum::PENDING->value);
            $table->boolean('is_active')->default(true);

            $table->foreignId('approved_by')
                ->nullable()
                ->constrained('admins')
                ->nullOnDelete();
            $table->timestamp('approved_at')->nullable();
            $table->text('rejection_reason')->nullable();

            // Notes & Audit
            $table->text('notes')->nullable();
            $table->foreignId('created_by')
                ->nullable()
                ->constrained('admins')
                ->nullOnDelete();

            $table->timestamp('email_verified_at')->nullable();
            $table->string('password');
            $table->rememberToken();
            $table->timestamps();
            $table->softDeletes();

            $table->index('status', 'merchants_status_index');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('merchants');
    }
};
