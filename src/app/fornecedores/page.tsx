import { PageHeader } from "@/components/layout/page-header";
import { DataTable } from "@/components/financial/data-table";
import { getSuppliers } from "@/lib/queries";
import { formatCpfCnpj, formatPhone } from "@/lib/format";
import { supplierTypeLabels } from "@/lib/labels";


export default async function FornecedoresPage() {
  const suppliers = await getSuppliers();

  return (
    <div>
      <PageHeader
        title="Fornecedores"
        description="Parceiros e fornecedores com prazos médios de pagamento"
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
      />
    </div>
  );
}
