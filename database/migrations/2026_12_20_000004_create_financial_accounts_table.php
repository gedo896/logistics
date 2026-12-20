<?php

use App\Enums\Financial\FinancialAccountStatusEnum;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('financial_accounts', function (Blueprint $table): void {
            $table->id();
            $table->uuid('uuid')->unique();

            $table->string('name', 150);
            $table->unsignedTinyInteger('type');
            $table->text('description')->nullable();

            $table->char('currency', 3)->default('EGP');

            $table->decimal('opening_balance', 18, 2)->default(0);
            $table->decimal('current_balance', 18, 2)->default(0);

            $table->boolean('allow_negative_balance')->default(false);

            $table->string('provider_name', 150)->nullable();
            $table->string('account_reference', 150)->nullable();

            $table->unsignedTinyInteger('status')
                ->default(FinancialAccountStatusEnum::ACTIVE->value);

            $table->foreignId('created_by')
                ->nullable()
                ->constrained('admins')
                ->nullOnDelete();

            $table->timestamps();
            $table->softDeletes();

            $table->index(['type', 'status'], 'financial_accounts_type_status_index');
            $table->index('status', 'financial_accounts_status_index');
            $table->index('currency', 'financial_accounts_currency_index');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('financial_accounts');
    }
};
