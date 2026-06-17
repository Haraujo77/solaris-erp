import { PageHeader } from "@/components/layout/page-header";
import { DataTable } from "@/components/financial/data-table";
import { getProviders } from "@/lib/queries";
import { formatBRL } from "@/lib/format";
import { providerTypeLabels, contractTypeLabels } from "@/lib/labels";


export default async function PrestadoresPage() {
  const providers = await getProviders();

  return (
    <div>
      <PageHeader
        title="Prestadores de Serviço"
        description="Profissionais externos e valores padrão de contratação"
      />

      <DataTable
        headers={["Nome", "Tipo", "Contratação", "Valor padrão"]}
        rows={providers.map((p) => [
          p.nome,
          providerTypeLabels[p.tipo],
          contractTypeLabels[p.tipoContratacao],
          formatBRL(p.valorPadrao),
        ])}
      />
    </div>
  );
}
