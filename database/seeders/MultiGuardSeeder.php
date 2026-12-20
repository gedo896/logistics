<?php

namespace Database\Seeders;

use App\Models\Admin;
use App\Models\Courier;
use App\Models\Merchant;
use Illuminate\Database\Seeder;

class MultiGuardSeeder extends Seeder
{
    public function run(): void
    {
        Admin::updateOrCreate(
            ['email' => 'admin@admin.com'],
            [
                'name' => 'أدمن النظام',
                'username' => 'admin',
                'phone' => '01000000001',
                'role' => 'super_admin',
                'is_active' => true,
                'password' => 'password',
            ]
        );

        Merchant::updateOrCreate(
            ['email' => 'merchant@fathallahexpress.com'],
            [
                'merchant_code' => 'M-1001',
                'name' => 'تاجر تجريبي',
                'username' => 'merchant',
                'store_name' => 'متجر رواياتي',
                'contact_person' => 'تاجر تجريبي',
                'phone' => '01000000002',
                'address' => 'القاهرة - مدينة نصر',
                'balance' => 1840.00,
                'status' => \App\Enums\Merchant\MerchantStatusEnum::ACTIVE->value,
                'is_active' => true,
                'approved_at' => now(),
                'password' => 'password',
            ]
        );

        Courier::updateOrCreate(
            ['email' => 'courier@fathallahexpress.com'],
            [
                'name' => 'مندوب تجريبي',
                'username' => 'courier',
                'phone' => '01000000003',
                'vehicle_type' => 'موتوسيكل',
                'wallet_balance' => 0.00,
                'is_available' => true,
                'is_active' => true,
                'password' => 'password',
            ]
        );
    }
}
