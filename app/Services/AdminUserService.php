<?php

namespace App\Services;

use App\Models\Admin;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Str;

class AdminUserService
{
    public function paginate(?string $search = null, int $perPage = 15): LengthAwarePaginator
    {
        return Admin::query()
            ->when($search, function ($query, string $search) {
                $term = '%'.trim($search).'%';
                $query->where(function ($sub) use ($term) {
                    $sub->where('name', 'like', $term)
                        ->orWhere('username', 'like', $term)
                        ->orWhere('email', 'like', $term)
                        ->orWhere('phone', 'like', $term);
                });
            })
            ->latest('id')
            ->paginate($perPage)
            ->withQueryString();
    }

    public function create(array $data): Admin
    {
        $username = ! empty($data['username'])
            ? trim($data['username'])
            : $this->generateUniqueUsername($data['email'], $data['name']);

        return Admin::create([
            'name' => $data['name'],
            'username' => $username,
            'email' => $data['email'],
            'phone' => $data['phone'] ?? null,
            'password' => $data['password'],
            'is_active' => $data['is_active'] ?? true,
        ]);
    }

    public function update(Admin $admin, array $data): Admin
    {
        $payload = [
            'name' => $data['name'],
            'email' => $data['email'],
            'phone' => $data['phone'] ?? null,
            'is_active' => $data['is_active'] ?? $admin->is_active,
        ];

        if (! empty($data['username'])) {
            $payload['username'] = trim($data['username']);
        }

        if (! empty($data['password'])) {
            $payload['password'] = $data['password'];
        }

        $admin->update($payload);

        return $admin->fresh();
    }

    public function delete(Admin $admin, ?Admin $actor = null): bool
    {
        if ($actor && $admin->id === $actor->id) {
            return false;
        }

        return (bool) $admin->delete();
    }

    private function generateUniqueUsername(string $email, string $name): string
    {
        $base = Str::before($email, '@');
        $slug = Str::slug($base ?: $name, '_');
        if ($slug === '') {
            $slug = 'user';
        }

        $candidate = $slug;
        $counter = 1;

        while (Admin::where('username', $candidate)->exists()) {
            $candidate = $slug.'_'.$counter++;
        }

        return $candidate;
    }
}
