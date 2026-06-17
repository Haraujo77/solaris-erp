import Link from "next/link";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { AuditInfo } from "@/components/audit/audit-info";
import { SavedBanner } from "@/components/ui/saved-banner";
import { updateCompanySettings } from "@/lib/master-data-actions";
import { getCompanySettings } from "@/lib/queries";
import type { TaxRegime } from "@/generated/prisma/client";

const taxRegimeLabels: Record<TaxRegime, string> = {
  SIMPLES_NACIONAL: "Simples Nacional",
  LUCRO_PRESUMIDO: "Lucro Presumido",
  LUCRO_REAL: "Lucro Real",
  MEI: "MEI",
};

export default async function EditarEmpresaPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const { saved } = await searchParams;
  const settings = await getCompanySettings();
  if (!settings) redirect("/configuracoes");

  return (
    <div>
      <PageHeader
        title="Editar Empresa"
        description="Atualizar dados cadastrais da empresa"
        actions={
          <Button variant="outline" asChild>
            <Link href="/configuracoes">Voltar</Link>
          </Button>
        }
      />
      <SavedBanner show={saved === "1"} />
      <AuditInfo entityType="CompanySettings" entityId={settings.id} />
      <Card className="max-w-2xl">
        <CardContent className="pt-6">
          <form action={updateCompanySettings} className="space-y-4">
            <input type="hidden" name="id" value={settings.id} />
            <div>
              <Label htmlFor="razaoSocial">Razão social</Label>
              <Input id="razaoSocial" name="razaoSocial" required defaultValue={settings.razaoSocial} />
            </div>
            <div>
              <Label htmlFor="nomeFantasia">Nome fantasia</Label>
              <Input id="nomeFantasia" name="nomeFantasia" defaultValue={settings.nomeFantasia ?? ""} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="cnpj">CNPJ</Label>
                <Input id="cnpj" name="cnpj" defaultValue={settings.cnpj ?? ""} />
              </div>
              <div>
                <Label htmlFor="taxRegime">Regime tributário</Label>
                <Select id="taxRegime" name="taxRegime" defaultValue={settings.taxRegime} required>
                  {Object.entries(taxRegimeLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <Button type="submit">Salvar alterações</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
