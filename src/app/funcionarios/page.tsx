import { PageHeader } from "@/components/layout/page-header";
import { DataTable } from "@/components/financial/data-table";
import { Badge } from "@/components/ui/badge";
import { getEmployees } from "@/lib/queries";
import { formatBRL } from "@/lib/format";
import { employmentTypeLabels, employeeStatusLabels } from "@/lib/labels";
import type { EmployeeStatus } from "@/generated/prisma/client";


function employeeStatusVariant(status: EmployeeStatus) {
  if (status === "ATIVO") return "success";
  if (status === "AFASTADO") return "warning";
  return "default";
}

export default async function FuncionariosPage() {
  const employees = await getEmployees();

  return (
    <div>
      <PageHeader
        title="Funcionários"
        description="Equipe interna com vínculo, remuneração e status"
      />

      <DataTable
        headers={["Nome", "Cargo", "Vínculo", "Salário base", "Status"]}
        rows={employees.map((e) => [
          e.nome,
          e.cargo ?? "—",
          employmentTypeLabels[e.tipoVinculo],
          formatBRL(e.salarioBase),
          <Badge key={e.id} variant={employeeStatusVariant(e.status)}>
            {employeeStatusLabels[e.status]}
          </Badge>,
        ])}
      />
    </div>
  );
}
