import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { createSupplier } from "@/lib/master-data-actions";
import { supplierTypeLabels } from "@/lib/labels";

export default function NovoFornecedorPage() {
  return (
    <div>
      <PageHeader
        title="Novo Fornecedor"
        description="Cadastrar fornecedor ou parceiro comercial"
        actions={
          <Button variant="outline" asChild>
            <Link href="/fornecedores">Voltar</Link>
          </Button>
        }
      />
      <Card className="max-w-2xl">
        <CardContent className="pt-6">
          <form action={createSupplier} className="space-y-4">
            <div>
              <Label htmlFor="nome">Nome</Label>
              <Input id="nome" name="nome" required />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="tipo">Tipo</Label>
                <Select id="tipo" name="tipo" defaultValue="EQUIPAMENTOS" required>
                  {Object.entries(supplierTypeLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="cpfCnpj">CPF / CNPJ</Label>
                <Input id="cpfCnpj" name="cpfCnpj" placeholder="00.000.000/0000-00" />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="razaoSocial">Razão Social</Label>
                <Input id="razaoSocial" name="razaoSocial" />
              </div>
              <div>
                <Label htmlFor="nomeFantasia">Nome Fantasia</Label>
                <Input id="nomeFantasia" name="nomeFantasia" />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="email">E-mail</Label>
                <Input id="email" name="email" type="email" />
              </div>
              <div>
                <Label htmlFor="telefone">Telefone</Label>
                <Input id="telefone" name="telefone" />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="pix">PIX</Label>
                <Input id="pix" name="pix" />
              </div>
              <div>
                <Label htmlFor="prazoMedioPagamento">Prazo médio (dias)</Label>
                <Input id="prazoMedioPagamento" name="prazoMedioPagamento" type="number" min="0" />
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
            <Button type="submit">Salvar fornecedor</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
