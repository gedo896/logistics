<?php

namespace App\Services\Merchant;

use App\DTOs\Merchant\MerchantDTO;
use App\Enums\Merchant\MerchantStatusEnum;
use App\Models\Merchant;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Str;

final class MerchantService
{
    public function paginate(array $filters = []): LengthAwarePaginator
    {
        return Merchant::query()
            ->when(! empty($filters['search']), function ($query) use ($filters) {
                $term = '%'.$filters['search'].'%';
                $query->where(function ($sub) use ($term) {
                    $sub->where('merchant_code', 'like', $term)
                        ->orWhere('store_name', 'like', $term)
                        ->orWhere('name', 'like', $term)
                        ->orWhere('contact_person', 'like', $term)
                        ->orWhere('phone', 'like', $term)
                        ->orWhere('email', 'like', $term)
                        ->orWhere('username', 'like', $term);
                });
            })
            ->when(isset($filters['status']) && $filters['status'] !== '', fn ($q) => $q->where('status', (int) $filters['status']))
            ->latest('id')
            ->paginate((int) ($filters['per_page'] ?? 15))
            ->withQueryString();
    }

    public function create(MerchantDTO $data): Merchant
    {
        $isActiveStatus = $data->status === MerchantStatusEnum::ACTIVE->value;

        return Merchant::create([
            'merchant_code' => $this->generateMerchantCode(),
            'name' => $data->name,
            'username' => $data->username ?: $this->generateUniqueUsername($data->email, $data->storeName),
            'store_name' => $data->storeName,
            'legal_name' => $data->legalName,
            'contact_person' => $data->contactPerson,
            'phone' => $data->phone,
            'alternate_phone' => $data->alternatePhone,
            'whatsapp' => $data->whatsapp,
            'email' => $data->email,
            'address' => $data->address,
            'tax_number' => $data->taxNumber,
            'commercial_register' => $data->commercialRegister,
            'payout_method' => $data->payoutMethod,
            'payout_account' => $data->payoutAccount,
            'status' => $data->status,
            'is_active' => $data->isActive,
            'approved_by' => $isActiveStatus ? $data->createdBy : null,
            'approved_at' => $isActiveStatus ? now() : null,
            'notes' => $data->notes,
            'created_by' => $data->createdBy,
            'password' => $data->password,
        ]);
    }

    public function update(Merchant $merchant, MerchantDTO $data): Merchant
    {
        $payload = [
            'name' => $data->name,
            'store_name' => $data->storeName,
            'legal_name' => $data->legalName,
            'contact_person' => $data->contactPerson,
            'phone' => $data->phone,
            'alternate_phone' => $data->alternatePhone,
            'whatsapp' => $data->whatsapp,
            'email' => $data->email,
            'address' => $data->address,
            'tax_number' => $data->taxNumber,
            'commercial_register' => $data->commercialRegister,
            'payout_method' => $data->payoutMethod,
            'payout_account' => $data->payoutAccount,
            'status' => $data->status,
            'is_active' => $data->isActive,
            'notes' => $data->notes,
        ];

        if (! empty($data->username)) {
            $payload['username'] = $data->username;
        }

        if (! empty($data->password)) {
            $payload['password'] = $data->password;
        }

        if ($data->status === MerchantStatusEnum::ACTIVE->value && $merchant->approved_at === null) {
            $payload['approved_by'] = $data->createdBy;
            $payload['approved_at'] = now();
            $payload['rejection_reason'] = null;
        }

        $merchant->update($payload);

        return $merchant->fresh();
    }

    public function approve(Merchant $merchant, ?int $adminId): Merchant
    {
        $merchant->update([
            'status' => MerchantStatusEnum::ACTIVE->value,
            'is_active' => true,
            'approved_by' => $adminId,
            'approved_at' => now(),
            'rejection_reason' => null,
        ]);

        return $merchant->fresh();
    }

    public function suspend(Merchant $merchant): Merchant
    {
        $merchant->update([
            'status' => MerchantStatusEnum::SUSPENDED->value,
        ]);

        return $merchant->fresh();
    }

    public function reject(Merchant $merchant, ?string $reason = null): Merchant
    {
        $merchant->update([
            'status' => MerchantStatusEnum::REJECTED->value,
            'is_active' => false,
            'rejection_reason' => $reason ?: 'تم الرفض من الإدارة',
        ]);

        return $merchant->fresh();
    }

    public function delete(Merchant $merchant): void
    {
        $merchant->delete();
    }

    private function generateMerchantCode(): string
    {
        $lastId = (int) Merchant::withTrashed()->max('id');
        $number = 1000 + $lastId + 1;
        $code = 'M-'.$number;

        while (Merchant::withTrashed()->where('merchant_code', $code)->exists()) {
            $number++;
            $code = 'M-'.$number;
        }

        return $code;
    }

    private function generateUniqueUsername(string $email, string $storeName): string
    {
        $base = Str::before($email, '@');
        $slug = Str::slug($base ?: $storeName, '_');
        if ($slug === '') {
            $slug = 'merchant';
        }

        $candidate = $slug;
        $counter = 1;

        while (Merchant::withTrashed()->where('username', $candidate)->exists()) {
            $candidate = $slug.'_'.$counter++;
        }

        return $candidate;
    }
}
