export type AppRole = "admin" | "financeiro" | "comercial" | "visualizador";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: AppRole;
};

export const ROLE_LABELS: Record<AppRole, string> = {
  admin: "Administrador",
  financeiro: "Financeiro",
  comercial: "Comercial",
  visualizador: "Visualizador",
};

export function roleFromMetadata(metadata: Record<string, unknown> | undefined): AppRole {
  const role = metadata?.role;
  if (role === "admin" || role === "financeiro" || role === "comercial" || role === "visualizador") {
    return role;
  }
  return "visualizador";
}
