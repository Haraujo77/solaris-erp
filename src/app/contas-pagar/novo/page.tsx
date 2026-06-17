import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { createPayable } from "@/lib/actions";
import { getProjectsForFilter, getSuppliers } from "@/lib/queries";
import { paymentMethodLabels } from "@/lib/labels";

export default async function NovaContaPagarPage() {
  const [projects, suppliers] = await Promise.all([getProjectsForFilter(), getSuppliers()]);

  return (
    <div>
      <PageHeader
        title="Nova Conta a Pagar"
        description="Lançar pagamento manual"
        actions={
          <Button variant="outline" asChild>
            <Link href="/contas-pagar">Voltar</Link>
          </Button>
        }
      />
      <Card className="max-w-2xl">
        <CardContent className="pt-6">
          <form action={createPayable} className="space-y-4">
            <div>
              <Label htmlFor="descricao">Descrição</Label>
              <Input id="descricao" name="descricao" required />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="projectId">Projeto</Label>
                <Select id="projectId" name="projectId" defaultValue="">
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
                <Select id="fornecedorId" name="fornecedorId" defaultValue="">
                  <option value="">—</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nome}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="valorBruto">Valor bruto (R$)</Label>
                <Input id="valorBruto" name="valorBruto" type="number" step="0.01" required />
              </div>
              <div>
                <Label htmlFor="descontos">Descontos (R$)</Label>
                <Input id="descontos" name="descontos" type="number" step="0.01" defaultValue="0" />
              </div>
              <div>
                <Label htmlFor="metodo">Método</Label>
                <Select id="metodo" name="metodo" defaultValue="PIX">
                  {Object.entries(paymentMethodLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="dataCompetencia">Competência</Label>
                <Input id="dataCompetencia" name="dataCompetencia" type="date" required />
              </div>
              <div>
                <Label htmlFor="dataVencimento">Vencimento</Label>
                <Input id="dataVencimento" name="dataVencimento" type="date" required />
              </div>
            </div>
            <Button type="submit">Salvar lançamento</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
