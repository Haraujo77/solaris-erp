import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { MetricCard } from "@/components/financial/metric-card";
import { DataTable } from "@/components/financial/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getProjectDetail } from "@/lib/queries";
import { formatBRL, formatDate, formatCpfCnpj } from "@/lib/format";
import { budgetItemTypeLabels } from "@/lib/budget-labels";
import {
  projectStatusLabels,
  projectTypeLabels,
  projectFinancialStatusLabels,
  payableStatusLabels,
  receivableStatusLabels,
} from "@/lib/labels";
import { budgetStatusLabels } from "@/lib/budget-quote-labels";
import { allProjectIds } from "@/lib/static-params";


export async function generateStaticParams() {
  return allProjectIds();
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let data;
  try {
    data = await getProjectDetail(id);
  } catch {
    notFound();
  }
  const { project, metrics } = data;

  return (
    <div>
      <PageHeader
        title={`${project.codigo} — ${project.nome}`}
        description={`${projectTypeLabels[project.tipo]} · ${projectStatusLabels[project.status]} · Cliente: ${project.client.nome}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild>
              <Link href={`/orcamentos/novo?projectId=${id}&clientId=${project.clientId}`}>
                Criar orçamento
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href={`/projetos/${id}/financeiro`}>Orçamento e contas</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href={`/projetos/${id}/editar`}>Editar projeto</Link>
            </Button>
            <Badge
              variant={
                metrics.statusFinanceiro === "SAUDAVEL" ? "success" : "warning"
              }
            >
              {projectFinancialStatusLabels[metrics.statusFinanceiro]}
            </Badge>
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard title="Valor contratado" value={formatBRL(metrics.receitaContratada)} />
        <MetricCard title="Receita recebida" value={formatBRL(metrics.receitaRecebida)} variant="positive" />
        <MetricCard title="Custo previsto" value={formatBRL(metrics.custoPrevisto)} />
        <MetricCard title="Custo real" value={formatBRL(metrics.custoReal)} variant="negative" />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard title="Margem prevista" value={`${metrics.margemPrevistaPct.toFixed(1)}%`} subtitle={formatBRL(metrics.margemPrevista)} />
        <MetricCard title="Margem real" value={`${metrics.margemRealPct.toFixed(1)}%`} subtitle={formatBRL(metrics.margemReal)} variant={metrics.margemReal >= 0 ? "positive" : "negative"} />
        <MetricCard title="Caixa líquido" value={formatBRL(metrics.caixaLiquido)} variant={metrics.caixaLiquido >= 0 ? "positive" : "negative"} />
        <MetricCard title="Em aberto (receber)" value={formatBRL(metrics.receitaEmAberto)} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Orçamento previsto</CardTitle>
            <Link href={`/projetos/${id}/financeiro#orcamento`} className="text-xs text-amber-400 hover:underline">
              Gerenciar →
            </Link>
          </CardHeader>
          <CardContent>
            <DataTable
              headers={["Descrição", "Tipo", "Previsto", "Real", ""]}
              rows={project.budgetItems.map((b) => [
                b.descricao,
                budgetItemTypeLabels[b.tipo],
                formatBRL(b.valorPrevisto),
                formatBRL(b.valorReal),
                <Link key={b.id} href={`/projetos/${id}/financeiro/orcamento/${b.id}`} className="text-amber-400 hover:underline text-xs">
                  Editar
                </Link>,
              ])}
              emptyMessage="Sem itens de orçamento."
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Mão de obra</CardTitle>
            <Link href={`/projetos/${id}/financeiro#mao-de-obra`} className="text-xs text-amber-400 hover:underline">
              Gerenciar →
            </Link>
          </CardHeader>
          <CardContent>
            <DataTable
              headers={["Descrição", "Previsto", "Real", ""]}
              rows={project.laborAllocations.map((l) => [
                l.descricao,
                formatBRL(l.valorPrevisto),
                formatBRL(l.valorReal),
                <Link key={l.id} href={`/projetos/${id}/financeiro/mao-de-obra/${l.id}`} className="text-amber-400 hover:underline text-xs">
                  Editar
                </Link>,
              ])}
              emptyMessage="Sem alocações de mão de obra."
            />
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Contas a receber</CardTitle>
            <Link href={`/projetos/${id}/financeiro#receber`} className="text-xs text-amber-400 hover:underline">
              Gerenciar →
            </Link>
          </CardHeader>
          <CardContent>
            <DataTable
              headers={["Descrição", "Vencimento", "Valor", "Status", ""]}
              rows={project.receivables.map((r) => [
                r.descricao,
                formatDate(r.dataVencimento),
                formatBRL(r.valorLiquido),
                <Badge key="s" variant={r.status === "ATRASADA" ? "danger" : "default"}>{receivableStatusLabels[r.status]}</Badge>,
                <Link key={r.id} href={`/projetos/${id}/financeiro/receber/${r.id}`} className="text-amber-400 hover:underline text-xs">
                  Editar
                </Link>,
              ])}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Contas a pagar</CardTitle>
            <Link href={`/projetos/${id}/financeiro#pagar`} className="text-xs text-amber-400 hover:underline">
              Gerenciar →
            </Link>
          </CardHeader>
          <CardContent>
            <DataTable
              headers={["Descrição", "Vencimento", "Valor", "Status", ""]}
              rows={project.payables.map((p) => [
                p.descricao,
                formatDate(p.dataVencimento),
                formatBRL(p.valorLiquido),
                <Badge key="s" variant={p.status === "ATRASADA" ? "danger" : "default"}>{payableStatusLabels[p.status]}</Badge>,
                <Link key={p.id} href={`/projetos/${id}/financeiro/pagar/${p.id}`} className="text-amber-400 hover:underline text-xs">
                  Editar
                </Link>,
              ])}
            />
          </CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Orçamentos comerciais</CardTitle>
          <Link
            href={`/orcamentos/novo?projectId=${id}&clientId=${project.clientId}`}
            className="text-xs text-amber-400 hover:underline"
          >
            Novo orçamento →
          </Link>
        </CardHeader>
        <CardContent>
          <DataTable
            headers={["Código", "Título", "Status", "Valor", ""]}
            rows={project.budgets.map((b) => [
              <Link
                key={b.id}
                href={`/orcamentos/${b.id}`}
                className="font-medium text-amber-400 hover:underline"
              >
                {b.codigo}
              </Link>,
              b.titulo,
              budgetStatusLabels[b.status],
              formatBRL(b.valorTotal),
              <Link
                key={`l-${b.id}`}
                href={`/orcamentos/${b.id}`}
                className="text-amber-400 hover:underline text-xs"
              >
                Ver
              </Link>,
            ])}
            emptyMessage="Nenhum orçamento comercial vinculado a este projeto."
          />
        </CardContent>
      </Card>

      <Card className="mt-6">
        <CardHeader><CardTitle>Dados da instalação</CardTitle></CardHeader>
        <CardContent className="grid gap-2 text-sm text-slate-300 sm:grid-cols-2">
          <p><span className="text-slate-500">Endereço:</span> {project.enderecoInstalacao ?? "—"}</p>
          <p><span className="text-slate-500">Cidade/UF:</span> {project.cidadeInstalacao}/{project.estadoInstalacao}</p>
          <p><span className="text-slate-500">Potência:</span> {project.potenciaKwp ? `${project.potenciaKwp} kWp` : "—"}</p>
          <p><span className="text-slate-500">Cliente CPF/CNPJ:</span> {formatCpfCnpj(project.client.cpfCnpj)}</p>
          <p><span className="text-slate-500">Resp. comercial:</span> {project.responsavelComercial ?? "—"}</p>
          <p><span className="text-slate-500">Resp. técnico:</span> {project.responsavelTecnico ?? "—"}</p>
        </CardContent>
      </Card>
    </div>
  );
}
