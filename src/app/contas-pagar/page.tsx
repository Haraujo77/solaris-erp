import Link from "next/link";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { DataTable } from "@/components/financial/data-table";
import { MetricCard } from "@/components/financial/metric-card";
import { ListFilters } from "@/components/financial/list-filters";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getPayables, getProjectsForFilter } from "@/lib/queries";
import { formatBRL, formatDate } from "@/lib/format";
import { payableStatusLabels } from "@/lib/labels";
import type { PayableStatus } from "@/generated/prisma/client";


const statusOptions = Object.entries(payableStatusLabels).map(
  ([value, label]) => ({ value, label })
);

function payableStatusVariant(status: PayableStatus) {
  if (status === "PAGA") return "success";
  if (status === "ATRASADA") return "danger";
  if (status === "PARCIALMENTE_PAGA") return "info";
  if (status === "CANCELADA") return "default";
  return "warning";
}

export default async function ContasPagarPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; projectId?: string }>;
}) {
  const filters = await searchParams;
  const [payables, projects] = await Promise.all([
    getPayables(filters),
    getProjectsForFilter(),
  ]);
  const totalAberto = payables
    .filter(
      (p) =>
        p.status === "ABERTA" ||
        p.status === "ATRASADA" ||
        p.status === "PARCIALMENTE_PAGA"
    )
    .reduce((sum, p) => sum + (p.valorLiquido - p.valorPago), 0);

  return (
    <div>
      <PageHeader
        title="Contas a Pagar"
        description="Pagamentos a fornecedores, folha e despesas de obra"
        actions={
          <Button asChild>
            <Link href="/contas-pagar/novo">Novo lançamento</Link>
          </Button>
        }
      />

      <Suspense fallback={null}>
        <ListFilters statusOptions={statusOptions} projects={projects} />
      </Suspense>

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <MetricCard
          title="Total em aberto"
          value={formatBRL(totalAberto)}
          variant="negative"
        />
        <MetricCard title="Lançamentos" value={String(payables.length)} />
      </div>

      <DataTable
        headers={["Descrição", "Projeto", "Fornecedor", "Vencimento", "Valor", "Status"]}
        rows={payables.map((p) => [
          p.descricao,
          p.project ? (
            <Link
              key={`proj-${p.id}`}
              href={`/projetos/${p.projectId}`}
              className="text-amber-400 hover:underline"
            >
              {p.project.codigo}
            </Link>
          ) : (
            "—"
          ),
          p.fornecedor?.nome ?? p.funcionario?.nome ?? p.prestador?.nome ?? "—",
          formatDate(p.dataVencimento),
          formatBRL(p.valorLiquido),
          <Badge key={p.id} variant={payableStatusVariant(p.status)}>
            {payableStatusLabels[p.status]}
          </Badge>,
        ])}
        rowLinks={payables.map((p) => `/contas-pagar/${p.id}/editar`)}
        emptyMessage={
          filters.status || filters.projectId
            ? "Nenhum lançamento encontrado com esses filtros."
            : "Nenhuma conta a pagar cadastrada."
        }
      />
    </div>
  );
}
