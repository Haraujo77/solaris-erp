import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { createBankAccount } from "@/lib/master-data-actions";
import type { BankAccountType } from "@/generated/prisma/client";

const bankAccountTypeLabels: Record<BankAccountType, string> = {
  CONTA_CORRENTE: "Conta corrente",
  POUPANCA: "Poupança",
  CAIXA_FISICO: "Caixa físico",
  INVESTIMENTO: "Investimento",
  CARTAO: "Cartão",
  OUTRO: "Outro",
};

export default function NovaContaBancariaPage() {
  return (
    <div>
      <PageHeader
        title="Nova Conta Bancária"
        description="Cadastrar conta bancária ou caixa"
        actions={
          <Button variant="outline" asChild>
            <Link href="/configuracoes">Voltar</Link>
          </Button>
        }
      />
      <Card className="max-w-2xl">
        <CardContent className="pt-6">
          <form action={createBankAccount} className="space-y-4">
            <div>
              <Label htmlFor="nome">Nome</Label>
              <Input id="nome" name="nome" required placeholder="Conta principal" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="banco">Banco</Label>
                <Input id="banco" name="banco" />
              </div>
              <div>
                <Label htmlFor="tipo">Tipo</Label>
                <Select id="tipo" name="tipo" defaultValue="CONTA_CORRENTE" required>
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
                <Input id="agencia" name="agencia" />
              </div>
              <div>
                <Label htmlFor="conta">Conta</Label>
                <Input id="conta" name="conta" />
              </div>
            </div>
            <div>
              <Label htmlFor="saldoInicial">Saldo inicial (R$)</Label>
              <Input id="saldoInicial" name="saldoInicial" type="number" step="0.01" defaultValue="0" />
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-300">
              <input type="checkbox" name="ativo" defaultChecked className="rounded border-slate-600" />
              Conta ativa
            </label>
            <Button type="submit">Salvar conta</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
