import { PageHeader } from "@/components/layout/page-header";
import { DataTable } from "@/components/financial/data-table";
import { MetricCard } from "@/components/financial/metric-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getProLabore } from "@/lib/queries";
import { formatBRL, formatDate } from "@/lib/format";
import { proLaboreStatusLabels } from "@/lib/labels";
import type { ProLaboreStatus } from "@/generated/prisma/client";
import Link from "next/link";


function proLaboreStatusVariant(status: ProLaboreStatus) {
  if (status === "PAGA") return "success";
  if (status === "ATRASADA") return "danger";
  if (status === "CANCELADA") return "default";
  return "warning";
}

export default async function ProLaborePage() {
  const entries = await getProLabore();
  const total = entries.reduce((sum, e) => sum + e.valorLiquido, 0);

  return (
    <div>
      <PageHeader
        title="Pró-labore"
        description="Retiradas de sócios do mês corrente"
        actions={
          <Button asChild>
            <Link href="/pro-labore/novo">Novo lançamento</Link>
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <MetricCard title="Total pró-labore" value={formatBRL(total)} />
        <MetricCard title="Lançamentos" value={String(entries.length)} />
      </div>

      <DataTable
        headers={["Sócio", "Competência", "Valor líquido", "Vencimento", "Status"]}
        rows={entries.map((e) => [
          e.socio.nome,
          e.competencia,
          formatBRL(e.valorLiquido),
          formatDate(e.dataVencimento),
          <Badge key={e.id} variant={proLaboreStatusVariant(e.status)}>
            {proLaboreStatusLabels[e.status]}
          </Badge>,
        ])}
        rowLinks={entries.map((e) => `/pro-labore/${e.id}/editar`)}
      />
    </div>
  );
}
