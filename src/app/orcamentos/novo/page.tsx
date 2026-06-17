import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { createBudget } from "@/lib/budget-actions";
import { getClients, getProjectsForFilter, getNextBudgetCode } from "@/lib/queries";


export default async function NovoOrcamentoPage({
  searchParams,
}: {
  searchParams: Promise<{ clientId?: string; projectId?: string }>;
}) {
  const params = await searchParams;
  const [clients, projects, nextCode] = await Promise.all([
    getClients(),
    getProjectsForFilter(),
    getNextBudgetCode(),
  ]);

  const defaultClientId = params.clientId ?? "";
  const defaultProjectId = params.projectId ?? "";
  const linkedProject = projects.find((p) => p.id === defaultProjectId);

  return (
    <div>
      <PageHeader
        title="Novo Orçamento"
        description="Criar proposta comercial/técnica para instalação solar"
        actions={
          <Button variant="outline" asChild>
            <Link href="/orcamentos">Voltar</Link>
          </Button>
        }
      />
      <Card className="max-w-3xl">
        <CardContent className="pt-6">
          <form action={createBudget} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="codigo">Código</Label>
                <Input id="codigo" name="codigo" required defaultValue={nextCode} />
              </div>
              <div>
                <Label htmlFor="clientId">Cliente</Label>
                <Select id="clientId" name="clientId" required defaultValue={defaultClientId}>
                  <option value="">Selecione...</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nome}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="titulo">Título do orçamento</Label>
              <Input
                id="titulo"
                name="titulo"
                required
                placeholder="Residencial — 8,5 kWp"
                defaultValue={linkedProject?.nome ?? ""}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="projectId">Projeto vinculado (opcional)</Label>
                <Select id="projectId" name="projectId" defaultValue={defaultProjectId}>
                  <option value="">Sem projeto — criar depois</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.codigo} — {p.nome}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="tipoInstalacao">Tipo de instalação</Label>
                <Select id="tipoInstalacao" name="tipoInstalacao" defaultValue="RESIDENCIAL">
                  <option value="RESIDENCIAL">Residencial</option>
                  <option value="COMERCIAL">Comercial</option>
                  <option value="RURAL">Rural</option>
                  <option value="INDUSTRIAL">Industrial</option>
                </Select>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="potenciaKwp">Potência (kWp)</Label>
                <Input id="potenciaKwp" name="potenciaKwp" type="number" step="0.1" />
              </div>
              <div>
                <Label htmlFor="bdiPercentual">BDI / margem (%)</Label>
                <Input id="bdiPercentual" name="bdiPercentual" type="number" step="0.1" defaultValue="25" />
              </div>
              <div>
                <Label htmlFor="validade">Validade</Label>
                <Input id="validade" name="validade" type="date" />
              </div>
            </div>
            <div>
              <Label htmlFor="enderecoInstalacao">Endereço de instalação</Label>
              <Input id="enderecoInstalacao" name="enderecoInstalacao" />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="cidadeInstalacao">Cidade</Label>
                <Input id="cidadeInstalacao" name="cidadeInstalacao" />
              </div>
              <div>
                <Label htmlFor="estadoInstalacao">UF</Label>
                <Input id="estadoInstalacao" name="estadoInstalacao" maxLength={2} />
              </div>
              <div>
                <Label htmlFor="cepInstalacao">CEP</Label>
                <Input id="cepInstalacao" name="cepInstalacao" />
              </div>
            </div>
            <div>
              <Label htmlFor="responsavelComercial">Responsável comercial</Label>
              <Input id="responsavelComercial" name="responsavelComercial" />
            </div>
            <div>
              <Label htmlFor="observacoesTecnicas">Observações técnicas</Label>
              <Textarea id="observacoesTecnicas" name="observacoesTecnicas" rows={3} />
            </div>
            <div>
              <Label htmlFor="observacoesComerciais">Observações comerciais</Label>
              <Textarea id="observacoesComerciais" name="observacoesComerciais" rows={3} />
            </div>
            <Button type="submit">Criar e adicionar itens</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
