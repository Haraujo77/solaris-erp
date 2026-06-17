import Link from "next/link";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { AuditInfo } from "@/components/audit/audit-info";
import { SavedBanner } from "@/components/ui/saved-banner";
import { updatePayrollEntry } from "@/lib/record-actions";
import { getBankAccounts, getEmployees, getPayrollById } from "@/lib/queries";
import { payrollStatusLabels } from "@/lib/labels";

function toInputDate(date: Date | null | undefined) {
  if (!date) return "";
  return format(date, "yyyy-MM-dd");
}

export default async function EditarFolhaPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { id } = await params;
  const { saved } = await searchParams;
  let entry;
  try {
    entry = await getPayrollById(id);
  } catch {
    notFound();
  }

  const [employees, bankAccounts] = await Promise.all([getEmployees(), getBankAccounts()]);

  return (
    <div>
      <PageHeader
        title={`Editar Folha — ${entry.funcionario.nome}`}
        description={`Competência ${entry.competencia}`}
        actions={
          <Button variant="outline" asChild>
            <Link href="/folha">Voltar</Link>
          </Button>
        }
      />
      <SavedBanner show={saved === "1"} />
      <AuditInfo entityType="PayrollEntry" entityId={id} />
      <Card className="max-w-2xl">
        <CardContent className="pt-6">
          <form action={updatePayrollEntry} className="space-y-4">
            <input type="hidden" name="id" value={entry.id} />
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="funcionarioId">Funcionário</Label>
                <Select id="funcionarioId" name="funcionarioId" required defaultValue={entry.funcionarioId}>
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.nome}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="competencia">Competência</Label>
                <Input id="competencia" name="competencia" required defaultValue={entry.competencia} />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="salarioBruto">Salário bruto (R$)</Label>
                <Input id="salarioBruto" name="salarioBruto" type="number" step="0.01" defaultValue={entry.salarioBruto} />
              </div>
              <div>
                <Label htmlFor="adicionais">Adicionais (R$)</Label>
                <Input id="adicionais" name="adicionais" type="number" step="0.01" defaultValue={entry.adicionais} />
              </div>
              <div>
                <Label htmlFor="horasExtras">Horas extras (R$)</Label>
                <Input id="horasExtras" name="horasExtras" type="number" step="0.01" defaultValue={entry.horasExtras} />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="bonus">Bônus (R$)</Label>
                <Input id="bonus" name="bonus" type="number" step="0.01" defaultValue={entry.bonus} />
              </div>
              <div>
                <Label htmlFor="comissao">Comissão (R$)</Label>
                <Input id="comissao" name="comissao" type="number" step="0.01" defaultValue={entry.comissao} />
              </div>
              <div>
                <Label htmlFor="beneficios">Benefícios (R$)</Label>
                <Input id="beneficios" name="beneficios" type="number" step="0.01" defaultValue={entry.beneficios} />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="descontos">Descontos (R$)</Label>
                <Input id="descontos" name="descontos" type="number" step="0.01" defaultValue={entry.descontos} />
              </div>
              <div>
                <Label htmlFor="adiantamentos">Adiantamentos (R$)</Label>
                <Input id="adiantamentos" name="adiantamentos" type="number" step="0.01" defaultValue={entry.adiantamentos} />
              </div>
              <div>
                <Label htmlFor="inssPrevisto">INSS previsto (R$)</Label>
                <Input id="inssPrevisto" name="inssPrevisto" type="number" step="0.01" defaultValue={entry.inssPrevisto} />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="fgtsPrevisto">FGTS previsto (R$)</Label>
                <Input id="fgtsPrevisto" name="fgtsPrevisto" type="number" step="0.01" defaultValue={entry.fgtsPrevisto} />
              </div>
              <div>
                <Label htmlFor="outrosEncargos">Outros encargos (R$)</Label>
                <Input id="outrosEncargos" name="outrosEncargos" type="number" step="0.01" defaultValue={entry.outrosEncargos} />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="dataVencimento">Vencimento</Label>
                <Input
                  id="dataVencimento"
                  name="dataVencimento"
                  type="date"
                  required
                  defaultValue={toInputDate(entry.dataVencimento)}
                />
              </div>
              <div>
                <Label htmlFor="dataPagamento">Pagamento</Label>
                <Input
                  id="dataPagamento"
                  name="dataPagamento"
                  type="date"
                  defaultValue={toInputDate(entry.dataPagamento)}
                />
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select id="status" name="status" defaultValue={entry.status} required>
                  {Object.entries(payrollStatusLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="contaBancariaId">Conta bancária</Label>
              <Select id="contaBancariaId" name="contaBancariaId" defaultValue={entry.contaBancariaId ?? ""}>
                <option value="">—</option>
                {bankAccounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.nome}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="observacoes">Observações</Label>
              <Textarea id="observacoes" name="observacoes" defaultValue={entry.observacoes ?? ""} />
            </div>
            <Button type="submit">Salvar alterações</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
