import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { AuditInfo } from "@/components/audit/audit-info";
import { SavedBanner } from "@/components/ui/saved-banner";
import { updateBankAccount } from "@/lib/master-data-actions";
import { getBankAccountById } from "@/lib/queries";
import type { BankAccountType } from "@/generated/prisma/client";

const bankAccountTypeLabels: Record<BankAccountType, string> = {
  CONTA_CORRENTE: "Conta corrente",
  POUPANCA: "Poupança",
  CAIXA_FISICO: "Caixa físico",
  INVESTIMENTO: "Investimento",
  CARTAO: "Cartão",
  OUTRO: "Outro",
};

export default async function EditarContaBancariaPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  const { id } = await params;
  const { saved } = await searchParams;
  let account;
  try {
    account = await getBankAccountById(id);
  } catch {
    notFound();
  }

  return (
    <div>
      <PageHeader
        title={`Editar — ${account.nome}`}
        description="Atualizar dados da conta bancária"
        actions={
          <Button variant="outline" asChild>
            <Link href="/configuracoes">Voltar</Link>
          </Button>
        }
      />
      <SavedBanner show={saved === "1"} />
      <AuditInfo entityType="BankAccount" entityId={id} />
      <Card className="max-w-2xl">
        <CardContent className="pt-6">
          <form action={updateBankAccount} className="space-y-4">
            <input type="hidden" name="id" value={account.id} />
            <div>
              <Label htmlFor="nome">Nome</Label>
              <Input id="nome" name="nome" required defaultValue={account.nome} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="banco">Banco</Label>
                <Input id="banco" name="banco" defaultValue={account.banco ?? ""} />
              </div>
              <div>
                <Label htmlFor="tipo">Tipo</Label>
                <Select id="tipo" name="tipo" defaultValue={account.tipo} required>
                  {Object.entries(bankAccountTypeLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="agencia">Agência</Label>
                <Input id="agencia" name="agencia" defaultValue={account.agencia ?? ""} />
              </div>
              <div>
                <Label htmlFor="conta">Conta</Label>
                <Input id="conta" name="conta" defaultValue={account.conta ?? ""} />
              </div>
            </div>
            <div>
              <Label htmlFor="saldoInicial">Saldo inicial (R$)</Label>
              <Input
                id="saldoInicial"
                name="saldoInicial"
                type="number"
                step="0.01"
                defaultValue={account.saldoInicial}
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-300">
              <input
                type="checkbox"
                name="ativo"
                defaultChecked={account.ativo}
                className="rounded border-slate-600"
              />
              Conta ativa
            </label>
            <Button type="submit">Salvar alterações</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
