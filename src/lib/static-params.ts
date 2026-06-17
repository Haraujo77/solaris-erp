import { prisma } from "./prisma";

export async function allProjectIds() {
  try {
    const rows = await prisma.project.findMany({ select: { id: true } });
    return rows.map((p) => ({ id: p.id }));
  } catch {
    return [];
  }
}

export async function allBudgetIds() {
  try {
    const rows = await prisma.budget.findMany({ select: { id: true } });
    return rows.map((b) => ({ id: b.id }));
  } catch {
    return [];
  }
}

export async function allProjectBudgetItemParams() {
  try {
    const rows = await prisma.projectBudgetItem.findMany({
      select: { id: true, projectId: true },
    });
    return rows.map((r) => ({ id: r.projectId, itemId: r.id }));
  } catch {
    return [];
  }
}

export async function allLaborParams() {
  try {
    const rows = await prisma.projectLaborAllocation.findMany({
      select: { id: true, projectId: true },
    });
    return rows.map((r) => ({ id: r.projectId, itemId: r.id }));
  } catch {
    return [];
  }
}

export async function allReceivableParams() {
  try {
    const rows = await prisma.accountsReceivable.findMany({
      select: { id: true, projectId: true },
      where: { projectId: { not: null } },
    });
    return rows
      .filter((r) => r.projectId)
      .map((r) => ({ id: r.projectId!, itemId: r.id }));
  } catch {
    return [];
  }
}

export async function allPayableParams() {
  try {
    const rows = await prisma.accountsPayable.findMany({
      select: { id: true, projectId: true },
      where: { projectId: { not: null } },
    });
    return rows
      .filter((p) => p.projectId)
      .map((p) => ({ id: p.projectId!, itemId: p.id }));
  } catch {
    return [];
  }
}
