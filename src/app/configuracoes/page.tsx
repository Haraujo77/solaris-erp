import { PageHeader } from "@/components/layout/page-header";
import { DataTable } from "@/components/financial/data-table";
import { MetricCard } from "@/components/financial/metric-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getCompanySettings, getBankAccounts } from "@/lib/queries";
import { formatBRL, formatCpfCnpj } from "@/lib/format";
import { calcBankBalance } from "@/lib/calculations";
import type { TaxRegime, BankAccountType } from "@/generated/prisma/client";
import Link from "next/link";


const taxRegimeLabels: Record<TaxRegime, string> = {
  SIMPLES_NACIONAL: "Simples Nacional",
  LUCRO_PRESUMIDO: "Lucro Presumido",
  LUCRO_REAL: "Lucro Real",
  MEI: "MEI",
};

const bankAccountTypeLabels: Record<BankAccountType, string> = {
  CONTA_CORRENTE: "Conta corrente",
  POUPANCA: "Poupança",
  CAIXA_FISICO: "Caixa físico",
  INVESTIMENTO: "Investimento",
  CARTAO: "Cartão",
  OUTRO: "Outro",
};

export default async function ConfiguracoesPage() {
  const [settings, bankAccounts] = await Promise.all([
    getCompanySettings(),
    getBankAccounts(),
  ]);

  const saldoTotal = bankAccounts
    .filter((a) => a.ativo)
    .reduce((sum, a) => sum + calcBankBalance(a.saldoInicial, a.movements), 0);

  return (
    <div>
      <PageHeader
        title="Configurações"
        description="Dados da empresa e contas bancárias cadastradas"
        actions={
          <div className="flex flex-wrap gap-2">
            {settings && (
              <Button variant="outline" asChild>
                <Link href="/configuracoes/editar">Editar empresa</Link>
              </Button>
            )}
            <Button asChild>
              <Link href="/configuracoes/contas/novo">Nova conta</Link>
            </Button>
          </div>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <MetricCard title="Contas ativas" value={String(bankAccounts.filter((a) => a.ativo).length)} />
        <MetricCard title="Saldo total" value={formatBRL(saldoTotal)} variant="positive" />
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Empresa</CardTitle>
        </CardHeader>
        <CardContent>
          {settings ? (
            <dl className="grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Razão social</dt>
                <dd className="mt-1 text-sm text-slate-200">{settings.razaoSocial}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Nome fantasia</dt>
                <dd className="mt-1 text-sm text-slate-200">{settings.nomeFantasia ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">CNPJ</dt>
                <dd className="mt-1 text-sm text-slate-200">{formatCpfCnpj(settings.cnpj)}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Regime tributário</dt>
                <dd className="mt-1 text-sm text-slate-200">{taxRegimeLabels[settings.taxRegime]}</dd>
              </div>
            </dl>
          ) : (
            <p className="text-sm text-slate-400">Nenhuma configuração cadastrada.</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Contas bancárias</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            headers={["Nome", "Banco", "Tipo", "Agência", "Conta", "Saldo", "Status"]}
            rows={bankAccounts.map((a) => {
              const saldo = calcBankBalance(a.saldoInicial, a.movements);
              return [
                a.nome,
                a.banco ?? "—",
                bankAccountTypeLabels[a.tipo],
                a.agencia ?? "—",
                a.conta ?? "—",
                formatBRL(saldo),
                <Badge key={a.id} variant={a.ativo ? "success" : "default"}>
                  {a.ativo ? "Ativa" : "Inativa"}
                </Badge>,
              ];
            })}
            rowLinks={bankAccounts.map((a) => `/configuracoes/contas/${a.id}/editar`)}
            emptyMessage="Nenhuma conta bancária cadastrada."
          />
        </CardContent>
      </Card>
    </div>
  );
}
