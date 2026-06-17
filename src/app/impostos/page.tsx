import { PageHeader } from "@/components/layout/page-header";
import { DataTable } from "@/components/financial/data-table";
import { MetricCard } from "@/components/financial/metric-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getTaxes } from "@/lib/queries";
import { formatBRL, formatDate } from "@/lib/format";
import { taxTypeLabels, taxStatusLabels } from "@/lib/labels";
import type { TaxStatus } from "@/generated/prisma/client";
import Link from "next/link";


function taxStatusVariant(status: TaxStatus) {
  if (status === "PAGO") return "success";
  if (status === "ATRASADO") return "danger";
  if (status === "CANCELADO") return "default";
  return "warning";
}

export default async function ImpostosPage() {
  const taxes = await getTaxes();
  const totalAberto = taxes
    .filter((t) => t.status === "ABERTO" || t.status === "ATRASADO")
    .reduce((sum, t) => sum + t.valor, 0);

  return (
    <div>
      <PageHeader
        title="Impostos e Obrigações"
        description="Tributos e encargos com vencimentos e status de pagamento"
        actions={
          <Button asChild>
            <Link href="/impostos/novo">Nova obrigação</Link>
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <MetricCard title="Total em aberto" value={formatBRL(totalAberto)} variant="warning" />
        <MetricCard title="Obrigações" value={String(taxes.length)} />
      </div>

      <DataTable
        headers={["Tipo", "Competência", "Descrição", "Valor", "Vencimento", "Status"]}
        rows={taxes.map((t) => [
          taxTypeLabels[t.tipo],
          t.competencia,
          t.descricao,
          formatBRL(t.valor),
          formatDate(t.dataVencimento),
          <Badge key={t.id} variant={taxStatusVariant(t.status)}>
            {taxStatusLabels[t.status]}
          </Badge>,
        ])}
        rowLinks={taxes.map((t) => `/impostos/${t.id}/editar`)}
      />
    </div>
  );
}
