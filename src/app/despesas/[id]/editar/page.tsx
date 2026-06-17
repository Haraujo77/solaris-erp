import Link from "next/link";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { AuditInfo } from "@/components/audit/audit-info";
import { SavedBanner } from "@/components/ui/saved-banner";
import { updateAdminExpenseEntry } from "@/lib/record-actions";
import { getAdminExpenseById, getCostCenters, getSuppliers } from "@/lib/queries";
import { expenseCategoryLabels, expenseStatusLabels } from "@/lib/labels";
import type { ExpensePeriodicity } from "@/generated/prisma/client";

const expensePeriodicityLabels: Record<ExpensePeriodicity, string> = {
  MENSAL: "Mensal",
  SEMANAL: "Semanal",
  ANUAL: "Anual",
  UNICA: "Única",
};

function toInputDate(date: Date | null | undefined) {
  if (!date) return "";
  return format(date, "yyyy-MM-dd");
}

export default async function EditarDespesaPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { id } = await params;
  const { saved } = await searchParams;
  let expense;
  try {
    expense = await getAdminExpenseById(id);
  } catch {
    notFound();
  }

  const [suppliers, costCenters] = await Promise.all([getSuppliers(), getCostCenters()]);

  return (
    <div>
      <PageHeader
        title="Editar Despesa"
        description={expense.descricao}
        actions={
          <Button variant="outline" asChild>
            <Link href="/despesas">Voltar</Link>
          </Button>
        }
      />
      <SavedBanner show={saved === "1"} />
      <AuditInfo entityType="AdminExpense" entityId={id} />
      <Card className="max-w-2xl">
        <CardContent className="pt-6">
          <form action={updateAdminExpenseEntry} className="space-y-4">
            <input type="hidden" name="id" value={expense.id} />
            <div>
              <Label htmlFor="descricao">Descrição</Label>
              <Input id="descricao" name="descricao" required defaultValue={expense.descricao} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="categoria">Categoria</Label>
                <Select id="categoria" name="categoria" defaultValue={expense.categoria} required>
                  {Object.entries(expenseCategoryLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="valor">Valor (R$)</Label>
                <Input id="valor" name="valor" type="number" step="0.01" defaultValue={expense.valor} />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="fornecedorId">Fornecedor</Label>
                <Select id="fornecedorId" name="fornecedorId" defaultValue={expense.fornecedorId ?? ""}>
                  <option value="">—</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nome}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="costCenterId">Centro de custo</Label>
                <Select id="costCenterId" name="costCenterId" defaultValue={expense.costCenterId ?? ""}>
                  <option value="">—</option>
                  {costCenters.map((cc) => (
                    <option key={cc.id} value={cc.id}>
                      {cc.codigo} — {cc.nome}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="periodicidade">Periodicidade</Label>
                <Select id="periodicidade" name="periodicidade" defaultValue={expense.periodicidade} required>
                  {Object.entries(expensePeriodicityLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="dataVencimento">Vencimento</Label>
                <Input
                  id="dataVencimento"
                  name="dataVencimento"
                  type="date"
                  required
                  defaultValue={toInputDate(expense.dataVencimento)}
                />
              </div>
              <div>
                <Label htmlFor="dataPagamento">Pagamento</Label>
                <Input
                  id="dataPagamento"
                  name="dataPagamento"
                  type="date"
                  defaultValue={toInputDate(expense.dataPagamento)}
                />
              </div>
            </div>
            <div>
              <Label htmlFor="status">Status</Label>
              <Select id="status" name="status" defaultValue={expense.status} required>
                {Object.entries(expenseStatusLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-300">
              <input
                type="checkbox"
                name="recorrente"
                defaultChecked={expense.recorrente}
                className="rounded border-slate-600"
              />
              Despesa recorrente
            </label>
            <div>
              <Label htmlFor="observacoes">Observações</Label>
              <Textarea id="observacoes" name="observacoes" defaultValue={expense.observacoes ?? ""} />
            </div>
            <Button type="submit">Salvar alterações</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
