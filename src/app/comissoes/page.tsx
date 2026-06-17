import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { DataTable } from "@/components/financial/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getCommissions } from "@/lib/queries";
import { formatBRL } from "@/lib/format";
import { commissionStatusLabels } from "@/lib/labels";
import type { CommissionStatus } from "@/generated/prisma/client";


function commissionStatusVariant(status: CommissionStatus) {
  if (status === "PAGA") return "success";
  if (status === "LIBERADA") return "info";
  if (status === "CANCELADA") return "default";
  return "warning";
}

export default async function ComissoesPage() {
  const commissions = await getCommissions();

  return (
    <div>
      <PageHeader
        title="Comissões"
        description="Comissões vinculadas a projetos e profissionais"
        actions={
          <Button asChild>
            <Link href="/comissoes/novo">Nova comissão</Link>
          </Button>
        }
      />

      <DataTable
        headers={["Projeto", "Valor", "Status"]}
        rows={commissions.map((c) => [
          <Link
            key={`proj-${c.id}`}
            href={`/projetos/${c.projectId}`}
            className="font-medium text-amber-400 hover:underline"
          >
            {c.project.codigo}
          </Link>,
          formatBRL(c.valor),
          <Badge key={c.id} variant={commissionStatusVariant(c.status)}>
            {commissionStatusLabels[c.status]}
          </Badge>,
        ])}
        rowLinks={commissions.map((c) => `/comissoes/${c.id}/editar`)}
      />
    </div>
  );
}
