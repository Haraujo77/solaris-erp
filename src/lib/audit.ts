import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export type AuditAction = "CREATE" | "UPDATE" | "DELETE";

export async function recordAudit(
  entityType: string,
  entityId: string,
  action: AuditAction
) {
  const user = await getSessionUser();
  if (!user) return;

  await prisma.auditLog.create({
    data: {
      entityType,
      entityId,
      action,
      userEmail: user.email,
      userName: user.name,
    },
  });
}

export async function getEntityAudit(entityType: string, entityId: string) {
  return prisma.auditLog.findMany({
    where: { entityType, entityId },
    orderBy: { createdAt: "desc" },
    take: 15,
  });
}

export async function getLastAudit(entityType: string, entityId: string) {
  return prisma.auditLog.findFirst({
    where: { entityType, entityId },
    orderBy: { createdAt: "desc" },
  });
}
