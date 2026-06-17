import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { createEmployee } from "@/lib/master-data-actions";
import { getCostCenters } from "@/lib/queries";
import { employmentTypeLabels, employeeStatusLabels } from "@/lib/labels";

export default async function NovoFuncionarioPage() {
  const costCenters = await getCostCenters();

  return (
    <div>
      <PageHeader
        title="Novo Funcionário"
        description="Cadastrar colaborador da equipe interna"
        actions={
          <Button variant="outline" asChild>
            <Link href="/funcionarios">Voltar</Link>
          </Button>
        }
      />
      <Card className="max-w-2xl">
        <CardContent className="pt-6">
          <form action={createEmployee} className="space-y-4">
            <div>
              <Label htmlFor="nome">Nome</Label>
              <Input id="nome" name="nome" required />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="cpf">CPF</Label>
                <Input id="cpf" name="cpf" placeholder="000.000.000-00" />
              </div>
              <div>
                <Label htmlFor="cargo">Cargo</Label>
                <Input id="cargo" name="cargo" />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="tipoVinculo">Vínculo</Label>
                <Select id="tipoVinculo" name="tipoVinculo" defaultValue="CLT" required>
                  {Object.entries(employmentTypeLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select id="status" name="status" defaultValue="ATIVO" required>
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
                <Input id="salarioBase" name="salarioBase" type="number" step="0.01" defaultValue="0" />
              </div>
              <div>
                <Label htmlFor="valorDiario">Valor diário (R$)</Label>
                <Input id="valorDiario" name="valorDiario" type="number" step="0.01" />
              </div>
              <div>
                <Label htmlFor="valorHora">Valor hora (R$)</Label>
                <Input id="valorHora" name="valorHora" type="number" step="0.01" />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="costCenterId">Centro de custo</Label>
                <Select id="costCenterId" name="costCenterId" defaultValue="">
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
                <Input id="dataAdmissao" name="dataAdmissao" type="date" />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="email">E-mail</Label>
                <Input id="email" name="email" type="email" />
              </div>
              <div>
                <Label htmlFor="telefone">Telefone</Label>
                <Input id="telefone" name="telefone" />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="pix">PIX</Label>
                <Input id="pix" name="pix" />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="banco">Banco</Label>
                <Input id="banco" name="banco" />
              </div>
              <div>
                <Label htmlFor="agencia">Agência</Label>
                <Input id="agencia" name="agencia" />
              </div>
              <div>
                <Label htmlFor="conta">Conta</Label>
                <Input id="conta" name="conta" />
              </div>
            </div>
            <div>
              <Label htmlFor="observacoes">Observações</Label>
              <Textarea id="observacoes" name="observacoes" />
            </div>
            <Button type="submit">Salvar funcionário</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
