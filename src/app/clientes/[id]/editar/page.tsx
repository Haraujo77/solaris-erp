import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { AuditInfo } from "@/components/audit/audit-info";
import { SavedBanner } from "@/components/ui/saved-banner";
import { updateClient } from "@/lib/master-data-actions";
import { getClientById } from "@/lib/queries";

export default async function EditarClientePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { id } = await params;
  const { saved } = await searchParams;
  let client;
  try {
    client = await getClientById(id);
  } catch {
    notFound();
  }

  return (
    <div>
      <PageHeader
        title={`Editar — ${client.nome}`}
        description="Atualizar dados do cliente"
        actions={
          <Button variant="outline" asChild>
            <Link href="/clientes">Voltar</Link>
          </Button>
        }
      />
      <SavedBanner show={saved === "1"} />
      <AuditInfo entityType="Client" entityId={id} />
      <Card className="max-w-2xl">
        <CardContent className="pt-6">
          <form action={updateClient} className="space-y-4">
            <input type="hidden" name="id" value={client.id} />
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="tipo">Tipo</Label>
                <Select id="tipo" name="tipo" defaultValue={client.tipo} required>
                  <option value="PF">Pessoa Física</option>
                  <option value="PJ">Pessoa Jurídica</option>
                </Select>
              </div>
              <div>
                <Label htmlFor="cpfCnpj">CPF / CNPJ</Label>
                <Input id="cpfCnpj" name="cpfCnpj" required defaultValue={client.cpfCnpj} />
              </div>
            </div>
            <div>
              <Label htmlFor="nome">Nome / Contato</Label>
              <Input id="nome" name="nome" required defaultValue={client.nome} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="razaoSocial">Razão Social</Label>
                <Input id="razaoSocial" name="razaoSocial" defaultValue={client.razaoSocial ?? ""} />
              </div>
              <div>
                <Label htmlFor="nomeFantasia">Nome Fantasia</Label>
                <Input id="nomeFantasia" name="nomeFantasia" defaultValue={client.nomeFantasia ?? ""} />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="email">E-mail</Label>
                <Input id="email" name="email" type="email" defaultValue={client.email ?? ""} />
              </div>
              <div>
                <Label htmlFor="telefone">Telefone</Label>
                <Input id="telefone" name="telefone" defaultValue={client.telefone ?? ""} />
              </div>
            </div>
            <div>
              <Label htmlFor="whatsapp">WhatsApp</Label>
              <Input id="whatsapp" name="whatsapp" defaultValue={client.whatsapp ?? ""} />
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="cep">CEP</Label>
                <Input id="cep" name="cep" defaultValue={client.cep ?? ""} />
              </div>
              <div>
                <Label htmlFor="cidade">Cidade</Label>
                <Input id="cidade" name="cidade" defaultValue={client.cidade ?? ""} />
              </div>
              <div>
                <Label htmlFor="estado">UF</Label>
                <Input id="estado" name="estado" maxLength={2} defaultValue={client.estado ?? ""} />
              </div>
            </div>
            <div>
              <Label htmlFor="endereco">Endereço</Label>
              <Input id="endereco" name="endereco" defaultValue={client.endereco ?? ""} />
            </div>
            <div>
              <Label htmlFor="observacoes">Observações</Label>
              <Textarea id="observacoes" name="observacoes" defaultValue={client.observacoes ?? ""} />
            </div>
            <Button type="submit">Salvar alterações</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
