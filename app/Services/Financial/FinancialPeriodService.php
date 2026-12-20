<?php

namespace App\Services\Financial;

use App\DTOs\Financial\FinancialPeriodDTO;
use App\Enums\Financial\FinancialPeriodStatusEnum;
use App\Models\Financial\FinancialPeriod;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Validation\ValidationException;

final class FinancialPeriodService
{
    public function currentOrNull(): ?FinancialPeriod
    {
        return FinancialPeriod::query()
            ->where('status', FinancialPeriodStatusEnum::OPEN->value)
            ->orderByDesc('start_date')
            ->first();
    }

    public function paginate(array $filters = []): LengthAwarePaginator
    {
        return FinancialPeriod::query()
            ->when(! empty($filters['search']), function ($query) use ($filters) {
                $term = '%'.$filters['search'].'%';
                $query->where('name', 'like', $term);
            })
            ->when(isset($filters['status']) && $filters['status'] !== '', fn ($q) => $q->where('status', (int) $filters['status']))
            ->orderByDesc('start_date')
            ->paginate((int) ($filters['per_page'] ?? 15))
            ->withQueryString();
    }

    public function create(FinancialPeriodDTO $data): FinancialPeriod
    {
        $this->ensureNoOverlap($data->startDate, $data->endDate);

        return FinancialPeriod::create([
            'name' => $data->name,
            'start_date' => $data->startDate,
            'end_date' => $data->endDate,
            'status' => FinancialPeriodStatusEnum::OPEN->value,
            'notes' => $data->notes,
            'created_by' => $data->createdBy,
        ]);
    }

    public function update(FinancialPeriod $period, FinancialPeriodDTO $data): FinancialPeriod
    {
        if ($period->status === FinancialPeriodStatusEnum::LOCKED) {
            throw ValidationException::withMessages([
                'period' => ['لا يمكن تعديل فترة مالية مقفلة نهائياً.'],
            ]);
        }

        $this->ensureNoOverlap($data->startDate, $data->endDate, $period->id);

        $period->update([
            'name' => $data->name,
            'start_date' => $data->startDate,
            'end_date' => $data->endDate,
            'notes' => $data->notes,
        ]);

        return $period->fresh();
    }

    public function close(FinancialPeriod $period, ?int $adminId): FinancialPeriod
    {
        if ($period->status !== FinancialPeriodStatusEnum::OPEN) {
            throw ValidationException::withMessages([
                'period' => ['يمكن إغلاق الفترات المفتوحة فقط.'],
            ]);
        }

        $period->update([
            'status' => FinancialPeriodStatusEnum::CLOSED->value,
            'closed_at' => now(),
            'closed_by' => $adminId,
        ]);

        return $period->fresh();
    }

    public function reopen(FinancialPeriod $period): FinancialPeriod
    {
        if ($period->status !== FinancialPeriodStatusEnum::CLOSED) {
            throw ValidationException::withMessages([
                'period' => ['يمكن إعادة فتح الفترات المغلقة فقط (غير المقفلة نهائياً).'],
            ]);
        }

        $period->update([
            'status' => FinancialPeriodStatusEnum::OPEN->value,
            'closed_at' => null,
            'closed_by' => null,
        ]);

        return $period->fresh();
    }

    public function lock(FinancialPeriod $period, ?int $adminId): FinancialPeriod
    {
        if ($period->status !== FinancialPeriodStatusEnum::CLOSED) {
            throw ValidationException::withMessages([
                'period' => ['يجب إغلاق الفترة المالية أولاً قبل قفلها نهائياً.'],
            ]);
        }

        $period->update([
            'status' => FinancialPeriodStatusEnum::LOCKED->value,
            'locked_at' => now(),
            'locked_by' => $adminId,
        ]);

        return $period->fresh();
    }

    private function ensureNoOverlap(string $startDate, string $endDate, ?int $ignoreId = null): void
    {
        $overlapping = FinancialPeriod::query()
            ->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))
            ->where('start_date', '<=', $endDate)
            ->where('end_date', '>=', $startDate)
            ->first(['id', 'name', 'start_date', 'end_date']);

        if ($overlapping) {
            throw ValidationException::withMessages([
                'start_date' => [
                    sprintf(
                        'تواريخ الفترة تتداخل مع فترة مالية أخرى موجودة: "%s" (من %s إلى %s).',
                        $overlapping->name,
                        $overlapping->start_date->format('Y-m-d'),
                        $overlapping->end_date->format('Y-m-d')
                    ),
                ],
            ]);
        }
    }
}
