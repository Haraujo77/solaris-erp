import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { createClient } from "@/lib/actions";
import Link from "next/link";


export default function NovoClientePage() {
  return (
    <div>
      <PageHeader
        title="Novo Cliente"
        description="Cadastrar cliente pessoa física ou jurídica"
        actions={<Button variant="outline" asChild><Link href="/clientes">Voltar</Link></Button>}
      />
      <Card className="max-w-2xl">
        <CardContent className="pt-6">
          <form action={createClient} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="tipo">Tipo</Label>
                <Select id="tipo" name="tipo" defaultValue="PF" required>
                  <option value="PF">Pessoa Física</option>
                  <option value="PJ">Pessoa Jurídica</option>
                </Select>
              </div>
              <div>
                <Label htmlFor="cpfCnpj">CPF / CNPJ</Label>
                <Input id="cpfCnpj" name="cpfCnpj" required placeholder="000.000.000-00" />
              </div>
            </div>
            <div>
              <Label htmlFor="nome">Nome / Contato</Label>
              <Input id="nome" name="nome" required />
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
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <Label htmlFor="cep">CEP</Label>
                <Input id="cep" name="cep" />
              </div>
              <div>
                <Label htmlFor="cidade">Cidade</Label>
                <Input id="cidade" name="cidade" />
              </div>
              <div>
                <Label htmlFor="estado">UF</Label>
                <Input id="estado" name="estado" maxLength={2} />
              </div>
            </div>
            <div>
              <Label htmlFor="endereco">Endereço</Label>
              <Input id="endereco" name="endereco" />
            </div>
            <div>
              <Label htmlFor="observacoes">Observações</Label>
              <Textarea id="observacoes" name="observacoes" />
            </div>
            <Button type="submit">Salvar cliente</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
