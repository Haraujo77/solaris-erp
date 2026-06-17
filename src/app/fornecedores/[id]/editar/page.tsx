import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { AuditInfo } from "@/components/audit/audit-info";
import { SavedBanner } from "@/components/ui/saved-banner";
import { updateSupplier } from "@/lib/master-data-actions";
import { getSupplierById } from "@/lib/queries";
import { supplierTypeLabels } from "@/lib/labels";

export default async function EditarFornecedorPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { id } = await params;
  const { saved } = await searchParams;
  let supplier;
  try {
    supplier = await getSupplierById(id);
  } catch {
    notFound();
  }

  return (
    <div>
      <PageHeader
        title={`Editar — ${supplier.nome}`}
        description="Atualizar dados do fornecedor"
        actions={
          <Button variant="outline" asChild>
            <Link href="/fornecedores">Voltar</Link>
          </Button>
        }
      />
      <SavedBanner show={saved === "1"} />
      <AuditInfo entityType="Supplier" entityId={id} />
      <Card className="max-w-2xl">
        <CardContent className="pt-6">
          <form action={updateSupplier} className="space-y-4">
            <input type="hidden" name="id" value={supplier.id} />
            <div>
              <Label htmlFor="nome">Nome</Label>
              <Input id="nome" name="nome" required defaultValue={supplier.nome} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="tipo">Tipo</Label>
                <Select id="tipo" name="tipo" defaultValue={supplier.tipo} required>
                  {Object.entries(supplierTypeLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="cpfCnpj">CPF / CNPJ</Label>
                <Input id="cpfCnpj" name="cpfCnpj" defaultValue={supplier.cpfCnpj ?? ""} />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="razaoSocial">Razão Social</Label>
                <Input id="razaoSocial" name="razaoSocial" defaultValue={supplier.razaoSocial ?? ""} />
              </div>
              <div>
                <Label htmlFor="nomeFantasia">Nome Fantasia</Label>
                <Input id="nomeFantasia" name="nomeFantasia" defaultValue={supplier.nomeFantasia ?? ""} />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="email">E-mail</Label>
                <Input id="email" name="email" type="email" defaultValue={supplier.email ?? ""} />
              </div>
              <div>
                <Label htmlFor="telefone">Telefone</Label>
                <Input id="telefone" name="telefone" defaultValue={supplier.telefone ?? ""} />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="pix">PIX</Label>
                <Input id="pix" name="pix" defaultValue={supplier.pix ?? ""} />
              </div>
              <div>
                <Label htmlFor="prazoMedioPagamento">Prazo médio (dias)</Label>
                <Input
                  id="prazoMedioPagamento"
                  name="prazoMedioPagamento"
                  type="number"
                  min="0"
                  defaultValue={supplier.prazoMedioPagamento ?? ""}
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="banco">Banco</Label>
                <Input id="banco" name="banco" defaultValue={supplier.banco ?? ""} />
              </div>
              <div>
                <Label htmlFor="agencia">Agência</Label>
                <Input id="agencia" name="agencia" defaultValue={supplier.agencia ?? ""} />
              </div>
              <div>
                <Label htmlFor="conta">Conta</Label>
                <Input id="conta" name="conta" defaultValue={supplier.conta ?? ""} />
              </div>
            </div>
            <div>
              <Label htmlFor="observacoes">Observações</Label>
              <Textarea id="observacoes" name="observacoes" defaultValue={supplier.observacoes ?? ""} />
            </div>
            <Button type="submit">Salvar alterações</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
