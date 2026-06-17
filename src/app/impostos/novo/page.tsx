import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { createTaxEntry } from "@/lib/record-actions";
import { getCostCenters, getProjectsForFilter } from "@/lib/queries";
import { taxStatusLabels, taxTypeLabels } from "@/lib/labels";

export default async function NovoImpostoPage() {
  const [projects, costCenters] = await Promise.all([getProjectsForFilter(), getCostCenters()]);

  return (
    <div>
      <PageHeader
        title="Nova Obrigação Fiscal"
        description="Registrar imposto ou encargo"
        actions={
          <Button variant="outline" asChild>
            <Link href="/impostos">Voltar</Link>
          </Button>
        }
      />
      <Card className="max-w-2xl">
        <CardContent className="pt-6">
          <form action={createTaxEntry} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="tipo">Tipo</Label>
                <Select id="tipo" name="tipo" defaultValue="OUTRO" required>
                  {Object.entries(taxTypeLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="competencia">Competência</Label>
                <Input id="competencia" name="competencia" required placeholder="2026-06" />
              </div>
            </div>
            <div>
              <Label htmlFor="descricao">Descrição</Label>
              <Input id="descricao" name="descricao" required />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="baseCalculo">Base de cálculo (R$)</Label>
                <Input id="baseCalculo" name="baseCalculo" type="number" step="0.01" />
              </div>
              <div>
                <Label htmlFor="aliquota">Alíquota (%)</Label>
                <Input id="aliquota" name="aliquota" type="number" step="0.01" />
              </div>
              <div>
                <Label htmlFor="valor">Valor (R$)</Label>
                <Input id="valor" name="valor" type="number" step="0.01" defaultValue="0" />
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
                <Select id="status" name="status" defaultValue="ABERTO" required>
                  {Object.entries(taxStatusLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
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
            </div>
            <div>
              <Label htmlFor="observacoes">Observações</Label>
              <Textarea id="observacoes" name="observacoes" />
            </div>
            <Button type="submit">Salvar obrigação</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
