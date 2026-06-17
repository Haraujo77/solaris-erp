"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Label, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { FilterOption } from "@/components/financial/list-filters";

type BudgetListFiltersProps = {
  statusOptions: FilterOption[];
  clients: { id: string; nome: string }[];
};

export function BudgetListFilters({ statusOptions, clients }: BudgetListFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentStatus = searchParams.get("status") ?? "";
  const currentClientId = searchParams.get("clientId") ?? "";

  function applyFilters(formData: FormData) {
    const params = new URLSearchParams();
    const status = String(formData.get("status") || "");
    const clientId = String(formData.get("clientId") || "");

    if (status) params.set("status", status);
    if (clientId) params.set("clientId", clientId);

    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  }

  function clearFilters() {
    router.push(pathname);
  }

  const hasFilters = Boolean(currentStatus || currentClientId);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    applyFilters(new FormData(e.currentTarget));
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-6 rounded-xl border border-slate-800 bg-slate-900/60 p-4"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
        <div className="flex-1">
          <Label htmlFor="filter-status">Status</Label>
          <Select
            id="filter-status"
            name="status"
            defaultValue={currentStatus}
            key={`status-${currentStatus}`}
          >
            <option value="">Todos</option>
            {statusOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex-1">
          <Label htmlFor="filter-client">Cliente</Label>
          <Select
            id="filter-client"
            name="clientId"
            defaultValue={currentClientId}
            key={`client-${currentClientId}`}
          >
            <option value="">Todos os clientes</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex gap-2">
          <Button type="submit">Filtrar</Button>
          {hasFilters && (
            <Button type="button" variant="outline" onClick={clearFilters}>
              Limpar
            </Button>
          )}
        </div>
      </div>
    </form>
  );
}
