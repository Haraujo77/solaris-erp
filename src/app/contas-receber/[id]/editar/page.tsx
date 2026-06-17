import Link from "next/link";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { AuditInfo } from "@/components/audit/audit-info";
import { SavedBanner } from "@/components/ui/saved-banner";
import { updateReceivable } from "@/lib/record-actions";
import {
  getClients,
  getCostCenters,
  getProjectsForFilter,
  getReceivableById,
} from "@/lib/queries";
import { paymentMethodLabels, receivableStatusLabels } from "@/lib/labels";

function toInputDate(date: Date | null | undefined) {
  if (!date) return "";
  return format(date, "yyyy-MM-dd");
}

export default async function EditarContaReceberPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { id } = await params;
  const { saved } = await searchParams;
  let receivable;
  try {
    receivable = await getReceivableById(id);
  } catch {
    notFound();
  }

  const [projects, clients, costCenters] = await Promise.all([
    getProjectsForFilter(),
    getClients(),
    getCostCenters(),
  ]);

  return (
    <div>
      <PageHeader
        title="Editar Conta a Receber"
        description={receivable.descricao}
        actions={
          <Button variant="outline" asChild>
            <Link href="/contas-receber">Voltar</Link>
          </Button>
        }
      />
      <SavedBanner show={saved === "1"} />
      <AuditInfo entityType="AccountsReceivable" entityId={id} />
      <Card className="max-w-2xl">
        <CardContent className="pt-6">
          <form action={updateReceivable} className="space-y-4">
            <input type="hidden" name="id" value={receivable.id} />
            <div>
              <Label htmlFor="descricao">Descrição</Label>
              <Input id="descricao" name="descricao" required defaultValue={receivable.descricao} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="projectId">Projeto</Label>
                <Select id="projectId" name="projectId" defaultValue={receivable.projectId ?? ""}>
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
                <Select id="clientId" name="clientId" defaultValue={receivable.clientId ?? ""}>
                  <option value="">—</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nome}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="costCenterId">Centro de custo</Label>
              <Select id="costCenterId" name="costCenterId" defaultValue={receivable.costCenterId ?? ""}>
                <option value="">—</option>
                {costCenters.map((cc) => (
                  <option key={cc.id} value={cc.id}>
                    {cc.codigo} — {cc.nome}
                  </option>
                ))}
              </Select>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="valorBruto">Valor bruto (R$)</Label>
                <Input
                  id="valorBruto"
                  name="valorBruto"
                  type="number"
                  step="0.01"
                  required
                  defaultValue={receivable.valorBruto}
                />
              </div>
              <div>
                <Label htmlFor="descontos">Descontos (R$)</Label>
                <Input
                  id="descontos"
                  name="descontos"
                  type="number"
                  step="0.01"
                  defaultValue={receivable.descontos}
                />
              </div>
              <div>
                <Label htmlFor="jurosMulta">Juros / multa (R$)</Label>
                <Input
                  id="jurosMulta"
                  name="jurosMulta"
                  type="number"
                  step="0.01"
                  defaultValue={receivable.jurosMulta}
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="dataCompetencia">Competência</Label>
                <Input
                  id="dataCompetencia"
                  name="dataCompetencia"
                  type="date"
                  defaultValue={toInputDate(receivable.dataCompetencia)}
                />
              </div>
              <div>
                <Label htmlFor="dataVencimento">Vencimento</Label>
                <Input
                  id="dataVencimento"
                  name="dataVencimento"
                  type="date"
                  required
                  defaultValue={toInputDate(receivable.dataVencimento)}
                />
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select id="status" name="status" defaultValue={receivable.status} required>
                  {Object.entries(receivableStatusLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="metodoRecebimento">Método de recebimento</Label>
                <Select
                  id="metodoRecebimento"
                  name="metodoRecebimento"
                  defaultValue={receivable.metodoRecebimento ?? ""}
                >
                  <option value="">—</option>
                  {Object.entries(paymentMethodLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="flex items-end pb-2">
                <label className="flex items-center gap-2 text-sm text-slate-300">
                  <input
                    type="checkbox"
                    name="notaFiscalEmitida"
                    defaultChecked={receivable.notaFiscalEmitida}
                    className="rounded border-slate-600"
                  />
                  Nota fiscal emitida
                </label>
              </div>
            </div>
            <div>
              <Label htmlFor="numeroNotaFiscal">Número da NF</Label>
              <Input
                id="numeroNotaFiscal"
                name="numeroNotaFiscal"
                defaultValue={receivable.numeroNotaFiscal ?? ""}
              />
            </div>
            <div>
              <Label htmlFor="observacoes">Observações</Label>
              <Textarea id="observacoes" name="observacoes" defaultValue={receivable.observacoes ?? ""} />
            </div>
            <Button type="submit">Salvar alterações</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
