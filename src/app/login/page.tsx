import { Sun } from "lucide-react";
import { login } from "@/lib/auth-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const params = await searchParams;
  const error = params.error ? decodeURIComponent(params.error) : null;
  const next = params.next ?? "/";

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 p-6">
      <Card className="w-full max-w-md border-slate-800 bg-slate-900 p-8">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500 text-slate-900">
            <Sun className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-100">Solaris ERP</h1>
            <p className="text-sm text-slate-400">Acesso restrito — use suas credenciais</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-800 bg-red-950/50 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        <form action={login} className="space-y-4">
          <input type="hidden" name="next" value={next} />
          <div>
            <label className="mb-1.5 block text-sm text-slate-400" htmlFor="email">
              E-mail
            </label>
            <Input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="voce@empresa.com.br"
              className="border-slate-700 bg-slate-950 text-slate-100"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm text-slate-400" htmlFor="password">
              Senha
            </label>
            <Input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••"
              className="border-slate-700 bg-slate-950 text-slate-100"
            />
          </div>
          <Button type="submit" className="w-full bg-amber-500 text-slate-900 hover:bg-amber-400">
            Entrar
          </Button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-500">
          Contas são criadas pelo administrador. Não há cadastro público.
        </p>
      </Card>
    </div>
  );
}
