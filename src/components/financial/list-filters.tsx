"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Label, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export type FilterOption = { value: string; label: string };

type ListFiltersProps = {
  statusOptions: FilterOption[];
  statusLabel?: string;
  projects: { id: string; codigo: string; nome: string }[];
};

export function ListFilters({
  statusOptions,
  statusLabel = "Status",
  projects,
}: ListFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentStatus = searchParams.get("status") ?? "";
  const currentProjectId = searchParams.get("projectId") ?? "";

  function applyFilters(formData: FormData) {
    const params = new URLSearchParams();
    const status = String(formData.get("status") || "");
    const projectId = String(formData.get("projectId") || "");

    if (status) params.set("status", status);
    if (projectId) params.set("projectId", projectId);

    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  }

  function clearFilters() {
    router.push(pathname);
  }

  const hasFilters = Boolean(currentStatus || currentProjectId);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    applyFilters(formData);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-6 rounded-xl border border-slate-800 bg-slate-900/60 p-4"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
        <div className="flex-1">
          <Label htmlFor="filter-status">{statusLabel}</Label>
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
          <Label htmlFor="filter-project">Projeto</Label>
          <Select
            id="filter-project"
            name="projectId"
            defaultValue={currentProjectId}
            key={`project-${currentProjectId}`}
          >
            <option value="">Todos os projetos</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.codigo} — {p.nome}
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
      {hasFilters && (
        <p className="mt-3 text-xs text-slate-500">
          Filtros ativos:{" "}
          {[
            currentStatus &&
              statusOptions.find((o) => o.value === currentStatus)?.label,
            currentProjectId &&
              projects.find((p) => p.id === currentProjectId)?.codigo,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      )}
    </form>
  );
}
