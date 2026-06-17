import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { saveLaborAllocation, deleteLaborAllocation } from "@/lib/project-finance-actions";
import { getEmployees, getProviders } from "@/lib/queries";
import { prisma } from "@/lib/prisma";
import { allLaborParams } from "@/lib/static-params";


export async function generateStaticParams() {
  return allLaborParams();
}

export default async function EditarMaoDeObraPage({
  params,
}: {
  params: Promise<{ id: string; itemId: string }>;
}) {
  const { id, itemId } = await params;
  const [item, employees, providers] = await Promise.all([
    prisma.projectLaborAllocation.findFirst({
      where: { id: itemId, projectId: id },
    }),
    getEmployees(),
    getProviders(),
  ]);
  if (!item) notFound();

  return (
    <div>
      <PageHeader
        title="Editar mão de obra"
        description={item.descricao}
        actions={
          <Button variant="outline" asChild>
            <Link href={`/projetos/${id}/financeiro#mao-de-obra`}>Voltar</Link>
          </Button>
        }
      />
      <Card className="max-w-2xl">
        <CardContent className="pt-6 space-y-6">
          <form action={saveLaborAllocation} className="space-y-4">
            <input type="hidden" name="id" value={item.id} />
            <input type="hidden" name="projectId" value={id} />
            <div>
              <Label htmlFor="descricao">Descrição</Label>
              <Input id="descricao" name="descricao" required defaultValue={item.descricao} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="employeeId">Funcionário</Label>
                <Select id="employeeId" name="employeeId" defaultValue={item.employeeId ?? ""}>
                  <option value="">Nenhum</option>
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>{e.nome}</option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="providerId">Prestador</Label>
                <Select id="providerId" name="providerId" defaultValue={item.providerId ?? ""}>
                  <option value="">Nenhum</option>
                  {providers.map((p) => (
                    <option key={p.id} value={p.id}>{p.nome}</option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="dias">Dias</Label>
                <Input id="dias" name="dias" type="number" step="0.5" defaultValue={item.dias ?? ""} />
              </div>
              <div>
                <Label htmlFor="horas">Horas</Label>
                <Input id="horas" name="horas" type="number" step="0.5" defaultValue={item.horas ?? ""} />
              </div>
              <div>
                <Label htmlFor="valorPrevisto">Valor previsto (R$)</Label>
                <Input id="valorPrevisto" name="valorPrevisto" type="number" step="0.01" required defaultValue={item.valorPrevisto} />
              </div>
              <div>
                <Label htmlFor="valorReal">Valor real (R$)</Label>
                <Input id="valorReal" name="valorReal" type="number" step="0.01" defaultValue={item.valorReal} />
              </div>
            </div>
            <div>
              <Label htmlFor="observacoes">Observações</Label>
              <Textarea id="observacoes" name="observacoes" defaultValue={item.observacoes ?? ""} />
            </div>
            <Button type="submit">Salvar alterações</Button>
          </form>
          <form action={deleteLaborAllocation}>
            <input type="hidden" name="id" value={item.id} />
            <input type="hidden" name="projectId" value={id} />
            <Button type="submit" variant="destructive">Excluir alocação</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
