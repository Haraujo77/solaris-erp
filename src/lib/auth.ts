import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { roleFromMetadata, type SessionUser } from "@/lib/auth-types";

export type { AppRole, SessionUser } from "@/lib/auth-types";
export { ROLE_LABELS } from "@/lib/auth-types";

export async function getSessionUser(): Promise<SessionUser | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  return {
    id: user.id,
    email: user.email ?? "",
    name: (user.user_metadata?.name as string) || user.email || "Usuário",
    role: roleFromMetadata(user.app_metadata),
  };
}

export async function assertAuthenticated(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return user;
}

export async function assertAdmin(): Promise<SessionUser> {
  const user = await assertAuthenticated();
  if (user.role !== "admin") redirect("/");
  return user;
}
