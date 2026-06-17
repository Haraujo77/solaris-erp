import Link from "next/link";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { saveProjectReceivable, deleteProjectReceivable } from "@/lib/project-finance-actions";
import { prisma } from "@/lib/prisma";
import { paymentMethodLabels } from "@/lib/labels";
import { allReceivableParams } from "@/lib/static-params";


export async function generateStaticParams() {
  return allReceivableParams();
}

function toInputDate(date: Date | null | undefined) {
  if (!date) return "";
  return format(date, "yyyy-MM-dd");
}

export default async function EditarReceberPage({
  params,
}: {
  params: Promise<{ id: string; itemId: string }>;
}) {
  const { id, itemId } = await params;
  const item = await prisma.accountsReceivable.findFirst({
    where: { id: itemId, projectId: id },
  });
  if (!item) notFound();

  return (
    <div>
      <PageHeader
        title="Editar conta a receber"
        description={item.descricao}
        actions={
          <Button variant="outline" asChild>
            <Link href={`/projetos/${id}/financeiro#receber`}>Voltar</Link>
          </Button>
        }
      />
      <Card className="max-w-2xl">
        <CardContent className="pt-6 space-y-6">
          <form action={saveProjectReceivable} className="space-y-4">
            <input type="hidden" name="id" value={item.id} />
            <input type="hidden" name="projectId" value={id} />
            <input type="hidden" name="clientId" value={item.clientId ?? ""} />
            <div>
              <Label htmlFor="descricao">Descrição</Label>
              <Input id="descricao" name="descricao" required defaultValue={item.descricao} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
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
                <Label htmlFor="metodo">Método de recebimento</Label>
                <Select id="metodo" name="metodo" defaultValue={item.metodoRecebimento ?? "PIX"}>
                  {Object.entries(paymentMethodLabels).map(([v, l]) => (
                    <option key={v} value={v}>{l}</option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="numeroNotaFiscal">Nº nota fiscal</Label>
                <Input id="numeroNotaFiscal" name="numeroNotaFiscal" defaultValue={item.numeroNotaFiscal ?? ""} />
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-300">
              <input type="checkbox" name="notaFiscalEmitida" defaultChecked={item.notaFiscalEmitida} className="rounded" />
              Nota fiscal emitida
            </label>
            <div>
              <Label htmlFor="observacoes">Observações</Label>
              <Textarea id="observacoes" name="observacoes" defaultValue={item.observacoes ?? ""} />
            </div>
            <Button type="submit">Salvar alterações</Button>
          </form>
          <form action={deleteProjectReceivable}>
            <input type="hidden" name="id" value={item.id} />
            <input type="hidden" name="projectId" value={id} />
            <Button type="submit" variant="destructive">Excluir conta</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
