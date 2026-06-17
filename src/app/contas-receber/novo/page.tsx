import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { createReceivable } from "@/lib/actions";
import { getClients, getProjectsForFilter } from "@/lib/queries";
import { paymentMethodLabels } from "@/lib/labels";

export default async function NovaContaReceberPage() {
  const [projects, clients] = await Promise.all([getProjectsForFilter(), getClients()]);

  return (
    <div>
      <PageHeader
        title="Nova Conta a Receber"
        description="Lançar recebimento manual"
        actions={
          <Button variant="outline" asChild>
            <Link href="/contas-receber">Voltar</Link>
          </Button>
        }
      />
      <Card className="max-w-2xl">
        <CardContent className="pt-6">
          <form action={createReceivable} className="space-y-4">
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
                <Label htmlFor="clientId">Cliente</Label>
                <Select id="clientId" name="clientId" defaultValue="">
                  <option value="">—</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nome}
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
