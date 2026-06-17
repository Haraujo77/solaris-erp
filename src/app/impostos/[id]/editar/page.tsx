import Link from "next/link";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { AuditInfo } from "@/components/audit/audit-info";
import { SavedBanner } from "@/components/ui/saved-banner";
import { updateTaxEntry } from "@/lib/record-actions";
import { getCostCenters, getProjectsForFilter, getTaxById } from "@/lib/queries";
import { taxStatusLabels, taxTypeLabels } from "@/lib/labels";

function toInputDate(date: Date | null | undefined) {
  if (!date) return "";
  return format(date, "yyyy-MM-dd");
}

export default async function EditarImpostoPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { id } = await params;
  const { saved } = await searchParams;
  let tax;
  try {
    tax = await getTaxById(id);
  } catch {
    notFound();
  }

  const [projects, costCenters] = await Promise.all([getProjectsForFilter(), getCostCenters()]);

  return (
    <div>
      <PageHeader
        title={`Editar — ${taxTypeLabels[tax.tipo]}`}
        description={tax.descricao}
        actions={
          <Button variant="outline" asChild>
            <Link href="/impostos">Voltar</Link>
          </Button>
        }
      />
      <SavedBanner show={saved === "1"} />
      <AuditInfo entityType="TaxObligation" entityId={id} />
      <Card className="max-w-2xl">
        <CardContent className="pt-6">
          <form action={updateTaxEntry} className="space-y-4">
            <input type="hidden" name="id" value={tax.id} />
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="tipo">Tipo</Label>
                <Select id="tipo" name="tipo" defaultValue={tax.tipo} required>
                  {Object.entries(taxTypeLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="competencia">Competência</Label>
                <Input id="competencia" name="competencia" required defaultValue={tax.competencia} />
              </div>
            </div>
            <div>
              <Label htmlFor="descricao">Descrição</Label>
              <Input id="descricao" name="descricao" required defaultValue={tax.descricao} />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="baseCalculo">Base de cálculo (R$)</Label>
                <Input
                  id="baseCalculo"
                  name="baseCalculo"
                  type="number"
                  step="0.01"
                  defaultValue={tax.baseCalculo ?? ""}
                />
              </div>
              <div>
                <Label htmlFor="aliquota">Alíquota (%)</Label>
                <Input id="aliquota" name="aliquota" type="number" step="0.01" defaultValue={tax.aliquota ?? ""} />
              </div>
              <div>
                <Label htmlFor="valor">Valor (R$)</Label>
                <Input id="valor" name="valor" type="number" step="0.01" defaultValue={tax.valor} />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="dataVencimento">Vencimento</Label>
                <Input
                  id="dataVencimento"
                  name="dataVencimento"
                  type="date"
                  required
                  defaultValue={toInputDate(tax.dataVencimento)}
                />
              </div>
              <div>
                <Label htmlFor="dataPagamento">Pagamento</Label>
                <Input
                  id="dataPagamento"
                  name="dataPagamento"
                  type="date"
                  defaultValue={toInputDate(tax.dataPagamento)}
                />
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select id="status" name="status" defaultValue={tax.status} required>
                  {Object.entries(taxStatusLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="projectId">Projeto</Label>
                <Select id="projectId" name="projectId" defaultValue={tax.projectId ?? ""}>
                  <option value="">—</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.codigo} — {p.nome}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="costCenterId">Centro de custo</Label>
                <Select id="costCenterId" name="costCenterId" defaultValue={tax.costCenterId ?? ""}>
                  <option value="">—</option>
                  {costCenters.map((cc) => (
                    <option key={cc.id} value={cc.id}>
                      {cc.codigo} — {cc.nome}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="observacoes">Observações</Label>
              <Textarea id="observacoes" name="observacoes" defaultValue={tax.observacoes ?? ""} />
            </div>
            <Button type="submit">Salvar alterações</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
