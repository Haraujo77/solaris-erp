import { createClient } from "@supabase/supabase-js";
import type { AppRole } from "@/lib/auth-types";

export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("Supabase admin não configurado");
  }
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export type CreateUserInput = {
  email: string;
  password: string;
  name: string;
  role: AppRole;
};

export async function adminCreateUser(input: CreateUserInput) {
  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.createUser({
    email: input.email,
    password: input.password,
    email_confirm: true,
    user_metadata: { name: input.name },
    app_metadata: { role: input.role },
  });
  if (error) throw new Error(error.message);
  return data.user;
}
