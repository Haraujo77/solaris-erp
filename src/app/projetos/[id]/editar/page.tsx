import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { AuditInfo } from "@/components/audit/audit-info";
import { updateProject } from "@/lib/actions";
import { getClients, getProjectDetail } from "@/lib/queries";
import { projectStatusLabels, projectTypeLabels } from "@/lib/labels";
import { format } from "date-fns";
import { allProjectIds } from "@/lib/static-params";


export async function generateStaticParams() {
  return allProjectIds();
}

function toInputDate(date: Date | null | undefined) {
  if (!date) return "";
  return format(date, "yyyy-MM-dd");
}

export default async function EditarProjetoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let project;
  try {
    ({ project } = await getProjectDetail(id));
  } catch {
    notFound();
  }
  const clients = await getClients();

  return (
    <div>
      <PageHeader
        title={`Editar — ${project.codigo}`}
        description="Atualizar dados do projeto solar"
        actions={
          <Button variant="outline" asChild>
            <Link href={`/projetos/${id}`}>Cancelar</Link>
          </Button>
        }
      />
      <AuditInfo entityType="Project" entityId={id} />
      <Card className="max-w-2xl">
        <CardContent className="pt-6">
          <form action={updateProject} className="space-y-4">
            <input type="hidden" name="id" value={project.id} />

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="codigo">Código</Label>
                <Input
                  id="codigo"
                  name="codigo"
                  value={project.codigo}
                  disabled
                  className="opacity-60"
                />
              </div>
              <div>
                <Label htmlFor="clientId">Cliente</Label>
                <Select
                  id="clientId"
                  name="clientId"
                  required
                  defaultValue={project.clientId}
                >
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nome}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="nome">Nome do projeto</Label>
              <Input id="nome" name="nome" required defaultValue={project.nome} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="tipo">Tipo</Label>
                <Select id="tipo" name="tipo" defaultValue={project.tipo}>
                  {Object.entries(projectTypeLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select id="status" name="status" defaultValue={project.status}>
                  {Object.entries(projectStatusLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="potenciaKwp">Potência (kWp)</Label>
                <Input
                  id="potenciaKwp"
                  name="potenciaKwp"
                  type="number"
                  step="0.1"
                  defaultValue={project.potenciaKwp ?? ""}
                />
              </div>
              <div>
                <Label htmlFor="valorContratado">Valor contratado (R$)</Label>
                <Input
                  id="valorContratado"
                  name="valorContratado"
                  type="number"
                  step="0.01"
                  required
                  defaultValue={project.valorContratado}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="enderecoInstalacao">Endereço de instalação</Label>
              <Input
                id="enderecoInstalacao"
                name="enderecoInstalacao"
                defaultValue={project.enderecoInstalacao ?? ""}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="cepInstalacao">CEP</Label>
                <Input
                  id="cepInstalacao"
                  name="cepInstalacao"
                  defaultValue={project.cepInstalacao ?? ""}
                />
              </div>
              <div>
                <Label htmlFor="cidadeInstalacao">Cidade</Label>
                <Input
                  id="cidadeInstalacao"
                  name="cidadeInstalacao"
                  defaultValue={project.cidadeInstalacao ?? ""}
                />
              </div>
              <div>
                <Label htmlFor="estadoInstalacao">UF</Label>
                <Input
                  id="estadoInstalacao"
                  name="estadoInstalacao"
                  maxLength={2}
                  defaultValue={project.estadoInstalacao ?? ""}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="dataInicioPrevista">Início previsto</Label>
                <Input
                  id="dataInicioPrevista"
                  name="dataInicioPrevista"
                  type="date"
                  defaultValue={toInputDate(project.dataInicioPrevista)}
                />
              </div>
              <div>
                <Label htmlFor="dataConclusaoPrevista">Conclusão prevista</Label>
                <Input
                  id="dataConclusaoPrevista"
                  name="dataConclusaoPrevista"
                  type="date"
                  defaultValue={toInputDate(project.dataConclusaoPrevista)}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="responsavelComercial">Resp. comercial</Label>
                <Input
                  id="responsavelComercial"
                  name="responsavelComercial"
                  defaultValue={project.responsavelComercial ?? ""}
                />
              </div>
              <div>
                <Label htmlFor="responsavelTecnico">Resp. técnico</Label>
                <Input
                  id="responsavelTecnico"
                  name="responsavelTecnico"
                  defaultValue={project.responsavelTecnico ?? ""}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="observacoes">Observações</Label>
              <Textarea
                id="observacoes"
                name="observacoes"
                defaultValue={project.observacoes ?? ""}
              />
            </div>

            <Button type="submit">Salvar alterações</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
