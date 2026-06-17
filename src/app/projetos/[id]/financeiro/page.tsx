import Link from "next/link";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { PageHeader } from "@/components/layout/page-header";
import { DataTable } from "@/components/financial/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import {
  saveBudgetItem,
  deleteBudgetItem,
  saveLaborAllocation,
  deleteLaborAllocation,
  saveProjectReceivable,
  deleteProjectReceivable,
  saveProjectPayable,
  deleteProjectPayable,
} from "@/lib/project-finance-actions";
import { getProjectDetail, getEmployees, getProviders, getSuppliers } from "@/lib/queries";
import { formatBRL, formatDate } from "@/lib/format";
import { budgetItemTypeLabels } from "@/lib/budget-labels";
import {
  payableStatusLabels,
  receivableStatusLabels,
  paymentMethodLabels,
} from "@/lib/labels";
import { allProjectIds } from "@/lib/static-params";


export async function generateStaticParams() {
  return allProjectIds();
}

function toInputDate(date: Date | null | undefined) {
  if (!date) return format(new Date(), "yyyy-MM-dd");
  return format(date, "yyyy-MM-dd");
}

export default async function ProjetoFinanceiroPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let project;
  try {
    const data = await getProjectDetail(id);
    project = data.project;
  } catch {
    notFound();
  }

  const [employees, providers, suppliers] = await Promise.all([
    getEmployees(),
    getProviders(),
    getSuppliers(),
  ]);

  const today = toInputDate(new Date());

  return (
    <div>
      <PageHeader
        title={`Financeiro — ${project.codigo}`}
        description="Orçamento previsto, mão de obra e contas vinculadas a esta obra"
        actions={
          <Button variant="outline" asChild>
            <Link href={`/projetos/${id}`}>Voltar ao projeto</Link>
          </Button>
        }
      />

      <nav className="mb-6 flex flex-wrap gap-2 text-sm">
        {[
          { href: "#orcamento", label: "Orçamento" },
          { href: "#mao-de-obra", label: "Mão de obra" },
          { href: "#receber", label: "A receber" },
          { href: "#pagar", label: "A pagar" },
        ].map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="rounded-lg border border-slate-700 px-3 py-1.5 text-slate-300 hover:border-amber-500/50 hover:text-amber-400"
          >
            {item.label}
          </a>
        ))}
      </nav>

      {/* Orçamento previsto */}
      <Card id="orcamento" className="mb-8 scroll-mt-6">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Orçamento previsto</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <DataTable
            headers={["Descrição", "Tipo", "Previsto", "Real", "Ações"]}
            rows={project.budgetItems.map((b) => [
              b.descricao,
              budgetItemTypeLabels[b.tipo],
              formatBRL(b.valorPrevisto),
              formatBRL(b.valorReal),
              <Link
                key={b.id}
                href={`/projetos/${id}/financeiro/orcamento/${b.id}`}
                className="text-amber-400 hover:underline"
              >
                Editar
              </Link>,
            ])}
            emptyMessage="Nenhum item no orçamento. Adicione abaixo."
          />
          <form action={saveBudgetItem} className="rounded-lg border border-slate-800 bg-slate-950/50 p-4 space-y-3">
            <p className="text-sm font-medium text-slate-300">Adicionar item ao orçamento</p>
            <input type="hidden" name="projectId" value={id} />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="sm:col-span-2">
                <Label>Descrição</Label>
                <Input name="descricao" required placeholder="Ex: 12 módulos 550W" />
              </div>
              <div>
                <Label>Tipo</Label>
                <Select name="tipo" defaultValue="EQUIPAMENTO">
                  {Object.entries(budgetItemTypeLabels).map(([v, l]) => (
                    <option key={v} value={v}>{l}</option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>Valor previsto (R$)</Label>
                <Input name="valorPrevisto" type="number" step="0.01" required />
              </div>
              <div>
                <Label>Valor real (R$)</Label>
                <Input name="valorReal" type="number" step="0.01" defaultValue="0" />
              </div>
            </div>
            <Button type="submit" size="sm">Adicionar ao orçamento</Button>
          </form>
        </CardContent>
      </Card>

      {/* Mão de obra */}
      <Card id="mao-de-obra" className="mb-8 scroll-mt-6">
        <CardHeader><CardTitle>Mão de obra</CardTitle></CardHeader>
        <CardContent className="space-y-6">
          <DataTable
            headers={["Descrição", "Pessoa", "Previsto", "Real", "Ações"]}
            rows={project.laborAllocations.map((l) => [
              l.descricao,
              l.employee?.nome ?? l.provider?.nome ?? "—",
              formatBRL(l.valorPrevisto),
              formatBRL(l.valorReal),
              <Link
                key={l.id}
                href={`/projetos/${id}/financeiro/mao-de-obra/${l.id}`}
                className="text-amber-400 hover:underline"
              >
                Editar
              </Link>,
            ])}
            emptyMessage="Nenhuma alocação de mão de obra."
          />
          <form action={saveLaborAllocation} className="rounded-lg border border-slate-800 bg-slate-950/50 p-4 space-y-3">
            <p className="text-sm font-medium text-slate-300">Adicionar mão de obra</p>
            <input type="hidden" name="projectId" value={id} />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div className="sm:col-span-2">
                <Label>Descrição</Label>
                <Input name="descricao" required placeholder="Ex: Instalação — 3 dias" />
              </div>
              <div>
                <Label>Funcionário</Label>
                <Select name="employeeId" defaultValue="">
                  <option value="">Nenhum</option>
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>{e.nome}</option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>Prestador</Label>
                <Select name="providerId" defaultValue="">
                  <option value="">Nenhum</option>
                  {providers.map((p) => (
                    <option key={p.id} value={p.id}>{p.nome}</option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>Dias</Label>
                <Input name="dias" type="number" step="0.5" />
              </div>
              <div>
                <Label>Valor previsto (R$)</Label>
                <Input name="valorPrevisto" type="number" step="0.01" required />
              </div>
              <div>
                <Label>Valor real (R$)</Label>
                <Input name="valorReal" type="number" step="0.01" defaultValue="0" />
              </div>
            </div>
            <Button type="submit" size="sm">Adicionar mão de obra</Button>
          </form>
        </CardContent>
      </Card>

      {/* Contas a receber */}
      <Card id="receber" className="mb-8 scroll-mt-6">
        <CardHeader><CardTitle>Contas a receber</CardTitle></CardHeader>
        <CardContent className="space-y-6">
          <DataTable
            headers={["Descrição", "Vencimento", "Valor", "Status", "Ações"]}
            rows={project.receivables.map((r) => [
              r.descricao,
              formatDate(r.dataVencimento),
              formatBRL(r.valorLiquido),
              <Badge key="s" variant={r.status === "ATRASADA" ? "danger" : "default"}>
                {receivableStatusLabels[r.status]}
              </Badge>,
              <Link
                key={r.id}
                href={`/projetos/${id}/financeiro/receber/${r.id}`}
                className="text-amber-400 hover:underline"
              >
                Editar
              </Link>,
            ])}
            emptyMessage="Nenhuma conta a receber neste projeto."
          />
          <form action={saveProjectReceivable} className="rounded-lg border border-slate-800 bg-slate-950/50 p-4 space-y-3">
            <p className="text-sm font-medium text-slate-300">Adicionar parcela / recebimento previsto</p>
            <input type="hidden" name="projectId" value={id} />
            <input type="hidden" name="clientId" value={project.clientId} />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="sm:col-span-2">
                <Label>Descrição</Label>
                <Input name="descricao" required placeholder="Ex: Entrada do contrato" />
              </div>
              <div>
                <Label>Valor bruto (R$)</Label>
                <Input name="valorBruto" type="number" step="0.01" required />
              </div>
              <div>
                <Label>Descontos (R$)</Label>
                <Input name="descontos" type="number" step="0.01" defaultValue="0" />
              </div>
              <div>
                <Label>Competência</Label>
                <Input name="dataCompetencia" type="date" defaultValue={today} required />
              </div>
              <div>
                <Label>Vencimento</Label>
                <Input name="dataVencimento" type="date" required />
              </div>
              <div>
                <Label>Método</Label>
                <Select name="metodo" defaultValue="PIX">
                  {Object.entries(paymentMethodLabels).map(([v, l]) => (
                    <option key={v} value={v}>{l}</option>
                  ))}
                </Select>
              </div>
            </div>
            <Button type="submit" size="sm">Adicionar conta a receber</Button>
          </form>
        </CardContent>
      </Card>

      {/* Contas a pagar */}
      <Card id="pagar" className="mb-8 scroll-mt-6">
        <CardHeader><CardTitle>Contas a pagar</CardTitle></CardHeader>
        <CardContent className="space-y-6">
          <DataTable
            headers={["Descrição", "Fornecedor", "Vencimento", "Valor", "Status", "Ações"]}
            rows={project.payables.map((p) => [
              p.descricao,
              p.fornecedor?.nome ?? "—",
              formatDate(p.dataVencimento),
              formatBRL(p.valorLiquido),
              <Badge key="s" variant={p.status === "ATRASADA" ? "danger" : "default"}>
                {payableStatusLabels[p.status]}
              </Badge>,
              <Link
                key={p.id}
                href={`/projetos/${id}/financeiro/pagar/${p.id}`}
                className="text-amber-400 hover:underline"
              >
                Editar
              </Link>,
            ])}
            emptyMessage="Nenhuma conta a pagar neste projeto."
          />
          <form action={saveProjectPayable} className="rounded-lg border border-slate-800 bg-slate-950/50 p-4 space-y-3">
            <p className="text-sm font-medium text-slate-300">Adicionar custo / conta a pagar</p>
            <input type="hidden" name="projectId" value={id} />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="sm:col-span-2">
                <Label>Descrição</Label>
                <Input name="descricao" required placeholder="Ex: Módulos Canadian Solar" />
              </div>
              <div>
                <Label>Fornecedor</Label>
                <Select name="fornecedorId" defaultValue="">
                  <option value="">Nenhum</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>{s.nome}</option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>Valor bruto (R$)</Label>
                <Input name="valorBruto" type="number" step="0.01" required />
              </div>
              <div>
                <Label>Descontos (R$)</Label>
                <Input name="descontos" type="number" step="0.01" defaultValue="0" />
              </div>
              <div>
                <Label>Competência</Label>
                <Input name="dataCompetencia" type="date" defaultValue={today} required />
              </div>
              <div>
                <Label>Vencimento</Label>
                <Input name="dataVencimento" type="date" required />
              </div>
              <div>
                <Label>Método</Label>
                <Select name="metodo" defaultValue="PIX">
                  {Object.entries(paymentMethodLabels).map(([v, l]) => (
                    <option key={v} value={v}>{l}</option>
                  ))}
                </Select>
              </div>
            </div>
            <Button type="submit" size="sm">Adicionar conta a pagar</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
