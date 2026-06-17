import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { createCommissionEntry } from "@/lib/record-actions";
import { getEmployees, getProjectsForFilter, getProviders } from "@/lib/queries";
import { commissionStatusLabels } from "@/lib/labels";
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

export default async function NovaComissaoPage() {
  const [projects, employees, providers] = await Promise.all([
    getProjectsForFilter(),
    getEmployees(),
    getProviders(),
  ]);

  return (
    <div>
      <PageHeader
        title="Nova Comissão"
        description="Registrar comissão vinculada a projeto"
        actions={
          <Button variant="outline" asChild>
            <Link href="/comissoes">Voltar</Link>
          </Button>
        }
      />
      <Card className="max-w-2xl">
        <CardContent className="pt-6">
          <form action={createCommissionEntry} className="space-y-4">
            <div>
              <Label htmlFor="projectId">Projeto</Label>
              <Select id="projectId" name="projectId" required defaultValue="">
                <option value="" disabled>
                  Selecione
                </option>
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
                <Select id="tipoPessoa" name="tipoPessoa" defaultValue="FUNCIONARIO" required>
                  {Object.entries(commissionPersonTypeLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="tipoComissao">Tipo de comissão</Label>
                <Select id="tipoComissao" name="tipoComissao" defaultValue="PERCENTUAL" required>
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
                <Select id="funcionarioId" name="funcionarioId" defaultValue="">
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
                <Select id="prestadorId" name="prestadorId" defaultValue="">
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
                <Input id="percentual" name="percentual" type="number" step="0.01" />
              </div>
              <div>
                <Label htmlFor="valor">Valor (R$)</Label>
                <Input id="valor" name="valor" type="number" step="0.01" defaultValue="0" />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="gatilhoPagamento">Gatilho de pagamento</Label>
                <Select id="gatilhoPagamento" name="gatilhoPagamento" defaultValue="RECEBIMENTO_ENTRADA" required>
                  {Object.entries(commissionTriggerLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="dataPrevistaPagamento">Pagamento previsto</Label>
                <Input id="dataPrevistaPagamento" name="dataPrevistaPagamento" type="date" />
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select id="status" name="status" defaultValue="PREVISTA" required>
                  {Object.entries(commissionStatusLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="observacoes">Observações</Label>
              <Textarea id="observacoes" name="observacoes" />
            </div>
            <Button type="submit">Salvar comissão</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
