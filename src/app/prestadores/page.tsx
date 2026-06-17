import { PageHeader } from "@/components/layout/page-header";
import { DataTable } from "@/components/financial/data-table";
import { Button } from "@/components/ui/button";
import { getProviders } from "@/lib/queries";
import { formatBRL } from "@/lib/format";
import { providerTypeLabels, contractTypeLabels } from "@/lib/labels";
import Link from "next/link";


export default async function PrestadoresPage() {
  const providers = await getProviders();

  return (
    <div>
      <PageHeader
        title="Prestadores de Serviço"
        description="Profissionais externos e valores padrão de contratação"
        actions={
          <Button asChild>
            <Link href="/prestadores/novo">Novo prestador</Link>
          </Button>
        }
      />

      <DataTable
        headers={["Nome", "Tipo", "Contratação", "Valor padrão"]}
        rows={providers.map((p) => [
          p.nome,
          providerTypeLabels[p.tipo],
          contractTypeLabels[p.tipoContratacao],
          formatBRL(p.valorPadrao),
        ])}
        rowLinks={providers.map((p) => `/prestadores/${p.id}/editar`)}
      />
    </div>
  );
}
