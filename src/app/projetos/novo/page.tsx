import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { createProject } from "@/lib/actions";
import { getClients } from "@/lib/queries";
import Link from "next/link";


export default async function NovoProjetoPage() {
  const clients = await getClients();

  return (
    <div>
      <PageHeader
        title="Novo Projeto Solar"
        description="Cadastrar nova instalação fotovoltaica"
        actions={<Button variant="outline" asChild><Link href="/projetos">Voltar</Link></Button>}
      />
      <Card className="max-w-2xl">
        <CardContent className="pt-6">
          <form action={createProject} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="codigo">Código</Label>
                <Input id="codigo" name="codigo" required placeholder="SOL-2026-006" />
              </div>
              <div>
                <Label htmlFor="clientId">Cliente</Label>
                <Select id="clientId" name="clientId" required>
                  <option value="">Selecione...</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>{c.nome}</option>
                  ))}
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="nome">Nome do projeto</Label>
              <Input id="nome" name="nome" required placeholder="Residencial — 10 kWp" />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="tipo">Tipo</Label>
                <Select id="tipo" name="tipo" defaultValue="RESIDENCIAL">
                  <option value="RESIDENCIAL">Residencial</option>
                  <option value="COMERCIAL">Comercial</option>
                  <option value="RURAL">Rural</option>
                  <option value="INDUSTRIAL">Industrial</option>
                </Select>
              </div>
              <div>
                <Label htmlFor="potenciaKwp">Potência (kWp)</Label>
                <Input id="potenciaKwp" name="potenciaKwp" type="number" step="0.1" />
              </div>
              <div>
                <Label htmlFor="valorContratado">Valor contratado (R$)</Label>
                <Input id="valorContratado" name="valorContratado" type="number" step="0.01" required />
              </div>
            </div>
            <div>
              <Label htmlFor="enderecoInstalacao">Endereço de instalação</Label>
              <Input id="enderecoInstalacao" name="enderecoInstalacao" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="cidadeInstalacao">Cidade</Label>
                <Input id="cidadeInstalacao" name="cidadeInstalacao" />
              </div>
              <div>
                <Label htmlFor="estadoInstalacao">UF</Label>
                <Input id="estadoInstalacao" name="estadoInstalacao" maxLength={2} />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="responsavelComercial">Resp. comercial</Label>
                <Input id="responsavelComercial" name="responsavelComercial" />
              </div>
              <div>
                <Label htmlFor="responsavelTecnico">Resp. técnico</Label>
                <Input id="responsavelTecnico" name="responsavelTecnico" />
              </div>
            </div>
            <Button type="submit">Criar projeto</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
