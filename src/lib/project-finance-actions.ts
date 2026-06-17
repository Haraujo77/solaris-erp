"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { assertAuthenticated } from "./auth";
import { recordAudit } from "./audit";
import { prisma } from "./prisma";

function revalidateProject(projectId: string) {
  revalidatePath(`/projetos/${projectId}`);
  revalidatePath(`/projetos/${projectId}/financeiro`);
  revalidatePath("/projetos");
  revalidatePath("/contas-receber");
  revalidatePath("/contas-pagar");
  revalidatePath("/");
}

// ─── Orçamento previsto ───────────────────────────────────────────────────────

export async function saveBudgetItem(formData: FormData) {
  await assertAuthenticated();
  const projectId = String(formData.get("projectId"));
  const id = String(formData.get("id") || "");
  const data = {
    projectId,
    descricao: String(formData.get("descricao")),
    tipo: String(formData.get("tipo")) as never,
    valorPrevisto: parseFloat(String(formData.get("valorPrevisto") || "0")),
    valorReal: parseFloat(String(formData.get("valorReal") || "0")),
    observacoes: String(formData.get("observacoes") || "") || null,
  };

  if (id) {
    await prisma.projectBudgetItem.update({ where: { id }, data });
    await recordAudit("ProjectBudgetItem", id, "UPDATE");
  } else {
    const item = await prisma.projectBudgetItem.create({ data });
    await recordAudit("ProjectBudgetItem", item.id, "CREATE");
  }

  revalidateProject(projectId);
  redirect(`/projetos/${projectId}/financeiro#orcamento`);
}

export async function deleteBudgetItem(formData: FormData) {
  await assertAuthenticated();
  const id = String(formData.get("id"));
  const projectId = String(formData.get("projectId"));
  await prisma.projectBudgetItem.delete({ where: { id } });
  await recordAudit("ProjectBudgetItem", id, "DELETE");
  revalidateProject(projectId);
  redirect(`/projetos/${projectId}/financeiro#orcamento`);
}

// ─── Mão de obra ─────────────────────────────────────────────────────────────

export async function saveLaborAllocation(formData: FormData) {
  await assertAuthenticated();
  const projectId = String(formData.get("projectId"));
  const id = String(formData.get("id") || "");
  const employeeId = String(formData.get("employeeId") || "") || null;
  const providerId = String(formData.get("providerId") || "") || null;

  const data = {
    projectId,
    descricao: String(formData.get("descricao")),
    employeeId,
    providerId,
    dias: parseFloat(String(formData.get("dias") || "0")) || null,
    horas: parseFloat(String(formData.get("horas") || "0")) || null,
    valorPrevisto: parseFloat(String(formData.get("valorPrevisto") || "0")),
    valorReal: parseFloat(String(formData.get("valorReal") || "0")),
    observacoes: String(formData.get("observacoes") || "") || null,
  };

  if (id) {
    await prisma.projectLaborAllocation.update({ where: { id }, data });
    await recordAudit("ProjectLaborAllocation", id, "UPDATE");
  } else {
    const item = await prisma.projectLaborAllocation.create({ data });
    await recordAudit("ProjectLaborAllocation", item.id, "CREATE");
  }

  revalidateProject(projectId);
  redirect(`/projetos/${projectId}/financeiro#mao-de-obra`);
}

export async function deleteLaborAllocation(formData: FormData) {
  await assertAuthenticated();
  const id = String(formData.get("id"));
  const projectId = String(formData.get("projectId"));
  await prisma.projectLaborAllocation.delete({ where: { id } });
  await recordAudit("ProjectLaborAllocation", id, "DELETE");
  revalidateProject(projectId);
  redirect(`/projetos/${projectId}/financeiro#mao-de-obra`);
}

// ─── Contas a receber do projeto ─────────────────────────────────────────────

