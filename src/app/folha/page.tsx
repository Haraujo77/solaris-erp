import { PageHeader } from "@/components/layout/page-header";
import { DataTable } from "@/components/financial/data-table";
import { MetricCard } from "@/components/financial/metric-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getPayroll } from "@/lib/queries";
import { formatBRL, formatDate } from "@/lib/format";
import { payrollStatusLabels } from "@/lib/labels";
import type { PayrollStatus } from "@/generated/prisma/client";
import Link from "next/link";


function payrollStatusVariant(status: PayrollStatus) {
  if (status === "PAGA") return "success";
  if (status === "ATRASADA") return "danger";
  if (status === "CANCELADA") return "default";
  return "warning";
}

export default async function FolhaPage() {
  const payroll = await getPayroll();
  const totalFolha = payroll.reduce((sum, p) => sum + p.valorLiquido, 0);

  return (
    <div>
      <PageHeader
        title="Folha de Pagamento"
        description="Lançamentos da folha do mês corrente"
        actions={
          <Button asChild>
            <Link href="/folha/novo">Novo lançamento</Link>
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <MetricCard title="Total da folha" value={formatBRL(totalFolha)} />
        <MetricCard title="Lançamentos" value={String(payroll.length)} />
        <MetricCard
          title="Pendentes"
          value={String(payroll.filter((p) => p.status === "ABERTA" || p.status === "ATRASADA").length)}
          variant="warning"
        />
      </div>

      <DataTable
        headers={["Funcionário", "Competência", "Valor líquido", "Vencimento", "Status"]}
        rows={payroll.map((p) => [
          p.funcionario.nome,
          p.competencia,
          formatBRL(p.valorLiquido),
          formatDate(p.dataVencimento),
          <Badge key={p.id} variant={payrollStatusVariant(p.status)}>
            {payrollStatusLabels[p.status]}
          </Badge>,
        ])}
        rowLinks={payroll.map((p) => `/folha/${p.id}/editar`)}
      />
    </div>
  );
}
