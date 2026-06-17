import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { createServiceProvider } from "@/lib/master-data-actions";
import { contractTypeLabels, providerTypeLabels } from "@/lib/labels";

export default function NovoPrestadorPage() {
  return (
    <div>
      <PageHeader
        title="Novo Prestador"
        description="Cadastrar prestador de serviço externo"
        actions={
          <Button variant="outline" asChild>
            <Link href="/prestadores">Voltar</Link>
          </Button>
        }
      />
      <Card className="max-w-2xl">
        <CardContent className="pt-6">
          <form action={createServiceProvider} className="space-y-4">
            <div>
              <Label htmlFor="nome">Nome</Label>
              <Input id="nome" name="nome" required />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="cpfCnpj">CPF / CNPJ</Label>
                <Input id="cpfCnpj" name="cpfCnpj" />
              </div>
              <div>
                <Label htmlFor="valorPadrao">Valor padrão (R$)</Label>
                <Input id="valorPadrao" name="valorPadrao" type="number" step="0.01" defaultValue="0" />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="tipo">Tipo</Label>
                <Select id="tipo" name="tipo" defaultValue="INSTALADOR" required>
                  {Object.entries(providerTypeLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="tipoContratacao">Contratação</Label>
                <Select id="tipoContratacao" name="tipoContratacao" defaultValue="DIARIA" required>
                  {Object.entries(contractTypeLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="pix">PIX</Label>
                <Input id="pix" name="pix" />
              </div>
              <div className="flex items-end pb-2">
                <label className="flex items-center gap-2 text-sm text-slate-300">
                  <input type="checkbox" name="emiteNotaFiscal" className="rounded border-slate-600" />
                  Emite nota fiscal
                </label>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="banco">Banco</Label>
                <Input id="banco" name="banco" />
              </div>
              <div>
                <Label htmlFor="agencia">Agência</Label>
                <Input id="agencia" name="agencia" />
              </div>
              <div>
                <Label htmlFor="conta">Conta</Label>
                <Input id="conta" name="conta" />
              </div>
            </div>
            <div>
              <Label htmlFor="observacoes">Observações</Label>
              <Textarea id="observacoes" name="observacoes" />
            </div>
            <Button type="submit">Salvar prestador</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
