import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { saveBudgetItem, deleteBudgetItem } from "@/lib/project-finance-actions";
import { prisma } from "@/lib/prisma";
import { budgetItemTypeLabels } from "@/lib/budget-labels";
import { allProjectBudgetItemParams } from "@/lib/static-params";


export async function generateStaticParams() {
  return allProjectBudgetItemParams();
}

export default async function EditarOrcamentoPage({
  params,
}: {
  params: Promise<{ id: string; itemId: string }>;
}) {
  const { id, itemId } = await params;
  const item = await prisma.projectBudgetItem.findFirst({
    where: { id: itemId, projectId: id },
  });
  if (!item) notFound();

  return (
    <div>
      <PageHeader
        title="Editar item do orçamento"
        description={item.descricao}
        actions={
          <Button variant="outline" asChild>
            <Link href={`/projetos/${id}/financeiro#orcamento`}>Voltar</Link>
          </Button>
        }
      />
      <Card className="max-w-2xl">
        <CardContent className="pt-6 space-y-6">
          <form action={saveBudgetItem} className="space-y-4">
            <input type="hidden" name="id" value={item.id} />
            <input type="hidden" name="projectId" value={id} />
            <div>
              <Label htmlFor="descricao">Descrição</Label>
              <Input id="descricao" name="descricao" required defaultValue={item.descricao} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="tipo">Tipo</Label>
                <Select id="tipo" name="tipo" defaultValue={item.tipo}>
                  {Object.entries(budgetItemTypeLabels).map(([v, l]) => (
                    <option key={v} value={v}>{l}</option>
                  ))}
                </Select>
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
          <form action={deleteBudgetItem}>
            <input type="hidden" name="id" value={item.id} />
            <input type="hidden" name="projectId" value={id} />
            <Button type="submit" variant="destructive">Excluir item</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
