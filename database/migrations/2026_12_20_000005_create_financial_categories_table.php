<?php

use App\Enums\Financial\FinancialCategoryStatusEnum;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('financial_categories', function (Blueprint $table): void {
            $table->id();
            $table->uuid('uuid')->unique();

            $table->foreignId('parent_id')
                ->nullable()
                ->constrained('financial_categories')
                ->restrictOnDelete();

            $table->string('name', 150);
            $table->text('description')->nullable();
            $table->unsignedTinyInteger('type');

            $table->unsignedTinyInteger('status')
                ->default(FinancialCategoryStatusEnum::ACTIVE->value);

            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_system')->default(false);

            $table->foreignId('created_by')
                ->nullable()
                ->constrained('admins')
                ->nullOnDelete();

            $table->timestamps();
            $table->softDeletes();

            $table->index(['type', 'status'], 'financial_categories_type_status_index');
            $table->index(['parent_id', 'status'], 'financial_categories_parent_status_index');
            $table->index('sort_order', 'financial_categories_sort_index');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('financial_categories');
    }
};
