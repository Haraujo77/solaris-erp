import Link from "next/link";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { AuditInfo } from "@/components/audit/audit-info";
import { SavedBanner } from "@/components/ui/saved-banner";
import { updateProLaboreEntry } from "@/lib/record-actions";
import { getEmployees, getProLaboreById } from "@/lib/queries";
import { proLaboreStatusLabels } from "@/lib/labels";

function toInputDate(date: Date | null | undefined) {
  if (!date) return "";
  return format(date, "yyyy-MM-dd");
}

export default async function EditarProLaborePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { id } = await params;
  const { saved } = await searchParams;
  let entry;
  try {
    entry = await getProLaboreById(id);
  } catch {
    notFound();
  }

  const employees = await getEmployees();
  const socios = employees.filter((e) => e.tipoVinculo === "SOCIO");

  return (
    <div>
      <PageHeader
        title={`Editar Pró-labore — ${entry.socio.nome}`}
        description={`Competência ${entry.competencia}`}
        actions={
          <Button variant="outline" asChild>
            <Link href="/pro-labore">Voltar</Link>
          </Button>
        }
      />
      <SavedBanner show={saved === "1"} />
      <AuditInfo entityType="ProLabore" entityId={id} />
      <Card className="max-w-2xl">
        <CardContent className="pt-6">
          <form action={updateProLaboreEntry} className="space-y-4">
            <input type="hidden" name="id" value={entry.id} />
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="socioId">Sócio</Label>
                <Select id="socioId" name="socioId" required defaultValue={entry.socioId}>
                  {socios.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.nome}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="competencia">Competência</Label>
                <Input id="competencia" name="competencia" required defaultValue={entry.competencia} />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="valorBruto">Valor bruto (R$)</Label>
                <Input id="valorBruto" name="valorBruto" type="number" step="0.01" defaultValue={entry.valorBruto} />
              </div>
              <div>
                <Label htmlFor="descontos">Descontos (R$)</Label>
                <Input id="descontos" name="descontos" type="number" step="0.01" defaultValue={entry.descontos} />
              </div>
              <div>
                <Label htmlFor="encargosPrevistos">Encargos previstos (R$)</Label>
                <Input
                  id="encargosPrevistos"
                  name="encargosPrevistos"
                  type="number"
                  step="0.01"
                  defaultValue={entry.encargosPrevistos}
                />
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
                  defaultValue={toInputDate(entry.dataVencimento)}
                />
              </div>
              <div>
                <Label htmlFor="dataPagamento">Pagamento</Label>
                <Input
                  id="dataPagamento"
                  name="dataPagamento"
                  type="date"
                  defaultValue={toInputDate(entry.dataPagamento)}
                />
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select id="status" name="status" defaultValue={entry.status} required>
                  {Object.entries(proLaboreStatusLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="observacoes">Observações</Label>
              <Textarea id="observacoes" name="observacoes" defaultValue={entry.observacoes ?? ""} />
            </div>
            <Button type="submit">Salvar alterações</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
