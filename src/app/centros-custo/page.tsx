import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { DataTable } from "@/components/financial/data-table";
import { Button } from "@/components/ui/button";
import { getCostCenters } from "@/lib/queries";


export default async function CentrosCustoPage() {
  const costCenters = await getCostCenters();

  return (
    <div>
      <PageHeader
        title="Centros de Custo"
        description="Estrutura de centros de custo e vínculos com projetos"
        actions={
          <Button asChild>
            <Link href="/centros-custo/novo">Novo centro de custo</Link>
          </Button>
        }
      />

      <DataTable
        headers={["Código", "Nome", "Projeto", "Contas a pagar", "Movimentos"]}
        rows={costCenters.map((cc) => [
          cc.codigo,
          cc.nome,
          cc.project ? (
            <Link
              key={`proj-${cc.id}`}
              href={`/projetos/${cc.projectId}`}
              className="text-amber-400 hover:underline"
            >
              {cc.project.codigo}
            </Link>
          ) : (
            "—"
          ),
          String(cc._count.payables),
          String(cc._count.movements),
        ])}
        rowLinks={costCenters.map((cc) => `/centros-custo/${cc.id}/editar`)}
      />
    </div>
  );
}
