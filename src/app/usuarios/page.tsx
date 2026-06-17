import Link from "next/link";
import { UserPlus } from "lucide-react";
import { assertAdmin } from "@/lib/auth";
import { ROLE_LABELS } from "@/lib/auth-types";
import { createAdminClient } from "@/lib/supabase/admin";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UserRoleForm } from "@/components/auth/user-role-form";
import { UserStatusActions } from "@/components/auth/user-status-actions";

export default async function UsuariosPage({
  searchParams,
}: {
  searchParams: Promise<{ created?: string; error?: string }>;
}) {
  await assertAdmin();
  const params = await searchParams;

  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.listUsers({ perPage: 100 });
  if (error) throw new Error(error.message);

  const users = (data.users ?? []).sort((a, b) =>
    (a.email ?? "").localeCompare(b.email ?? "")
  );

  return (
    <div>
      <PageHeader
        title="Usuários"
        description="Gerencie acessos ao sistema. Apenas administradores podem criar contas."
        actions={
          <Button asChild className="bg-amber-500 text-slate-900 hover:bg-amber-400">
            <Link href="/usuarios/novo">
              <UserPlus className="mr-2 h-4 w-4" />
              Novo usuário
            </Link>
          </Button>
        }
      />

      {params.created && (
        <div className="mb-4 rounded-lg border border-emerald-800 bg-emerald-950/40 px-4 py-3 text-sm text-emerald-300">
          Usuário criado com sucesso.
        </div>
      )}
      {params.error === "self" && (
        <div className="mb-4 rounded-lg border border-red-800 bg-red-950/50 px-4 py-3 text-sm text-red-300">
          Você não pode desativar sua própria conta.
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-800">
        <table className="w-full text-sm">
          <thead className="bg-slate-900 text-left text-slate-400">
            <tr>
              <th className="px-4 py-3 font-medium">Nome</th>
              <th className="px-4 py-3 font-medium">E-mail</th>
              <th className="px-4 py-3 font-medium">Papel</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800 bg-slate-950">
            {users.map((user) => {
              const role = (user.app_metadata?.role as keyof typeof ROLE_LABELS) ?? "visualizador";
              const banned = Boolean(user.banned_until);
              const name = (user.user_metadata?.name as string) || user.email || "—";
              return (
                <tr key={user.id} className="text-slate-200">
                  <td className="px-4 py-3">{name}</td>
                  <td className="px-4 py-3 text-slate-400">{user.email}</td>
                  <td className="px-4 py-3">
                    <UserRoleForm userId={user.id} currentRole={role} />
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={banned ? "danger" : "success"}>
                      {banned ? "Inativo" : "Ativo"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <UserStatusActions userId={user.id} banned={banned} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
