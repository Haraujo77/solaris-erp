import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { MetricCard } from "@/components/financial/metric-card";
import { DataTable } from "@/components/financial/data-table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getDashboardData } from "@/lib/queries";
import { formatBRL, formatDate } from "@/lib/format";
import {
  projectStatusLabels,
  projectFinancialStatusLabels,
  payableStatusLabels,
  receivableStatusLabels,
} from "@/lib/labels";


export default async function DashboardPage() {
  const { metrics, projectsWithMetrics, overduePayables, overdueReceivables } =
    await getDashboardData();

  const criticalProjects = projectsWithMetrics.filter(
    (p) =>
      p.metrics.statusFinanceiro === "CRITICO" ||
      p.metrics.statusFinanceiro === "CAIXA_PRESSIONADO" ||
      p.metrics.statusFinanceiro === "INADIMPLENTE"
  );

  return (
    <div>
      <PageHeader
        title="Dashboard Financeiro"
        description="Visão geral do caixa, resultados e saúde dos projetos solares"
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard title="Saldo em caixa/bancos" value={formatBRL(metrics.saldoAtual)} />
        <MetricCard
          title="Entradas previstas (mês)"
          value={formatBRL(metrics.entradasPrevistasMes)}
          variant="positive"
        />
        <MetricCard
          title="Saídas previstas (mês)"
          value={formatBRL(metrics.saidasPrevistasMes)}
          variant="negative"
        />
        <MetricCard
          title="Resultado projetado"
          value={formatBRL(metrics.resultadoProjetado)}
          variant={metrics.resultadoProjetado >= 0 ? "positive" : "negative"}
        />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Entradas realizadas"
          value={formatBRL(metrics.entradasRealizadasMes)}
          variant="positive"
        />
        <MetricCard
          title="Saídas realizadas"
          value={formatBRL(metrics.saidasRealizadasMes)}
          variant="negative"
        />
        <MetricCard
          title="Resultado realizado"
          value={formatBRL(metrics.resultadoRealizado)}
          variant={metrics.resultadoRealizado >= 0 ? "positive" : "negative"}
        />
        <MetricCard
          title="Contas vencidas"
          value={formatBRL(metrics.contasVencidas)}
          variant="warning"
        />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard title="A receber em aberto" value={formatBRL(metrics.contasReceberAberto)} />
        <MetricCard title="A pagar em aberto" value={formatBRL(metrics.contasPagarAberto)} />
        <MetricCard title="Folha do mês" value={formatBRL(metrics.folhaMes)} />
        <MetricCard title="Impostos do mês" value={formatBRL(metrics.impostosMes)} />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard title="Despesas administrativas" value={formatBRL(metrics.despesasAdminMes)} />
        <MetricCard
          title="Margem média projetos"
          value={`${metrics.margemMediaProjetos.toFixed(1)}%`}
          variant={metrics.margemMediaProjetos >= 20 ? "positive" : "warning"}
        />
        <MetricCard
          title="Projetos margem negativa"
          value={String(metrics.projetosMargemNegativa)}
          variant={metrics.projetosMargemNegativa > 0 ? "negative" : "positive"}
        />
        <MetricCard title="Caixa projetado 30 dias" value={formatBRL(metrics.fluxo30)} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Projetos em atenção</CardTitle>
          </CardHeader>
          <CardContent>
            <DataTable
              headers={["Projeto", "Cliente", "Margem", "Status"]}
              rows={criticalProjects.map((p) => [
                <Link key={p.id} href={`/projetos/${p.id}`} className="text-amber-400 hover:underline">
                  {p.codigo}
                </Link>,
                p.client.nome,
                `${p.metrics.margemRealPct.toFixed(1)}%`,
                <Badge
                  key="status"
                  variant={
                    p.metrics.statusFinanceiro === "CRITICO"
                      ? "danger"
                      : p.metrics.statusFinanceiro === "INADIMPLENTE"
                        ? "danger"
                        : "warning"
                  }
                >
                  {projectFinancialStatusLabels[p.metrics.statusFinanceiro]}
                </Badge>,
              ])}
              emptyMessage="Nenhum projeto crítico no momento."
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Fluxo de caixa projetado</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between rounded-lg bg-slate-800/50 px-4 py-3">
              <span className="text-slate-400">30 dias</span>
              <span className="font-semibold tabular-nums">{formatBRL(metrics.fluxo30)}</span>
            </div>
            <div className="flex justify-between rounded-lg bg-slate-800/50 px-4 py-3">
              <span className="text-slate-400">60 dias</span>
              <span className="font-semibold tabular-nums">{formatBRL(metrics.fluxo60)}</span>
            </div>
            <div className="flex justify-between rounded-lg bg-slate-800/50 px-4 py-3">
              <span className="text-slate-400">90 dias</span>
              <span className="font-semibold tabular-nums">{formatBRL(metrics.fluxo90)}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Contas a receber vencidas</CardTitle>
          </CardHeader>
          <CardContent>
            <DataTable
              headers={["Descrição", "Vencimento", "Valor", "Status"]}
              rows={overdueReceivables.map((r) => [
                r.descricao,
                formatDate(r.dataVencimento),
                formatBRL(r.valorLiquido - r.valorRecebido),
                <Badge key="s" variant="danger">{receivableStatusLabels[r.status]}</Badge>,
              ])}
              emptyMessage="Nenhuma conta a receber vencida."
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Contas a pagar vencidas</CardTitle>
          </CardHeader>
          <CardContent>
            <DataTable
              headers={["Descrição", "Vencimento", "Valor", "Status"]}
              rows={overduePayables.map((p) => [
                p.descricao,
                formatDate(p.dataVencimento),
                formatBRL(p.valorLiquido - p.valorPago),
                <Badge key="s" variant="danger">{payableStatusLabels[p.status]}</Badge>,
              ])}
              emptyMessage="Nenhuma conta a pagar vencida."
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
