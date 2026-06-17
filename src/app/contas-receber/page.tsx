import Link from "next/link";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { DataTable } from "@/components/financial/data-table";
import { MetricCard } from "@/components/financial/metric-card";
import { ListFilters } from "@/components/financial/list-filters";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getReceivables, getProjectsForFilter } from "@/lib/queries";
import { formatBRL, formatDate } from "@/lib/format";
import { receivableStatusLabels } from "@/lib/labels";
import type { ReceivableStatus } from "@/generated/prisma/client";


const statusOptions = Object.entries(receivableStatusLabels).map(
  ([value, label]) => ({ value, label })
);

function receivableStatusVariant(status: ReceivableStatus) {
  if (status === "RECEBIDA") return "success";
  if (status === "ATRASADA") return "danger";
  if (status === "PARCIALMENTE_RECEBIDA") return "info";
  if (status === "CANCELADA") return "default";
  return "warning";
}

export default async function ContasReceberPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; projectId?: string }>;
}) {
  const filters = await searchParams;
  const [receivables, projects] = await Promise.all([
    getReceivables(filters),
    getProjectsForFilter(),
  ]);
  const totalAberto = receivables
    .filter(
      (r) =>
        r.status === "ABERTA" ||
        r.status === "ATRASADA" ||
        r.status === "PARCIALMENTE_RECEBIDA"
    )
    .reduce((sum, r) => sum + (r.valorLiquido - r.valorRecebido), 0);

  return (
    <div>
      <PageHeader
        title="Contas a Receber"
        description="Recebimentos de clientes por projeto"
        actions={
          <Button asChild>
            <Link href="/contas-receber/novo">Novo lançamento</Link>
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
          variant="positive"
        />
        <MetricCard title="Lançamentos" value={String(receivables.length)} />
      </div>

      <DataTable
        headers={["Descrição", "Projeto", "Cliente", "Vencimento", "Valor", "Status"]}
        rows={receivables.map((r) => [
          r.descricao,
          r.project ? (
            <Link
              key={`proj-${r.id}`}
              href={`/projetos/${r.projectId}`}
              className="text-amber-400 hover:underline"
            >
              {r.project.codigo}
            </Link>
          ) : (
            "—"
          ),
          r.client?.nome ?? "—",
          formatDate(r.dataVencimento),
          formatBRL(r.valorLiquido),
          <Badge key={r.id} variant={receivableStatusVariant(r.status)}>
            {receivableStatusLabels[r.status]}
          </Badge>,
        ])}
        rowLinks={receivables.map((r) => `/contas-receber/${r.id}/editar`)}
        emptyMessage={
          filters.status || filters.projectId
            ? "Nenhum lançamento encontrado com esses filtros."
            : "Nenhuma conta a receber cadastrada."
        }
      />
    </div>
  );
}
