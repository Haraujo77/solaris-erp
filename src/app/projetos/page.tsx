import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { DataTable } from "@/components/financial/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getProjectsList } from "@/lib/queries";
import { formatBRL } from "@/lib/format";
import {
  projectStatusLabels,
  projectTypeLabels,
  projectFinancialStatusLabels,
} from "@/lib/labels";


export default async function ProjetosPage() {
  const projects = await getProjectsList();

  return (
    <div>
      <PageHeader
        title="Projetos / Obras"
        description="Instalações solares com visão financeira completa"
        actions={<Button asChild><Link href="/projetos/novo">Novo projeto</Link></Button>}
      />

      <DataTable
        headers={[
          "Código",
          "Cliente",
          "Tipo",
          "Status",
          "Contratado",
          "Recebido",
          "Custo real",
          "Margem real",
          "Caixa líquido",
          "Status fin.",
        ]}
        rows={projects.map((p) => [
          <Link key={p.id} href={`/projetos/${p.id}`} className="font-medium text-amber-400 hover:underline">
            {p.codigo}
          </Link>,
          p.client.nome,
          projectTypeLabels[p.tipo],
          <Badge key="st">{projectStatusLabels[p.status]}</Badge>,
          formatBRL(p.valorContratado),
          formatBRL(p.metrics.receitaRecebida),
          formatBRL(p.metrics.custoReal),
          `${p.metrics.margemRealPct.toFixed(1)}%`,
          formatBRL(p.metrics.caixaLiquido),
          <Badge
            key="sf"
            variant={
              p.metrics.statusFinanceiro === "SAUDAVEL"
                ? "success"
                : p.metrics.statusFinanceiro === "ATENCAO"
                  ? "warning"
                  : "danger"
            }
          >
            {projectFinancialStatusLabels[p.metrics.statusFinanceiro]}
          </Badge>,
        ])}
      />
    </div>
  );
}
