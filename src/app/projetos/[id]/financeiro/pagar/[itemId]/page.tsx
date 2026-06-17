import Link from "next/link";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { saveProjectPayable, deleteProjectPayable } from "@/lib/project-finance-actions";
import { getSuppliers } from "@/lib/queries";
import { prisma } from "@/lib/prisma";
import { paymentMethodLabels } from "@/lib/labels";
import { allPayableParams } from "@/lib/static-params";


export async function generateStaticParams() {
  return allPayableParams();
}

function toInputDate(date: Date | null | undefined) {
  if (!date) return "";
  return format(date, "yyyy-MM-dd");
}

export default async function EditarPagarPage({
  params,
}: {
  params: Promise<{ id: string; itemId: string }>;
}) {
  const { id, itemId } = await params;
  const [item, suppliers] = await Promise.all([
    prisma.accountsPayable.findFirst({
      where: { id: itemId, projectId: id },
    }),
    getSuppliers(),
  ]);
  if (!item) notFound();

  return (
    <div>
      <PageHeader
        title="Editar conta a pagar"
        description={item.descricao}
        actions={
          <Button variant="outline" asChild>
            <Link href={`/projetos/${id}/financeiro#pagar`}>Voltar</Link>
          </Button>
        }
      />
      <Card className="max-w-2xl">
        <CardContent className="pt-6 space-y-6">
          <form action={saveProjectPayable} className="space-y-4">
            <input type="hidden" name="id" value={item.id} />
            <input type="hidden" name="projectId" value={id} />
            <div>
              <Label htmlFor="descricao">Descrição</Label>
              <Input id="descricao" name="descricao" required defaultValue={item.descricao} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label htmlFor="fornecedorId">Fornecedor</Label>
                <Select id="fornecedorId" name="fornecedorId" defaultValue={item.fornecedorId ?? ""}>
                  <option value="">Nenhum</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>{s.nome}</option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="valorBruto">Valor bruto (R$)</Label>
                <Input id="valorBruto" name="valorBruto" type="number" step="0.01" required defaultValue={item.valorBruto} />
              </div>
              <div>
                <Label htmlFor="descontos">Descontos (R$)</Label>
                <Input id="descontos" name="descontos" type="number" step="0.01" defaultValue={item.descontos} />
              </div>
              <div>
                <Label htmlFor="dataCompetencia">Competência</Label>
                <Input id="dataCompetencia" name="dataCompetencia" type="date" required defaultValue={toInputDate(item.dataCompetencia)} />
              </div>
              <div>
                <Label htmlFor="dataVencimento">Vencimento</Label>
                <Input id="dataVencimento" name="dataVencimento" type="date" required defaultValue={toInputDate(item.dataVencimento)} />
              </div>
              <div>
                <Label htmlFor="metodo">Método de pagamento</Label>
                <Select id="metodo" name="metodo" defaultValue={item.metodoPagamento ?? "PIX"}>
                  {Object.entries(paymentMethodLabels).map(([v, l]) => (
                    <option key={v} value={v}>{l}</option>
                  ))}
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="observacoes">Observações</Label>
              <Textarea id="observacoes" name="observacoes" defaultValue={item.observacoes ?? ""} />
            </div>
            <Button type="submit">Salvar alterações</Button>
          </form>
          <form action={deleteProjectPayable}>
            <input type="hidden" name="id" value={item.id} />
            <input type="hidden" name="projectId" value={id} />
            <Button type="submit" variant="destructive">Excluir conta</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
