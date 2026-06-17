import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { createProLaboreEntry } from "@/lib/record-actions";
import { getEmployees } from "@/lib/queries";
import { proLaboreStatusLabels } from "@/lib/labels";

export default async function NovoProLaborePage() {
  const employees = await getEmployees();
  const socios = employees.filter((e) => e.tipoVinculo === "SOCIO");

  return (
    <div>
      <PageHeader
        title="Novo Pró-labore"
        description="Registrar retirada de sócio"
        actions={
          <Button variant="outline" asChild>
            <Link href="/pro-labore">Voltar</Link>
          </Button>
        }
      />
      <Card className="max-w-2xl">
        <CardContent className="pt-6">
          <form action={createProLaboreEntry} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="socioId">Sócio</Label>
                <Select id="socioId" name="socioId" required defaultValue="">
                  <option value="" disabled>
                    Selecione
                  </option>
                  {socios.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.nome}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="competencia">Competência</Label>
                <Input id="competencia" name="competencia" required placeholder="2026-06" />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="valorBruto">Valor bruto (R$)</Label>
                <Input id="valorBruto" name="valorBruto" type="number" step="0.01" defaultValue="0" />
              </div>
              <div>
                <Label htmlFor="descontos">Descontos (R$)</Label>
                <Input id="descontos" name="descontos" type="number" step="0.01" defaultValue="0" />
              </div>
              <div>
                <Label htmlFor="encargosPrevistos">Encargos previstos (R$)</Label>
                <Input id="encargosPrevistos" name="encargosPrevistos" type="number" step="0.01" defaultValue="0" />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="dataVencimento">Vencimento</Label>
                <Input id="dataVencimento" name="dataVencimento" type="date" required />
              </div>
              <div>
                <Label htmlFor="dataPagamento">Pagamento</Label>
                <Input id="dataPagamento" name="dataPagamento" type="date" />
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select id="status" name="status" defaultValue="ABERTA" required>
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
              <Textarea id="observacoes" name="observacoes" />
            </div>
            <Button type="submit">Salvar lançamento</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
