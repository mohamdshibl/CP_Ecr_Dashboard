import { RotateCcw, Search } from 'lucide-react';
import type { SubmitEvent } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { TenantBranchSummary } from '@/features/tenant';

import { STATUS_LABELS, TYPE_LABELS } from '../lib/invoice-labels';
import { INVOICE_STATUSES, INVOICE_TYPES, type InvoiceFilters } from '../types';

/** Radix Select cannot use '' as a value; this stands for "no filter". */
const ALL = '__all__';

type FilterPatch = Partial<Omit<InvoiceFilters, 'page' | 'limit'>>;

interface InvoiceFiltersBarProps {
  filters: InvoiceFilters;
  branches: TenantBranchSummary[];
  onChange: (patch: FilterPatch) => void;
  onReset: () => void;
  canReset: boolean;
}

function FilterSelect({
  label,
  value,
  options,
  allLabel,
  onValueChange,
}: {
  label: string;
  value: string | undefined;
  options: { value: string; label: string }[];
  allLabel: string;
  onValueChange: (value: string | undefined) => void;
}) {
  return (
    <Select
      value={value ?? ALL}
      onValueChange={(next) => {
        onValueChange(next === ALL ? undefined : next);
      }}
    >
      <SelectTrigger className="h-9 w-full bg-background sm:w-40" aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>{allLabel}</SelectItem>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

const STATUS_OPTIONS = INVOICE_STATUSES.map((value) => ({ value, label: STATUS_LABELS[value] }));
const TYPE_OPTIONS = INVOICE_TYPES.map((value) => ({ value, label: TYPE_LABELS[value] }));

export function InvoiceFiltersBar({ filters, branches, onChange, onReset, canReset }: InvoiceFiltersBarProps) {
  const submitSearch = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get('search');
    const search = typeof value === 'string' ? value.trim() : '';
    onChange({ search: search === '' ? undefined : search });
  };

  return (
    <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
      {/* key: resets the uncontrolled input when the URL search changes (e.g. Reset, Back). */}
      <form key={filters.search ?? ''} role="search" onSubmit={submitSearch} className="flex flex-1 gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            name="search"
            type="search"
            defaultValue={filters.search ?? ''}
            placeholder="Search by invoice number or UUID"
            aria-label="Search invoices by invoice number or UUID"
            className="h-9 bg-background pl-8"
          />
        </div>
        <Button type="submit" variant="secondary" className="h-9">
          Search
        </Button>
      </form>

      <div className="grid grid-cols-2 gap-2 sm:flex">
        <FilterSelect
          label="Filter by status"
          allLabel="All statuses"
          value={filters.status}
          options={STATUS_OPTIONS}
          onValueChange={(status) => {
            onChange({ status: status as InvoiceFilters['status'] });
          }}
        />
        <FilterSelect
          label="Filter by type"
          allLabel="All types"
          value={filters.type}
          options={TYPE_OPTIONS}
          onValueChange={(type) => {
            onChange({ type: type as InvoiceFilters['type'] });
          }}
        />
        {branches.length > 1 && (
          <FilterSelect
            label="Filter by branch"
            allLabel="All branches"
            value={filters.branchId}
            options={branches.map((branch) => ({
              value: branch.id,
              label: branch.nameEn ?? branch.code ?? branch.id,
            }))}
            onValueChange={(branchId) => {
              onChange({ branchId });
            }}
          />
        )}
        <Button variant="ghost" className="h-9" onClick={onReset} disabled={!canReset}>
          <RotateCcw aria-hidden="true" />
          Reset
        </Button>
      </div>
    </div>
  );
}
