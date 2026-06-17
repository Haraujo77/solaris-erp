import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { DataTable } from "@/components/financial/data-table";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getBudgetDetail, getClients, getProjectsForFilter, getSuppliers } from "@/lib/queries";
import { formatBRL } from "@/lib/format";
import {
  budgetLineCategoryLabels,
  budgetPaymentTypeLabels,
} from "@/lib/budget-quote-labels";
import { paymentMethodLabels } from "@/lib/labels";
import {
  updateBudget,
  saveBudgetLineItem,
  deleteBudgetLineItem,
  saveBudgetPaymentSchedule,
  deleteBudgetPaymentSchedule,
} from "@/lib/budget-actions";
import { allBudgetIds } from "@/lib/static-params";


export async function generateStaticParams() {
  return allBudgetIds();
}

function toDateInput(value: Date | null) {
  if (!value) return "";
  return value.toISOString().slice(0, 10);
}

export default async function EditarOrcamentoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let budget;
  try {
    budget = await getBudgetDetail(id);
  } catch {
    notFound();
  }

  if (budget.status === "APROVADO") {
    redirect(`/orcamentos/${id}`);
  }

  const [clients, projects, suppliers] = await Promise.all([
    getClients(),
    getProjectsForFilter(),
    getSuppliers(),
  ]);

  return (
    <div>
      <PageHeader
        title={`Editar — ${budget.codigo}`}
        description={budget.titulo}
        actions={
          <Button variant="outline" asChild>
            <Link href={`/orcamentos/${id}`}>Ver orçamento</Link>
          </Button>
        }
      />

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Cabeçalho</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={updateBudget} className="space-y-4">
            <input type="hidden" name="id" value={id} />
            <input type="hidden" name="status" value={budget.status} />
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="titulo">Título</Label>
                <Input id="titulo" name="titulo" required defaultValue={budget.titulo} />
              </div>
              <div>
                <Label htmlFor="clientId">Cliente</Label>
                <Select id="clientId" name="clientId" required defaultValue={budget.clientId}>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nome}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="projectId">Projeto vinculado</Label>
                <Select id="projectId" name="projectId" defaultValue={budget.projectId ?? ""}>
                  <option value="">Sem projeto</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.codigo} — {p.nome}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="tipoInstalacao">Tipo</Label>
                <Select
                  id="tipoInstalacao"
                  name="tipoInstalacao"
                  defaultValue={budget.tipoInstalacao}
                >
                  <option value="RESIDENCIAL">Residencial</option>
                  <option value="COMERCIAL">Comercial</option>
                  <option value="RURAL">Rural</option>
                  <option value="INDUSTRIAL">Industrial</option>
                </Select>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-4">
              <div>
                <Label htmlFor="potenciaKwp">Potência (kWp)</Label>
                <Input
                  id="potenciaKwp"
                  name="potenciaKwp"
                  type="number"
                  step="0.1"
                  defaultValue={budget.potenciaKwp ?? ""}
                />
              </div>
              <div>
                <Label htmlFor="bdiPercentual">BDI (%)</Label>
                <Input
                  id="bdiPercentual"
                  name="bdiPercentual"
                  type="number"
                  step="0.1"
                  defaultValue={budget.bdiPercentual}
                />
              </div>
              <div>
                <Label htmlFor="validade">Validade</Label>
                <Input
                  id="validade"
                  name="validade"
                  type="date"
                  defaultValue={toDateInput(budget.validade)}
                />
              </div>
              <div>
                <Label htmlFor="responsavelComercial">Resp. comercial</Label>
                <Input
                  id="responsavelComercial"
                  name="responsavelComercial"
                  defaultValue={budget.responsavelComercial ?? ""}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="enderecoInstalacao">Endereço</Label>
              <Input
                id="enderecoInstalacao"
                name="enderecoInstalacao"
                defaultValue={budget.enderecoInstalacao ?? ""}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="cidadeInstalacao">Cidade</Label>
                <Input
                  id="cidadeInstalacao"
                  name="cidadeInstalacao"
                  defaultValue={budget.cidadeInstalacao ?? ""}
                />
              </div>
              <div>
                <Label htmlFor="estadoInstalacao">UF</Label>
                <Input
                  id="estadoInstalacao"
                  name="estadoInstalacao"
                  maxLength={2}
                  defaultValue={budget.estadoInstalacao ?? ""}
                />
              </div>
              <div>
                <Label htmlFor="cepInstalacao">CEP</Label>
                <Input
                  id="cepInstalacao"
                  name="cepInstalacao"
                  defaultValue={budget.cepInstalacao ?? ""}
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="observacoesTecnicas">Obs. técnicas</Label>
                <Textarea
                  id="observacoesTecnicas"
                  name="observacoesTecnicas"
                  rows={3}
                  defaultValue={budget.observacoesTecnicas ?? ""}
                />
              </div>
              <div>
                <Label htmlFor="observacoesComerciais">Obs. comerciais</Label>
                <Textarea
                  id="observacoesComerciais"
                  name="observacoesComerciais"
                  rows={3}
                  defaultValue={budget.observacoesComerciais ?? ""}
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-4 rounded-lg border border-slate-800 bg-slate-950/50 p-4 text-sm">
              <span>
                Materiais: <strong className="text-amber-400">{formatBRL(budget.subtotalMateriais)}</strong>
              </span>
              <span>
                Serviços: <strong className="text-amber-400">{formatBRL(budget.subtotalServicos)}</strong>
              </span>
              <span>
                Total: <strong className="text-emerald-400">{formatBRL(budget.valorTotal)}</strong>
              </span>
            </div>
            <Button type="submit">Salvar cabeçalho</Button>
          </form>
        </CardContent>
      </Card>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Itens</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            headers={["Categoria", "Descrição", "Qtd", "Unit.", "Total", ""]}
            rows={budget.lineItems.map((item) => [
              budgetLineCategoryLabels[item.categoria],
              item.descricao,
              item.quantidade.toLocaleString("pt-BR"),
              formatBRL(item.valorUnitario),
              formatBRL(item.valorTotal),
              <form key={item.id} action={deleteBudgetLineItem}>
                <input type="hidden" name="id" value={item.id} />
                <input type="hidden" name="budgetId" value={id} />
                <Button type="submit" variant="outline" size="sm">
                  Excluir
                </Button>
              </form>,
            ])}
            emptyMessage="Adicione itens abaixo."
          />

          <form
            action={saveBudgetLineItem}
            className="mt-6 rounded-lg border border-slate-800 bg-slate-950/50 p-4 space-y-3"
          >
            <input type="hidden" name="budgetId" value={id} />
            <p className="text-sm font-medium text-slate-300">Novo item</p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <Label htmlFor="categoria">Categoria</Label>
                <Select id="categoria" name="categoria" defaultValue="MODULO">
                  {Object.entries(budgetLineCategoryLabels).map(([v, l]) => (
                    <option key={v} value={v}>
                      {l}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="descricao">Descrição</Label>
                <Input id="descricao" name="descricao" required placeholder="Módulo 710W bifacial" />
              </div>
              <div>
                <Label htmlFor="marca">Marca</Label>
                <Input id="marca" name="marca" placeholder="Canadian Solar" />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <div>
                <Label htmlFor="quantidade">Quantidade</Label>
                <Input id="quantidade" name="quantidade" type="number" step="0.01" defaultValue="1" required />
              </div>
              <div>
                <Label htmlFor="unidade">Unidade</Label>
                <Input id="unidade" name="unidade" defaultValue="un" />
              </div>
              <div>
                <Label htmlFor="valorUnitario">Valor unit. (R$)</Label>
                <Input id="valorUnitario" name="valorUnitario" type="number" step="0.01" required />
              </div>
              <div>
                <Label htmlFor="potenciaUnitaria">Potência (W)</Label>
                <Input id="potenciaUnitaria" name="potenciaUnitaria" type="number" step="1" placeholder="710" />
              </div>
              <div>
                <Label htmlFor="fornecedorId">Fornecedor</Label>
                <Select id="fornecedorId" name="fornecedorId" defaultValue="">
                  <option value="">—</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nome}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <Button type="submit">Adicionar item</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Plano de recebimento</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            headers={["Tipo", "Descrição", "%", "Valor", "Parcelas", ""]}
            rows={budget.paymentSchedule.map((p) => [
              budgetPaymentTypeLabels[p.tipo],
              p.descricao,
              p.percentual != null ? `${p.percentual}%` : "—",
              formatBRL(p.valor),
              String(p.parcelas),
              <form key={p.id} action={deleteBudgetPaymentSchedule}>
                <input type="hidden" name="id" value={p.id} />
                <input type="hidden" name="budgetId" value={id} />
                <Button type="submit" variant="outline" size="sm">
                  Excluir
                </Button>
              </form>,
            ])}
            emptyMessage="Defina o plano de pagamento abaixo."
          />

          <form
            action={saveBudgetPaymentSchedule}
            className="mt-6 rounded-lg border border-slate-800 bg-slate-950/50 p-4 space-y-3"
          >
            <input type="hidden" name="budgetId" value={id} />
            <p className="text-sm font-medium text-slate-300">Nova parcela / entrada</p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <Label htmlFor="tipo">Tipo</Label>
                <Select id="tipo" name="tipo" defaultValue="ENTRADA">
                  {Object.entries(budgetPaymentTypeLabels).map(([v, l]) => (
                    <option key={v} value={v}>
                      {l}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="sm:col-span-2">
                <Label htmlFor="pay-descricao">Descrição</Label>
                <Input id="pay-descricao" name="descricao" required placeholder="Entrada na assinatura" />
              </div>
              <div>
                <Label htmlFor="percentual">Percentual (%)</Label>
                <Input id="percentual" name="percentual" type="number" step="0.1" placeholder="30" />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <Label htmlFor="valor">Valor fixo (R$)</Label>
                <Input id="valor" name="valor" type="number" step="0.01" placeholder="Se não usar %" />
              </div>
              <div>
                <Label htmlFor="parcelas">Parcelas</Label>
                <Input id="parcelas" name="parcelas" type="number" min="1" defaultValue="1" />
              </div>
              <div>
                <Label htmlFor="diasAposAprovacao">Dias após aprovação</Label>
                <Input id="diasAposAprovacao" name="diasAposAprovacao" type="number" defaultValue="0" />
              </div>
              <div>
                <Label htmlFor="metodoPagamento">Método</Label>
                <Select id="metodoPagamento" name="metodoPagamento" defaultValue="PIX">
                  <option value="">—</option>
                  {Object.entries(paymentMethodLabels).map(([v, l]) => (
                    <option key={v} value={v}>
                      {l}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <Button type="submit">Adicionar ao plano</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