export async function saveProjectReceivable(formData: FormData) {
  await assertAuthenticated();
  const projectId = String(formData.get("projectId"));
  const id = String(formData.get("id") || "");
  const valorBruto = parseFloat(String(formData.get("valorBruto")));
  const descontos = parseFloat(String(formData.get("descontos") || "0"));
  const valorLiquido = valorBruto - descontos;
  const clientId = String(formData.get("clientId"));

  const data = {
    projectId,
    clientId,
    descricao: String(formData.get("descricao")),
    valorBruto,
    descontos,
    valorLiquido,
    dataCompetencia: new Date(String(formData.get("dataCompetencia"))),
    dataVencimento: new Date(String(formData.get("dataVencimento"))),
    metodoRecebimento: (String(formData.get("metodo") || "PIX")) as never,
    notaFiscalEmitida: formData.get("notaFiscalEmitida") === "on",
    numeroNotaFiscal: String(formData.get("numeroNotaFiscal") || "") || null,
    observacoes: String(formData.get("observacoes") || "") || null,
  };

  if (id) {
    const existing = await prisma.accountsReceivable.findUniqueOrThrow({
      where: { id },
    });
    await prisma.accountsReceivable.update({
      where: { id },
      data: {
        ...data,
        valorRecebido: existing.valorRecebido,
        status: existing.status,
      },
    });
    await recordAudit("AccountsReceivable", id, "UPDATE");
  } else {
    const item = await prisma.accountsReceivable.create({
      data: { ...data, status: "ABERTA", valorRecebido: 0 },
    });
    await recordAudit("AccountsReceivable", item.id, "CREATE");
  }

  revalidateProject(projectId);
  redirect(`/projetos/${projectId}/financeiro#receber`);
}

export async function deleteProjectReceivable(formData: FormData) {
  await assertAuthenticated();
  const id = String(formData.get("id"));
  const projectId = String(formData.get("projectId"));
  await prisma.accountsReceivable.delete({ where: { id } });
  await recordAudit("AccountsReceivable", id, "DELETE");
  revalidateProject(projectId);
  redirect(`/projetos/${projectId}/financeiro#receber`);
}

// ─── Contas a pagar do projeto ───────────────────────────────────────────────

export async function saveProjectPayable(formData: FormData) {
  await assertAuthenticated();
  const projectId = String(formData.get("projectId"));
  const id = String(formData.get("id") || "");
  const valorBruto = parseFloat(String(formData.get("valorBruto")));
  const descontos = parseFloat(String(formData.get("descontos") || "0"));
  const valorLiquido = valorBruto - descontos;
  const fornecedorId = String(formData.get("fornecedorId") || "") || null;

  const data = {
    projectId,
    origem: "PROJETO" as const,
    fornecedorId,
    descricao: String(formData.get("descricao")),
    valorBruto,
    descontos,
    valorLiquido,
    dataCompetencia: new Date(String(formData.get("dataCompetencia"))),
    dataVencimento: new Date(String(formData.get("dataVencimento"))),
    metodoPagamento: (String(formData.get("metodo") || "PIX")) as never,
    observacoes: String(formData.get("observacoes") || "") || null,
  };

  if (id) {
    const existing = await prisma.accountsPayable.findUniqueOrThrow({
      where: { id },
    });
    await prisma.accountsPayable.update({
      where: { id },
      data: {
        ...data,
        valorPago: existing.valorPago,
        status: existing.status,
      },
    });
    await recordAudit("AccountsPayable", id, "UPDATE");
  } else {
    const item = await prisma.accountsPayable.create({
      data: { ...data, status: "ABERTA", valorPago: 0 },
    });
    await recordAudit("AccountsPayable", item.id, "CREATE");
  }

  revalidateProject(projectId);
  redirect(`/projetos/${projectId}/financeiro#pagar`);
}

export async function deleteProjectPayable(formData: FormData) {
  await assertAuthenticated();
  const id = String(formData.get("id"));
  const projectId = String(formData.get("projectId"));
  await prisma.accountsPayable.delete({ where: { id } });
  await recordAudit("AccountsPayable", id, "DELETE");
  revalidateProject(projectId);
  redirect(`/projetos/${projectId}/financeiro#pagar`);
}
