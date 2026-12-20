<?php

namespace Database\Seeders;

use App\Enums\Financial\FinancialAccountStatusEnum;
use App\Enums\Financial\FinancialAccountTypeEnum;
use App\Enums\Financial\FinancialCategoryStatusEnum;
use App\Enums\Financial\FinancialCategoryTypeEnum;
use App\Enums\Financial\FinancialPeriodStatusEnum;
use App\Models\Financial\FinancialAccount;
use App\Models\Financial\FinancialCategory;
use App\Models\Financial\FinancialPeriod;
use Illuminate\Database\Seeder;

class FinancialSeeder extends Seeder
{
    public function run(): void
    {
        FinancialAccount::updateOrCreate(
            ['name' => 'الخزنة الرئيسية'],
            [
                'type' => FinancialAccountTypeEnum::CASH->value,
                'currency' => 'EGP',
                'opening_balance' => 0,
                'current_balance' => 0,
                'status' => FinancialAccountStatusEnum::ACTIVE->value,
            ]
        );

        FinancialAccount::updateOrCreate(
            ['name' => 'حساب البنك الأهلي المصري'],
            [
                'type' => FinancialAccountTypeEnum::BANK->value,
                'provider_name' => 'البنك الأهلي المصري',
                'currency' => 'EGP',
                'opening_balance' => 0,
                'current_balance' => 0,
                'status' => FinancialAccountStatusEnum::ACTIVE->value,
            ]
        );

        FinancialAccount::updateOrCreate(
            ['name' => 'محفظة فودافون كاش'],
            [
                'type' => FinancialAccountTypeEnum::WALLET->value,
                'provider_name' => 'Vodafone Cash',
                'currency' => 'EGP',
                'opening_balance' => 0,
                'current_balance' => 0,
                'status' => FinancialAccountStatusEnum::ACTIVE->value,
            ]
        );

        $categories = [
            ['name' => 'إيرادات الشحن والتوصيل', 'type' => FinancialCategoryTypeEnum::INCOME->value, 'sort_order' => 1, 'is_system' => true],
            ['name' => 'تحصيل عند الاستلام (COD)', 'type' => FinancialCategoryTypeEnum::INCOME->value, 'sort_order' => 2, 'is_system' => true],
            ['name' => 'رسوم مرتجعات', 'type' => FinancialCategoryTypeEnum::INCOME->value, 'sort_order' => 3, 'is_system' => false],
            ['name' => 'مستحقات التجار', 'type' => FinancialCategoryTypeEnum::EXPENSE->value, 'sort_order' => 4, 'is_system' => true],
            ['name' => 'رواتب وعمولات المناديب', 'type' => FinancialCategoryTypeEnum::EXPENSE->value, 'sort_order' => 5, 'is_system' => true],
            ['name' => 'مصاريف تشغيل ومخزن', 'type' => FinancialCategoryTypeEnum::EXPENSE->value, 'sort_order' => 6, 'is_system' => false],
        ];

        foreach ($categories as $category) {
            FinancialCategory::updateOrCreate(
                ['name' => $category['name'], 'type' => $category['type']],
                [
                    'status' => FinancialCategoryStatusEnum::ACTIVE->value,
                    'sort_order' => $category['sort_order'],
                    'is_system' => $category['is_system'],
                ]
            );
        }

        $now = now();
        FinancialPeriod::updateOrCreate(
            [
                'start_date' => $now->copy()->startOfMonth()->toDateString(),
                'end_date' => $now->copy()->endOfMonth()->toDateString(),
            ],
            [
                'name' => 'فترة ' . $now->format('Y/m'),
                'status' => FinancialPeriodStatusEnum::OPEN->value,
            ]
        );
    }
}
