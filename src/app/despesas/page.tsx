import { PageHeader } from "@/components/layout/page-header";
import { DataTable } from "@/components/financial/data-table";
import { MetricCard } from "@/components/financial/metric-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getAdminExpenses } from "@/lib/queries";
import { formatBRL, formatDate } from "@/lib/format";
import { expenseCategoryLabels, expenseStatusLabels } from "@/lib/labels";
import type { ExpenseStatus } from "@/generated/prisma/client";
import Link from "next/link";


function expenseStatusVariant(status: ExpenseStatus) {
  if (status === "PAGA") return "success";
  if (status === "ATRASADA") return "danger";
  if (status === "CANCELADA") return "default";
  return "warning";
}

export default async function DespesasPage() {
  const expenses = await getAdminExpenses();
  const totalMes = expenses.reduce((sum, e) => sum + e.valor, 0);

  return (
    <div>
      <PageHeader
        title="Despesas Administrativas"
        description="Despesas fixas e variáveis da operação"
        actions={
          <Button asChild>
            <Link href="/despesas/novo">Nova despesa</Link>
          </Button>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <MetricCard title="Total listado" value={formatBRL(totalMes)} variant="negative" />
        <MetricCard
          title="Recorrentes"
          value={String(expenses.filter((e) => e.recorrente).length)}
        />
      </div>

      <DataTable
        headers={["Descrição", "Categoria", "Valor", "Recorrente", "Vencimento", "Status"]}
        rows={expenses.map((e) => [
          e.descricao,
          expenseCategoryLabels[e.categoria],
          formatBRL(e.valor),
          e.recorrente ? "Sim" : "Não",
          formatDate(e.dataVencimento),
          <Badge key={e.id} variant={expenseStatusVariant(e.status)}>
            {expenseStatusLabels[e.status]}
          </Badge>,
        ])}
        rowLinks={expenses.map((e) => `/despesas/${e.id}/editar`)}
      />
    </div>
  );
}
