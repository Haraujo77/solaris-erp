import Link from "next/link";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { DataTable } from "@/components/financial/data-table";
import { BudgetListFilters } from "@/components/financial/budget-list-filters";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getBudgetsList, getClients } from "@/lib/queries";
import { formatBRL, formatDate } from "@/lib/format";
import {
  budgetStatusLabels,
  budgetStatusVariant,
} from "@/lib/budget-quote-labels";
import { projectTypeLabels } from "@/lib/labels";
import type { BudgetStatus } from "@/generated/prisma/client";


const statusOptions = Object.entries(budgetStatusLabels).map(([value, label]) => ({
  value,
  label,
}));

export default async function OrcamentosPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; clientId?: string }>;
}) {
  const params = await searchParams;
  const [budgets, clients] = await Promise.all([
    getBudgetsList({ status: params.status, clientId: params.clientId }),
    getClients(),
  ]);

  return (
    <div>
      <PageHeader
        title="Orçamentos"
        description="Propostas comerciais e técnicas para instalações solares"
        actions={
          <Button asChild>
            <Link href="/orcamentos/novo">Novo orçamento</Link>
          </Button>
        }
      />

      <Suspense fallback={null}>
        <BudgetListFilters
          statusOptions={statusOptions}
          clients={clients.map((c) => ({ id: c.id, nome: c.nome }))}
        />
      </Suspense>

      <DataTable
        headers={[
          "Código",
          "Título",
          "Cliente",
          "Tipo",
          "Status",
          "Potência",
          "Valor total",
          "Validade",
          "Projeto",
        ]}
        rows={budgets.map((b) => [
          <Link
            key={b.id}
            href={`/orcamentos/${b.id}`}
            className="font-medium text-amber-400 hover:underline"
          >
            {b.codigo}
          </Link>,
          b.titulo,
          b.client.nome,
          projectTypeLabels[b.tipoInstalacao],
          <Badge key="st" variant={budgetStatusVariant(b.status)}>
            {budgetStatusLabels[b.status as BudgetStatus]}
          </Badge>,
          b.potenciaKwp ? `${b.potenciaKwp.toFixed(1)} kWp` : "—",
          formatBRL(b.valorTotal),
          formatDate(b.validade),
          b.project ? (
            <Link
              key="pj"
              href={`/projetos/${b.project.id}`}
              className="text-sky-400 hover:underline"
            >
              {b.project.codigo}
            </Link>
          ) : (
            "—"
          ),
        ])}
        emptyMessage="Nenhum orçamento cadastrado."
      />
    </div>
  );
}
