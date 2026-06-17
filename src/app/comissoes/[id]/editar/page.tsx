import Link from "next/link";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { AuditInfo } from "@/components/audit/audit-info";
import { SavedBanner } from "@/components/ui/saved-banner";
import { updateCommissionEntry } from "@/lib/record-actions";
import { getCommissionById, getEmployees, getProjectsForFilter, getProviders } from "@/lib/queries";
import { commissionStatusLabels } from "@/lib/labels";
import { formatBRL } from "@/lib/format";
import type {
  CommissionPersonType,
  CommissionTrigger,
  CommissionType,
} from "@/generated/prisma/client";

const commissionPersonTypeLabels: Record<CommissionPersonType, string> = {
  FUNCIONARIO: "Funcionário",
  PRESTADOR: "Prestador",
  SOCIO: "Sócio",
  REPRESENTANTE: "Representante",
};

const commissionTypeLabels: Record<CommissionType, string> = {
  PERCENTUAL: "Percentual",
  VALOR_FIXO: "Valor fixo",
};

const commissionTriggerLabels: Record<CommissionTrigger, string> = {
  ASSINATURA_CONTRATO: "Assinatura do contrato",
  RECEBIMENTO_ENTRADA: "Recebimento da entrada",
  CONCLUSAO_OBRA: "Conclusão da obra",
  RECEBIMENTO_TOTAL: "Recebimento total",
};

function toInputDate(date: Date | null | undefined) {
  if (!date) return "";
  return format(date, "yyyy-MM-dd");
}

export default async function EditarComissaoPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { id } = await params;
  const { saved } = await searchParams;
  let commission;
  try {
    commission = await getCommissionById(id);
  } catch {
    notFound();
  }

  const [projects, employees, providers] = await Promise.all([
    getProjectsForFilter(),
    getEmployees(),
    getProviders(),
  ]);

  return (
    <div>
      <PageHeader
        title={`Editar Comissão — ${commission.project.codigo}`}
        description={formatBRL(commission.valor)}
        actions={
          <Button variant="outline" asChild>
            <Link href="/comissoes">Voltar</Link>
          </Button>
        }
      />
      <SavedBanner show={saved === "1"} />
      <AuditInfo entityType="Commission" entityId={id} />
      <Card className="max-w-2xl">
        <CardContent className="pt-6">
          <form action={updateCommissionEntry} className="space-y-4">
            <input type="hidden" name="id" value={commission.id} />
            <div>
              <Label htmlFor="projectId">Projeto</Label>
              <Select id="projectId" name="projectId" required defaultValue={commission.projectId}>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.codigo} — {p.nome}
                  </option>
                ))}
              </Select>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="tipoPessoa">Tipo de pessoa</Label>
                <Select id="tipoPessoa" name="tipoPessoa" defaultValue={commission.tipoPessoa} required>
                  {Object.entries(commissionPersonTypeLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="tipoComissao">Tipo de comissão</Label>
                <Select id="tipoComissao" name="tipoComissao" defaultValue={commission.tipoComissao} required>
                  {Object.entries(commissionTypeLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="funcionarioId">Funcionário</Label>
                <Select id="funcionarioId" name="funcionarioId" defaultValue={commission.funcionarioId ?? ""}>
                  <option value="">—</option>
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.nome}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="prestadorId">Prestador</Label>
                <Select id="prestadorId" name="prestadorId" defaultValue={commission.prestadorId ?? ""}>
                  <option value="">—</option>
                  {providers.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nome}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="percentual">Percentual (%)</Label>
                <Input
                  id="percentual"
                  name="percentual"
                  type="number"
                  step="0.01"
                  defaultValue={commission.percentual ?? ""}
                />
              </div>
              <div>
                <Label htmlFor="valor">Valor (R$)</Label>
                <Input id="valor" name="valor" type="number" step="0.01" defaultValue={commission.valor} />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="gatilhoPagamento">Gatilho de pagamento</Label>
                <Select
                  id="gatilhoPagamento"
                  name="gatilhoPagamento"
                  defaultValue={commission.gatilhoPagamento}
                  required
                >
                  {Object.entries(commissionTriggerLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="dataPrevistaPagamento">Pagamento previsto</Label>
                <Input
                  id="dataPrevistaPagamento"
                  name="dataPrevistaPagamento"
                  type="date"
                  defaultValue={toInputDate(commission.dataPrevistaPagamento)}
                />
              </div>
              <div>
                <Label htmlFor="dataRealPagamento">Pagamento real</Label>
                <Input
                  id="dataRealPagamento"
                  name="dataRealPagamento"
                  type="date"
                  defaultValue={toInputDate(commission.dataRealPagamento)}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="status">Status</Label>
              <Select id="status" name="status" defaultValue={commission.status} required>
                {Object.entries(commissionStatusLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="observacoes">Observações</Label>
              <Textarea id="observacoes" name="observacoes" defaultValue={commission.observacoes ?? ""} />
            </div>
            <Button type="submit">Salvar alterações</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
