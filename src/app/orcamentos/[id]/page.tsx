import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { MetricCard } from "@/components/financial/metric-card";
import { DataTable } from "@/components/financial/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getBudgetDetail } from "@/lib/queries";
import { formatBRL, formatDate, formatCpfCnpj } from "@/lib/format";
import { projectTypeLabels } from "@/lib/labels";
import {
  budgetStatusLabels,
  budgetStatusVariant,
  budgetLineCategoryLabels,
  budgetPaymentTypeLabels,
} from "@/lib/budget-quote-labels";
import { paymentMethodLabels } from "@/lib/labels";
import { approveBudget, updateBudgetStatus } from "@/lib/budget-actions";
import { allBudgetIds } from "@/lib/static-params";


export async function generateStaticParams() {
  return allBudgetIds();
}

export default async function OrcamentoDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ aprovado?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;

  let budget;
  try {
    budget = await getBudgetDetail(id);
  } catch {
    notFound();
  }

  const canEdit = budget.status !== "APROVADO";
  const canApprove = budget.status === "RASCUNHO" || budget.status === "ENVIADO";

  return (
    <div>
      <PageHeader
        title={`${budget.codigo} — ${budget.titulo}`}
        description={`${projectTypeLabels[budget.tipoInstalacao]} · Cliente: ${budget.client.nome}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={budgetStatusVariant(budget.status)}>
              {budgetStatusLabels[budget.status]}
            </Badge>
            {canEdit && (
              <Button variant="outline" asChild>
                <Link href={`/orcamentos/${id}/editar`}>Editar</Link>
              </Button>
            )}
            {budget.project && (
              <Button variant="outline" asChild>
                <Link href={`/projetos/${budget.project.id}`}>Ver projeto</Link>
              </Button>
            )}
            {budget.project && (
              <Button variant="outline" asChild>
                <Link href={`/projetos/${budget.project.id}/financeiro`}>Financeiro</Link>
              </Button>
            )}
          </div>
        }
      />

      {query.aprovado === "1" && (
        <div className="mb-6 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          Orçamento aprovado com sucesso.{" "}
          {budget.project
            ? "Projeto atualizado e itens sincronizados com o financeiro."
            : "Projeto criado automaticamente."}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard title="Subtotal materiais" value={formatBRL(budget.subtotalMateriais)} />
        <MetricCard title="Subtotal serviços" value={formatBRL(budget.subtotalServicos)} />
        <MetricCard
          title={`BDI (${budget.bdiPercentual}%)`}
          value={formatBRL(budget.valorTotal - budget.subtotalMateriais - budget.subtotalServicos)}
        />
        <MetricCard title="Valor total" value={formatBRL(budget.valorTotal)} variant="positive" />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Potência"
          value={budget.potenciaKwp ? `${budget.potenciaKwp.toFixed(1)} kWp` : "—"}
        />
        <MetricCard title="Validade" value={formatDate(budget.validade)} />
        <MetricCard title="Resp. comercial" value={budget.responsavelComercial ?? "—"} />
        <MetricCard title="Aprovado em" value={formatDate(budget.dataAprovacao)} />
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Itens do orçamento</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            headers={["Categoria", "Descrição", "Qtd", "Un.", "Vlr. unit.", "Total", "Marca"]}
            rows={budget.lineItems.map((item) => [
              budgetLineCategoryLabels[item.categoria],
              item.descricao,
              item.quantidade.toLocaleString("pt-BR"),
              item.unidade,
              formatBRL(item.valorUnitario),
              formatBRL(item.valorTotal),
              item.marca ?? "—",
            ])}
            emptyMessage="Nenhum item cadastrado."
          />
        </CardContent>
      </Card>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Plano de recebimento</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            headers={["Tipo", "Descrição", "%", "Valor", "Parcelas", "Dias", "Método"]}
            rows={budget.paymentSchedule.map((p) => [
              budgetPaymentTypeLabels[p.tipo],
              p.descricao,
              p.percentual != null ? `${p.percentual}%` : "—",
              formatBRL(p.valor),
              String(p.parcelas),
              p.diasAposAprovacao != null ? String(p.diasAposAprovacao) : "—",
              p.metodoPagamento ? paymentMethodLabels[p.metodoPagamento] : "—",
            ])}
            emptyMessage="Plano de recebimento não definido."
          />
        </CardContent>
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Dados do cliente</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2 text-sm text-slate-300">
            <p>
              <span className="text-slate-500">Nome:</span> {budget.client.nome}
            </p>
            <p>
              <span className="text-slate-500">CPF/CNPJ:</span>{" "}
              {formatCpfCnpj(budget.client.cpfCnpj)}
            </p>
            <p>
              <span className="text-slate-500">Cidade/UF:</span>{" "}
              {budget.client.cidade}/{budget.client.estado}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Local de instalação</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2 text-sm text-slate-300">
            <p>
              <span className="text-slate-500">Endereço:</span>{" "}
              {budget.enderecoInstalacao ?? "—"}
            </p>
            <p>
              <span className="text-slate-500">Cidade/UF:</span>{" "}
              {budget.cidadeInstalacao}/{budget.estadoInstalacao}
            </p>
            <p>
              <span className="text-slate-500">CEP:</span> {budget.cepInstalacao ?? "—"}
            </p>
          </CardContent>
        </Card>
      </div>

      {(budget.observacoesTecnicas || budget.observacoesComerciais) && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {budget.observacoesTecnicas && (
            <Card>
              <CardHeader>
                <CardTitle>Observações técnicas</CardTitle>
              </CardHeader>
              <CardContent className="whitespace-pre-wrap text-sm text-slate-300">
                {budget.observacoesTecnicas}
              </CardContent>
            </Card>
          )}
          {budget.observacoesComerciais && (
            <Card>
              <CardHeader>
                <CardTitle>Observações comerciais</CardTitle>
              </CardHeader>
              <CardContent className="whitespace-pre-wrap text-sm text-slate-300">
                {budget.observacoesComerciais}
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {canEdit && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Workflow</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            {budget.status === "RASCUNHO" && (
              <form action={updateBudgetStatus}>
                <input type="hidden" name="id" value={id} />
                <input type="hidden" name="status" value="ENVIADO" />
                <Button type="submit" variant="outline">
                  Marcar como enviado
                </Button>
              </form>
            )}
            {budget.status === "ENVIADO" && (
              <form action={updateBudgetStatus}>
                <input type="hidden" name="id" value={id} />
                <input type="hidden" name="status" value="RASCUNHO" />
                <Button type="submit" variant="outline">
                  Voltar para rascunho
                </Button>
              </form>
            )}
            {(budget.status === "RASCUNHO" || budget.status === "ENVIADO") && (
              <>
                <form action={updateBudgetStatus}>
                  <input type="hidden" name="id" value={id} />
                  <input type="hidden" name="status" value="RECUSADO" />
                  <Button type="submit" variant="outline">
                    Marcar recusado
                  </Button>
                </form>
                <form action={updateBudgetStatus}>
                  <input type="hidden" name="id" value={id} />
                  <input type="hidden" name="status" value="EXPIRADO" />
                  <Button type="submit" variant="outline">
                    Marcar expirado
                  </Button>
                </form>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {canApprove && (
        <Card className="mt-6 border-amber-500/30">
          <CardHeader>
            <CardTitle>Aprovar orçamento</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-slate-400">
              Ao aprovar, o sistema{" "}
              {budget.projectId
                ? "atualiza o valor contratado do projeto e sincroniza os itens previstos"
                : "cria um novo projeto com status Aprovado"}{" "}
              e gera contas a receber conforme o plano de pagamento.
            </p>
            <form action={approveBudget} className="flex flex-wrap items-center gap-3">
              <input type="hidden" name="id" value={id} />
              <input type="hidden" name="createReceivables" value="true" />
              <Button type="submit">Aprovar orçamento</Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
