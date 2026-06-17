import { PageHeader } from "@/components/layout/page-header";
import { DataTable } from "@/components/financial/data-table";
import { Button } from "@/components/ui/button";
import { getSuppliers } from "@/lib/queries";
import { formatCpfCnpj, formatPhone } from "@/lib/format";
import { supplierTypeLabels } from "@/lib/labels";
import Link from "next/link";


export default async function FornecedoresPage() {
  const suppliers = await getSuppliers();

  return (
    <div>
      <PageHeader
        title="Fornecedores"
        description="Parceiros e fornecedores com prazos médios de pagamento"
        actions={
          <Button asChild>
            <Link href="/fornecedores/novo">Novo fornecedor</Link>
          </Button>
        }
      />

      <DataTable
        headers={["Nome", "Tipo", "CPF/CNPJ", "Telefone", "Prazo médio"]}
        rows={suppliers.map((s) => [
          s.nome,
          supplierTypeLabels[s.tipo],
          formatCpfCnpj(s.cpfCnpj),
          formatPhone(s.telefone),
          s.prazoMedioPagamento != null ? `${s.prazoMedioPagamento} dias` : "—",
        ])}
        rowLinks={suppliers.map((s) => `/fornecedores/${s.id}/editar`)}
      />
    </div>
  );
}
