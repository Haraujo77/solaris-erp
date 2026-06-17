import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { createAdminExpenseEntry } from "@/lib/record-actions";
import { getCostCenters, getSuppliers } from "@/lib/queries";
import { expenseCategoryLabels, expenseStatusLabels } from "@/lib/labels";
import type { ExpensePeriodicity } from "@/generated/prisma/client";

const expensePeriodicityLabels: Record<ExpensePeriodicity, string> = {
  MENSAL: "Mensal",
  SEMANAL: "Semanal",
  ANUAL: "Anual",
  UNICA: "Única",
};

export default async function NovaDespesaPage() {
  const [suppliers, costCenters] = await Promise.all([getSuppliers(), getCostCenters()]);

  return (
    <div>
      <PageHeader
        title="Nova Despesa Administrativa"
        description="Registrar despesa fixa ou variável"
        actions={
          <Button variant="outline" asChild>
            <Link href="/despesas">Voltar</Link>
          </Button>
        }
      />
      <Card className="max-w-2xl">
        <CardContent className="pt-6">
          <form action={createAdminExpenseEntry} className="space-y-4">
            <div>
              <Label htmlFor="descricao">Descrição</Label>
              <Input id="descricao" name="descricao" required />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="categoria">Categoria</Label>
                <Select id="categoria" name="categoria" defaultValue="OUTROS" required>
                  {Object.entries(expenseCategoryLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="valor">Valor (R$)</Label>
                <Input id="valor" name="valor" type="number" step="0.01" defaultValue="0" />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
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
              <div>
                <Label htmlFor="costCenterId">Centro de custo</Label>
                <Select id="costCenterId" name="costCenterId" defaultValue="">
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
                <Select id="periodicidade" name="periodicidade" defaultValue="UNICA" required>
                  {Object.entries(expensePeriodicityLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="dataVencimento">Vencimento</Label>
                <Input id="dataVencimento" name="dataVencimento" type="date" required />
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select id="status" name="status" defaultValue="ABERTA" required>
                  {Object.entries(expenseStatusLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-300">
              <input type="checkbox" name="recorrente" className="rounded border-slate-600" />
              Despesa recorrente
            </label>
            <div>
              <Label htmlFor="observacoes">Observações</Label>
              <Textarea id="observacoes" name="observacoes" />
            </div>
            <Button type="submit">Salvar despesa</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
