import Link from "next/link";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { AuditInfo } from "@/components/audit/audit-info";
import { SavedBanner } from "@/components/ui/saved-banner";
import { updatePayable } from "@/lib/record-actions";
import {
  getCostCenters,
  getEmployees,
  getPayableById,
  getProjectsForFilter,
  getProviders,
  getSuppliers,
} from "@/lib/queries";
import { payableStatusLabels, paymentMethodLabels } from "@/lib/labels";

function toInputDate(date: Date | null | undefined) {
  if (!date) return "";
  return format(date, "yyyy-MM-dd");
}

export default async function EditarContaPagarPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { id } = await params;
  const { saved } = await searchParams;
  let payable;
  try {
    payable = await getPayableById(id);
  } catch {
    notFound();
  }

  const [projects, suppliers, employees, providers, costCenters] = await Promise.all([
    getProjectsForFilter(),
    getSuppliers(),
    getEmployees(),
    getProviders(),
    getCostCenters(),
  ]);

  return (
    <div>
      <PageHeader
        title="Editar Conta a Pagar"
        description={payable.descricao}
        actions={
          <Button variant="outline" asChild>
            <Link href="/contas-pagar">Voltar</Link>
          </Button>
        }
      />
      <SavedBanner show={saved === "1"} />
      <AuditInfo entityType="AccountsPayable" entityId={id} />
      <Card className="max-w-2xl">
        <CardContent className="pt-6">
          <form action={updatePayable} className="space-y-4">
            <input type="hidden" name="id" value={payable.id} />
            <div>
              <Label htmlFor="descricao">Descrição</Label>
              <Input id="descricao" name="descricao" required defaultValue={payable.descricao} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="projectId">Projeto</Label>
                <Select id="projectId" name="projectId" defaultValue={payable.projectId ?? ""}>
                  <option value="">—</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.codigo} — {p.nome}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="fornecedorId">Fornecedor</Label>
                <Select id="fornecedorId" name="fornecedorId" defaultValue={payable.fornecedorId ?? ""}>
                  <option value="">—</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nome}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="funcionarioId">Funcionário</Label>
                <Select id="funcionarioId" name="funcionarioId" defaultValue={payable.funcionarioId ?? ""}>
                  <option value="">—</option>
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.nome}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="prestadorId">Prestador</Label>
                <Select id="prestadorId" name="prestadorId" defaultValue={payable.prestadorId ?? ""}>
                  <option value="">—</option>
                  {providers.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nome}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="costCenterId">Centro de custo</Label>
              <Select id="costCenterId" name="costCenterId" defaultValue={payable.costCenterId ?? ""}>
                <option value="">—</option>
                {costCenters.map((cc) => (
                  <option key={cc.id} value={cc.id}>
                    {cc.codigo} — {cc.nome}
                  </option>
                ))}
              </Select>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="valorBruto">Valor bruto (R$)</Label>
                <Input
                  id="valorBruto"
                  name="valorBruto"
                  type="number"
                  step="0.01"
                  required
                  defaultValue={payable.valorBruto}
                />
              </div>
              <div>
                <Label htmlFor="descontos">Descontos (R$)</Label>
                <Input
                  id="descontos"
                  name="descontos"
                  type="number"
                  step="0.01"
                  defaultValue={payable.descontos}
                />
              </div>
              <div>
                <Label htmlFor="jurosMulta">Juros / multa (R$)</Label>
                <Input
                  id="jurosMulta"
                  name="jurosMulta"
                  type="number"
                  step="0.01"
                  defaultValue={payable.jurosMulta}
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="dataCompetencia">Competência</Label>
                <Input
                  id="dataCompetencia"
                  name="dataCompetencia"
                  type="date"
                  defaultValue={toInputDate(payable.dataCompetencia)}
                />
              </div>
              <div>
                <Label htmlFor="dataVencimento">Vencimento</Label>
                <Input
                  id="dataVencimento"
                  name="dataVencimento"
                  type="date"
                  required
                  defaultValue={toInputDate(payable.dataVencimento)}
                />
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select id="status" name="status" defaultValue={payable.status} required>
                  {Object.entries(payableStatusLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="metodoPagamento">Método de pagamento</Label>
              <Select id="metodoPagamento" name="metodoPagamento" defaultValue={payable.metodoPagamento ?? ""}>
                <option value="">—</option>
                {Object.entries(paymentMethodLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="observacoes">Observações</Label>
              <Textarea id="observacoes" name="observacoes" defaultValue={payable.observacoes ?? ""} />
            </div>
            <Button type="submit">Salvar alterações</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
