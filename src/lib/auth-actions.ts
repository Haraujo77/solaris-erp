"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { assertAdmin } from "@/lib/auth";
import { adminCreateUser, createAdminClient } from "@/lib/supabase/admin";
import type { AppRole } from "@/lib/auth-types";

export async function login(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "/");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    redirect(`/login?error=${encodeURIComponent(error.message)}&next=${encodeURIComponent(next)}`);
  }

  redirect(next.startsWith("/") ? next : "/");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function createUser(formData: FormData) {
  await assertAdmin();

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const role = String(formData.get("role") ?? "visualizador") as AppRole;

  if (!email || !password || password.length < 8) {
    redirect("/usuarios/novo?error=senha");
  }

  await adminCreateUser({ email, password, name: name || email, role });
  revalidatePath("/usuarios");
  redirect("/usuarios?created=1");
}

export async function updateUserRole(formData: FormData) {
  await assertAdmin();

  const userId = String(formData.get("userId"));
  const role = String(formData.get("role")) as AppRole;
  const admin = createAdminClient();

  const { error } = await admin.auth.admin.updateUserById(userId, {
    app_metadata: { role },
  });
  if (error) throw new Error(error.message);

  revalidatePath("/usuarios");
}

export async function deactivateUser(formData: FormData) {
  const current = await assertAdmin();
  const userId = String(formData.get("userId"));
  if (userId === current.id) {
    redirect("/usuarios?error=self");
  }

  const admin = createAdminClient();
  const { error } = await admin.auth.admin.updateUserById(userId, {
    ban_duration: "876000h",
  });
  if (error) throw new Error(error.message);

  revalidatePath("/usuarios");
}

export async function reactivateUser(formData: FormData) {
  await assertAdmin();
  const userId = String(formData.get("userId"));
  const admin = createAdminClient();
  const { error } = await admin.auth.admin.updateUserById(userId, {
    ban_duration: "none",
  });
  if (error) throw new Error(error.message);

  revalidatePath("/usuarios");
}
