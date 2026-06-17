import Link from "next/link";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { AuditInfo } from "@/components/audit/audit-info";
import { SavedBanner } from "@/components/ui/saved-banner";
import { updateEmployee } from "@/lib/master-data-actions";
import { getCostCenters, getEmployeeById } from "@/lib/queries";
import { employmentTypeLabels, employeeStatusLabels } from "@/lib/labels";

function toInputDate(date: Date | null | undefined) {
  if (!date) return "";
  return format(date, "yyyy-MM-dd");
}

export default async function EditarFuncionarioPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { id } = await params;
  const { saved } = await searchParams;
  let employee;
  try {
    employee = await getEmployeeById(id);
  } catch {
    notFound();
  }
  const costCenters = await getCostCenters();

  return (
    <div>
      <PageHeader
        title={`Editar — ${employee.nome}`}
        description="Atualizar dados do funcionário"
        actions={
          <Button variant="outline" asChild>
            <Link href="/funcionarios">Voltar</Link>
          </Button>
        }
      />
      <SavedBanner show={saved === "1"} />
      <AuditInfo entityType="Employee" entityId={id} />
      <Card className="max-w-2xl">
        <CardContent className="pt-6">
          <form action={updateEmployee} className="space-y-4">
            <input type="hidden" name="id" value={employee.id} />
            <div>
              <Label htmlFor="nome">Nome</Label>
              <Input id="nome" name="nome" required defaultValue={employee.nome} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="cpf">CPF</Label>
                <Input id="cpf" name="cpf" defaultValue={employee.cpf ?? ""} />
              </div>
              <div>
                <Label htmlFor="cargo">Cargo</Label>
                <Input id="cargo" name="cargo" defaultValue={employee.cargo ?? ""} />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="tipoVinculo">Vínculo</Label>
                <Select id="tipoVinculo" name="tipoVinculo" defaultValue={employee.tipoVinculo} required>
                  {Object.entries(employmentTypeLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select id="status" name="status" defaultValue={employee.status} required>
                  {Object.entries(employeeStatusLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="salarioBase">Salário base (R$)</Label>
                <Input
                  id="salarioBase"
                  name="salarioBase"
                  type="number"
                  step="0.01"
                  defaultValue={employee.salarioBase}
                />
              </div>
              <div>
                <Label htmlFor="valorDiario">Valor diário (R$)</Label>
                <Input
                  id="valorDiario"
                  name="valorDiario"
                  type="number"
                  step="0.01"
                  defaultValue={employee.valorDiario ?? ""}
                />
              </div>
              <div>
                <Label htmlFor="valorHora">Valor hora (R$)</Label>
                <Input
                  id="valorHora"
                  name="valorHora"
                  type="number"
                  step="0.01"
                  defaultValue={employee.valorHora ?? ""}
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="costCenterId">Centro de custo</Label>
                <Select id="costCenterId" name="costCenterId" defaultValue={employee.costCenterId ?? ""}>
                  <option value="">—</option>
                  {costCenters.map((cc) => (
                    <option key={cc.id} value={cc.id}>
                      {cc.codigo} — {cc.nome}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="dataAdmissao">Data de admissão</Label>
                <Input
                  id="dataAdmissao"
                  name="dataAdmissao"
                  type="date"
                  defaultValue={toInputDate(employee.dataAdmissao)}
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="email">E-mail</Label>
                <Input id="email" name="email" type="email" defaultValue={employee.email ?? ""} />
              </div>
              <div>
                <Label htmlFor="telefone">Telefone</Label>
                <Input id="telefone" name="telefone" defaultValue={employee.telefone ?? ""} />
              </div>
            </div>
            <div>
              <Label htmlFor="pix">PIX</Label>
              <Input id="pix" name="pix" defaultValue={employee.pix ?? ""} />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="banco">Banco</Label>
                <Input id="banco" name="banco" defaultValue={employee.banco ?? ""} />
              </div>
              <div>
                <Label htmlFor="agencia">Agência</Label>
                <Input id="agencia" name="agencia" defaultValue={employee.agencia ?? ""} />
              </div>
              <div>
                <Label htmlFor="conta">Conta</Label>
                <Input id="conta" name="conta" defaultValue={employee.conta ?? ""} />
              </div>
            </div>
            <div>
              <Label htmlFor="observacoes">Observações</Label>
              <Textarea id="observacoes" name="observacoes" defaultValue={employee.observacoes ?? ""} />
            </div>
            <Button type="submit">Salvar alterações</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
