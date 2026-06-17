import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { createCostCenter } from "@/lib/master-data-actions";

export default function NovoCentroCustoPage() {
  return (
    <div>
      <PageHeader
        title="Novo Centro de Custo"
        description="Cadastrar centro de custo administrativo"
        actions={
          <Button variant="outline" asChild>
            <Link href="/centros-custo">Voltar</Link>
          </Button>
        }
      />
      <Card className="max-w-2xl">
        <CardContent className="pt-6">
          <form action={createCostCenter} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="codigo">Código</Label>
                <Input id="codigo" name="codigo" required placeholder="ADM-001" />
              </div>
              <div>
                <Label htmlFor="nome">Nome</Label>
                <Input id="nome" name="nome" required />
              </div>
            </div>
            <div>
              <Label htmlFor="descricao">Descrição</Label>
              <Textarea id="descricao" name="descricao" />
            </div>
            <Button type="submit">Salvar centro de custo</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
