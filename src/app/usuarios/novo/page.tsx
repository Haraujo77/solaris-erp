import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { assertAdmin } from "@/lib/auth";
import { createUser } from "@/lib/auth-actions";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

const roles = [
  { value: "admin", label: "Administrador — acesso total + usuários" },
  { value: "financeiro", label: "Financeiro — contas, folha, DRE" },
  { value: "comercial", label: "Comercial — orçamentos, clientes, projetos" },
  { value: "visualizador", label: "Visualizador — somente leitura" },
];

export default async function NovoUsuarioPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  await assertAdmin();
  const params = await searchParams;

  return (
    <div>
      <PageHeader
        title="Novo usuário"
        description="Crie uma conta de acesso. O usuário não poderá se auto-cadastrar."
      />

      <Button asChild variant="ghost" className="mb-6 text-slate-400">
        <Link href="/usuarios">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Voltar
        </Link>
      </Button>

      {params.error && (
        <div className="mb-4 rounded-lg border border-red-800 bg-red-950/50 px-4 py-3 text-sm text-red-300">
          Verifique os dados. A senha deve ter pelo menos 8 caracteres.
        </div>
      )}

      <Card className="max-w-lg border-slate-800 bg-slate-900 p-6">
        <form action={createUser} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm text-slate-400" htmlFor="name">
              Nome
            </label>
            <Input id="name" name="name" required className="border-slate-700 bg-slate-950" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm text-slate-400" htmlFor="email">
              E-mail
            </label>
            <Input
              id="email"
              name="email"
              type="email"
              required
              className="border-slate-700 bg-slate-950"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm text-slate-400" htmlFor="password">
              Senha inicial
            </label>
            <Input
              id="password"
              name="password"
              type="password"
              required
              minLength={8}
              className="border-slate-700 bg-slate-950"
            />
            <p className="mt-1 text-xs text-slate-500">Mínimo 8 caracteres. Informe ao usuário.</p>
          </div>
          <div>
            <label className="mb-1.5 block text-sm text-slate-400" htmlFor="role">
              Papel
            </label>
            <select
              id="role"
              name="role"
              className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100"
              defaultValue="financeiro"
            >
              {roles.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
          <Button type="submit" className="bg-amber-500 text-slate-900 hover:bg-amber-400">
            Criar usuário
          </Button>
        </form>
      </Card>
    </div>
  );
}
