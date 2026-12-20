<?php

use App\Enums\Financial\FinancialTransactionStatusEnum;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('financial_transactions', function (Blueprint $table): void {
            $table->id();
            $table->uuid('uuid')->unique();

            $table->string('transaction_number', 50)->unique();

            $table->foreignId('financial_account_id')
                ->constrained('financial_accounts')
                ->restrictOnDelete();

            $table->foreignId('financial_period_id')
                ->constrained('financial_periods')
                ->restrictOnDelete();

            $table->unsignedTinyInteger('type');

            $table->foreignId('financial_category_id')
                ->nullable()
                ->constrained('financial_categories')
                ->restrictOnDelete();

            $table->decimal('amount', 18, 2);
            $table->char('currency', 3)->default('EGP');
            $table->date('transaction_date');

            $table->string('reference_number', 100)->nullable();
            $table->string('description', 500)->nullable();
            $table->text('notes')->nullable();

            $table->nullableMorphs('source');

            $table->foreignId('reversal_of_transaction_id')
                ->nullable()
                ->constrained('financial_transactions')
                ->restrictOnDelete();

            $table->unsignedTinyInteger('status')
                ->default(FinancialTransactionStatusEnum::DRAFT->value);

            $table->foreignId('approved_by')
                ->nullable()
                ->constrained('admins')
                ->nullOnDelete();
            $table->timestamp('approved_at')->nullable();

            $table->foreignId('posted_by')
                ->nullable()
                ->constrained('admins')
                ->nullOnDelete();
            $table->timestamp('posted_at')->nullable();

            $table->foreignId('voided_by')
                ->nullable()
                ->constrained('admins')
                ->nullOnDelete();
            $table->timestamp('voided_at')->nullable();
            $table->string('void_reason', 500)->nullable();

            $table->foreignId('created_by')
                ->nullable()
                ->constrained('admins')
                ->nullOnDelete();

            $table->timestamps();

            $table->index(['financial_account_id', 'transaction_date'], 'financial_transactions_account_date_index');
            $table->index(['financial_period_id', 'status'], 'financial_transactions_period_status_index');
            $table->index(['type', 'transaction_date'], 'financial_transactions_type_date_index');
            $table->index(['financial_category_id', 'transaction_date'], 'financial_transactions_category_date_index');
            $table->index(['status', 'transaction_date'], 'financial_transactions_status_date_index');
            $table->index('reversal_of_transaction_id', 'financial_transactions_reversal_index');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('financial_transactions');
    }
};
