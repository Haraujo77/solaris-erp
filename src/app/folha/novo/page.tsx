import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { createPayrollEntry } from "@/lib/record-actions";
import { getBankAccounts, getEmployees } from "@/lib/queries";
import { payrollStatusLabels } from "@/lib/labels";

export default async function NovaFolhaPage() {
  const [employees, bankAccounts] = await Promise.all([getEmployees(), getBankAccounts()]);

  return (
    <div>
      <PageHeader
        title="Novo Lançamento de Folha"
        description="Registrar folha de pagamento"
        actions={
          <Button variant="outline" asChild>
            <Link href="/folha">Voltar</Link>
          </Button>
        }
      />
      <Card className="max-w-2xl">
        <CardContent className="pt-6">
          <form action={createPayrollEntry} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="funcionarioId">Funcionário</Label>
                <Select id="funcionarioId" name="funcionarioId" required defaultValue="">
                  <option value="" disabled>
                    Selecione
                  </option>
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.nome}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="competencia">Competência</Label>
                <Input id="competencia" name="competencia" required placeholder="2026-06" />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="salarioBruto">Salário bruto (R$)</Label>
                <Input id="salarioBruto" name="salarioBruto" type="number" step="0.01" defaultValue="0" />
              </div>
              <div>
                <Label htmlFor="adicionais">Adicionais (R$)</Label>
                <Input id="adicionais" name="adicionais" type="number" step="0.01" defaultValue="0" />
              </div>
              <div>
                <Label htmlFor="horasExtras">Horas extras (R$)</Label>
                <Input id="horasExtras" name="horasExtras" type="number" step="0.01" defaultValue="0" />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="bonus">Bônus (R$)</Label>
                <Input id="bonus" name="bonus" type="number" step="0.01" defaultValue="0" />
              </div>
              <div>
                <Label htmlFor="comissao">Comissão (R$)</Label>
                <Input id="comissao" name="comissao" type="number" step="0.01" defaultValue="0" />
              </div>
              <div>
                <Label htmlFor="beneficios">Benefícios (R$)</Label>
                <Input id="beneficios" name="beneficios" type="number" step="0.01" defaultValue="0" />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="descontos">Descontos (R$)</Label>
                <Input id="descontos" name="descontos" type="number" step="0.01" defaultValue="0" />
              </div>
              <div>
                <Label htmlFor="adiantamentos">Adiantamentos (R$)</Label>
                <Input id="adiantamentos" name="adiantamentos" type="number" step="0.01" defaultValue="0" />
              </div>
              <div>
                <Label htmlFor="inssPrevisto">INSS previsto (R$)</Label>
                <Input id="inssPrevisto" name="inssPrevisto" type="number" step="0.01" defaultValue="0" />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="fgtsPrevisto">FGTS previsto (R$)</Label>
                <Input id="fgtsPrevisto" name="fgtsPrevisto" type="number" step="0.01" defaultValue="0" />
              </div>
              <div>
                <Label htmlFor="outrosEncargos">Outros encargos (R$)</Label>
                <Input id="outrosEncargos" name="outrosEncargos" type="number" step="0.01" defaultValue="0" />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="dataVencimento">Vencimento</Label>
                <Input id="dataVencimento" name="dataVencimento" type="date" required />
              </div>
              <div>
                <Label htmlFor="dataPagamento">Pagamento</Label>
                <Input id="dataPagamento" name="dataPagamento" type="date" />
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select id="status" name="status" defaultValue="ABERTA" required>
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
              <Select id="contaBancariaId" name="contaBancariaId" defaultValue="">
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
              <Textarea id="observacoes" name="observacoes" />
            </div>
            <Button type="submit">Salvar lançamento</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
