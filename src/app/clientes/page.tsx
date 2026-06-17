import { PageHeader } from "@/components/layout/page-header";
import { DataTable } from "@/components/financial/data-table";
import { Button } from "@/components/ui/button";
import { getClients } from "@/lib/queries";
import { formatCpfCnpj } from "@/lib/format";
import type { PersonType } from "@/generated/prisma/client";
import Link from "next/link";


const personTypeLabels: Record<PersonType, string> = {
  PF: "Pessoa física",
  PJ: "Pessoa jurídica",
};

export default async function ClientesPage() {
  const clients = await getClients();

  return (
    <div>
      <PageHeader
        title="Clientes"
        description="Cadastro de clientes e quantidade de projetos vinculados"
        actions={<Button asChild><Link href="/clientes/novo">Novo cliente</Link></Button>}
      />

      <DataTable
        headers={["Nome", "Tipo", "CPF/CNPJ", "Cidade", "Qtd. projetos"]}
        rows={clients.map((c) => [
          c.nome,
          personTypeLabels[c.tipo],
          formatCpfCnpj(c.cpfCnpj),
          c.cidade ?? "—",
          String(c._count.projects),
        ])}
        rowLinks={clients.map((c) => `/clientes/${c.id}/editar`)}
      />
    </div>
  );
}
