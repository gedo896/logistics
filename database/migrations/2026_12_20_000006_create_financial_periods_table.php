<?php

use App\Enums\Financial\FinancialPeriodStatusEnum;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('financial_periods', function (Blueprint $table): void {
            $table->id();
            $table->uuid('uuid')->unique();

            $table->string('name', 100);

            $table->date('start_date');
            $table->date('end_date');

            $table->unsignedTinyInteger('status')
                ->default(FinancialPeriodStatusEnum::OPEN->value);

            $table->timestamp('closed_at')->nullable();
            $table->foreignId('closed_by')
                ->nullable()
                ->constrained('admins')
                ->nullOnDelete();

            $table->timestamp('locked_at')->nullable();
            $table->foreignId('locked_by')
                ->nullable()
                ->constrained('admins')
                ->nullOnDelete();

            $table->text('notes')->nullable();

            $table->foreignId('created_by')
                ->nullable()
                ->constrained('admins')
                ->nullOnDelete();

            $table->timestamps();

            $table->index('status', 'financial_periods_status_index');
            $table->index(['start_date', 'end_date'], 'financial_periods_dates_index');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('financial_periods');
    }
};
