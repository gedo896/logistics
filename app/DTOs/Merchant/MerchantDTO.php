<?php

namespace App\DTOs\Merchant;

use Illuminate\Http\Request;

final readonly class MerchantDTO
{
    public function __construct(
        public string $name,
        public ?string $username,
        public string $storeName,
        public ?string $legalName,
        public string $contactPerson,
        public string $phone,
        public ?string $alternatePhone,
        public ?string $whatsapp,
        public string $email,
        public ?string $address,
        public ?string $taxNumber,
        public ?string $commercialRegister,
        public ?string $payoutMethod,
        public ?string $payoutAccount,
        public int $status,
        public bool $isActive,
        public ?string $notes,
        public ?string $password,
        public ?int $createdBy = null,
    ) {}

    public static function fromRequest(Request $request): self
    {
        $name = $request->string('name')->trim()->toString();
        $contactPerson = $request->filled('contact_person')
            ? $request->string('contact_person')->trim()->toString()
            : $name;

        return new self(
            name: $name,
            username: $request->filled('username') ? $request->string('username')->trim()->toString() : null,
            storeName: $request->string('store_name')->trim()->toString(),
            legalName: $request->filled('legal_name') ? $request->string('legal_name')->trim()->toString() : null,
            contactPerson: $contactPerson,
            phone: $request->string('phone')->trim()->toString(),
            alternatePhone: $request->filled('alternate_phone') ? $request->string('alternate_phone')->trim()->toString() : null,
            whatsapp: $request->filled('whatsapp') ? $request->string('whatsapp')->trim()->toString() : null,
            email: $request->string('email')->trim()->toString(),
            address: $request->filled('address') ? $request->string('address')->trim()->toString() : null,
            taxNumber: $request->filled('tax_number') ? $request->string('tax_number')->trim()->toString() : null,
            commercialRegister: $request->filled('commercial_register') ? $request->string('commercial_register')->trim()->toString() : null,
            payoutMethod: $request->filled('payout_method') ? $request->string('payout_method')->trim()->toString() : null,
            payoutAccount: $request->filled('payout_account') ? $request->string('payout_account')->trim()->toString() : null,
            status: $request->integer('status', 1),
            isActive: $request->boolean('is_active', true),
            notes: $request->filled('notes') ? $request->string('notes')->trim()->toString() : null,
            password: $request->filled('password') ? $request->string('password')->toString() : null,
            createdBy: $request->user('admin')?->id,
        );
    }
}
