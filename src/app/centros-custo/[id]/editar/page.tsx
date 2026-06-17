import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { AuditInfo } from "@/components/audit/audit-info";
import { SavedBanner } from "@/components/ui/saved-banner";
import { updateCostCenter } from "@/lib/master-data-actions";
import { getCostCenterById } from "@/lib/queries";

export default async function EditarCentroCustoPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { id } = await params;
  const { saved } = await searchParams;
  let costCenter;
  try {
    costCenter = await getCostCenterById(id);
  } catch {
    notFound();
  }

  return (
    <div>
      <PageHeader
        title={`Editar — ${costCenter.codigo}`}
        description={costCenter.nome}
        actions={
          <Button variant="outline" asChild>
            <Link href="/centros-custo">Voltar</Link>
          </Button>
        }
      />
      <SavedBanner show={saved === "1"} />
      <AuditInfo entityType="CostCenter" entityId={id} />
      <Card className="max-w-2xl">
        <CardContent className="pt-6">
          <form action={updateCostCenter} className="space-y-4">
            <input type="hidden" name="id" value={costCenter.id} />
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="codigo">Código</Label>
                <Input id="codigo" name="codigo" required defaultValue={costCenter.codigo} />
              </div>
              <div>
                <Label htmlFor="nome">Nome</Label>
                <Input id="nome" name="nome" required defaultValue={costCenter.nome} />
              </div>
            </div>
            <div>
              <Label htmlFor="descricao">Descrição</Label>
              <Textarea id="descricao" name="descricao" defaultValue={costCenter.descricao ?? ""} />
            </div>
            <Button type="submit">Salvar alterações</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
