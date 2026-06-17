import { PageHeader } from "@/components/layout/page-header";
import { DataTable } from "@/components/financial/data-table";
import { MetricCard } from "@/components/financial/metric-card";
import { getCashFlowData } from "@/lib/queries";
import { formatBRL } from "@/lib/format";
import { CashFlowChart } from "@/components/financial/cash-flow-chart";


export default async function FluxoCaixaPage() {
  const { points, saldoInicial } = await getCashFlowData();
  const lastPoint = points[points.length - 1];

  return (
    <div>
      <PageHeader
        title="Fluxo de Caixa"
        description="Visão diária de entradas, saídas e saldo projetado vs realizado"
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <MetricCard title="Saldo inicial" value={formatBRL(saldoInicial)} />
        <MetricCard
          title="Saldo projetado (fim período)"
          value={formatBRL(lastPoint?.saldoProjetado ?? saldoInicial)}
        />
        <MetricCard
          title="Saldo real (fim período)"
          value={formatBRL(lastPoint?.saldoReal ?? saldoInicial)}
          variant="positive"
        />
      </div>

      <CashFlowChart data={points} />

      <div className="mt-6">
        <DataTable
          headers={["Data", "Entr. previstas", "Saíd. previstas", "Saldo proj.", "Entr. realiz.", "Saíd. realiz.", "Saldo real"]}
          rows={points
            .filter((_, i) => i % 7 === 0)
            .map((p) => [
              p.date,
              formatBRL(p.entradasPrevistas),
              formatBRL(p.saidasPrevistas),
              formatBRL(p.saldoProjetado),
              formatBRL(p.entradasRealizadas),
              formatBRL(p.saidasRealizadas),
              formatBRL(p.saldoReal),
            ])}
        />
      </div>
    </div>
  );
}
