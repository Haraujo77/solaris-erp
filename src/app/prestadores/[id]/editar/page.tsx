import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { AuditInfo } from "@/components/audit/audit-info";
import { SavedBanner } from "@/components/ui/saved-banner";
import { updateServiceProvider } from "@/lib/master-data-actions";
import { getProviderById } from "@/lib/queries";
import { contractTypeLabels, providerTypeLabels } from "@/lib/labels";

export default async function EditarPrestadorPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { id } = await params;
  const { saved } = await searchParams;
  let provider;
  try {
    provider = await getProviderById(id);
  } catch {
    notFound();
  }

  return (
    <div>
      <PageHeader
        title={`Editar — ${provider.nome}`}
        description="Atualizar dados do prestador"
        actions={
          <Button variant="outline" asChild>
            <Link href="/prestadores">Voltar</Link>
          </Button>
        }
      />
      <SavedBanner show={saved === "1"} />
      <AuditInfo entityType="ServiceProvider" entityId={id} />
      <Card className="max-w-2xl">
        <CardContent className="pt-6">
          <form action={updateServiceProvider} className="space-y-4">
            <input type="hidden" name="id" value={provider.id} />
            <div>
              <Label htmlFor="nome">Nome</Label>
              <Input id="nome" name="nome" required defaultValue={provider.nome} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="cpfCnpj">CPF / CNPJ</Label>
                <Input id="cpfCnpj" name="cpfCnpj" defaultValue={provider.cpfCnpj ?? ""} />
              </div>
              <div>
                <Label htmlFor="valorPadrao">Valor padrão (R$)</Label>
                <Input
                  id="valorPadrao"
                  name="valorPadrao"
                  type="number"
                  step="0.01"
                  defaultValue={provider.valorPadrao}
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="tipo">Tipo</Label>
                <Select id="tipo" name="tipo" defaultValue={provider.tipo} required>
                  {Object.entries(providerTypeLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="tipoContratacao">Contratação</Label>
                <Select id="tipoContratacao" name="tipoContratacao" defaultValue={provider.tipoContratacao} required>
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
                <Input id="pix" name="pix" defaultValue={provider.pix ?? ""} />
              </div>
              <div className="flex items-end pb-2">
                <label className="flex items-center gap-2 text-sm text-slate-300">
                  <input
                    type="checkbox"
                    name="emiteNotaFiscal"
                    defaultChecked={provider.emiteNotaFiscal}
                    className="rounded border-slate-600"
                  />
                  Emite nota fiscal
                </label>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="banco">Banco</Label>
                <Input id="banco" name="banco" defaultValue={provider.banco ?? ""} />
              </div>
              <div>
                <Label htmlFor="agencia">Agência</Label>
                <Input id="agencia" name="agencia" defaultValue={provider.agencia ?? ""} />
              </div>
              <div>
                <Label htmlFor="conta">Conta</Label>
                <Input id="conta" name="conta" defaultValue={provider.conta ?? ""} />
              </div>
            </div>
            <div>
              <Label htmlFor="observacoes">Observações</Label>
              <Textarea id="observacoes" name="observacoes" defaultValue={provider.observacoes ?? ""} />
            </div>
            <Button type="submit">Salvar alterações</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
