"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { addDays } from "date-fns";
import { assertAuthenticated } from "./auth";
import { recordAudit } from "./audit";
import { prisma } from "./prisma";
import {
  calcBudgetSummary,
  calcLineTotal,
  calcPaymentScheduleAmounts,
} from "./budget-calculations";
import type {
  BudgetItemType,
  BudgetLineCategory,
  BudgetStatus,
  ProjectType,
} from "@/generated/prisma/client";

function parseFloatOr(value: string | null, fallback = 0) {
  const n = parseFloat(String(value ?? ""));
  return Number.isFinite(n) ? n : fallback;
}

function parseOptionalString(value: FormDataEntryValue | null) {
  const s = String(value ?? "").trim();
  return s || null;
}

function categoryToBudgetItemType(categoria: BudgetLineCategory): BudgetItemType {
  switch (categoria) {
    case "MODULO":
    case "INVERSOR":
      return "EQUIPAMENTO";
    case "ESTRUTURA":
    case "MATERIAL_ELETRICO":
      return "MATERIAL";
    case "ENGENHARIA":
      return "SERVICO";
    case "INSTALACAO":
      return "MAO_DE_OBRA";
    case "FRETE":
      return "FRETE";
    case "COMISSAO":
      return "COMISSAO";
    case "IMPOSTO":
      return "IMPOSTO";
    default:
      return "OUTRO";
  }
}

async function recalculateBudgetTotals(budgetId: string) {
  const budget = await prisma.budget.findUnique({
    where: { id: budgetId },
    include: { lineItems: true },
  });
  if (!budget) return;

  const summary = calcBudgetSummary(
    budget.lineItems.map((l) => ({
      categoria: l.categoria,
      quantidade: l.quantidade,
      valorUnitario: l.valorUnitario,
      potenciaUnitaria: l.potenciaUnitaria,
    })),
    budget.bdiPercentual
  );

  await prisma.budget.update({
    where: { id: budgetId },
    data: {
      subtotalMateriais: summary.subtotalMateriais,
      subtotalServicos: summary.subtotalServicos,
      valorTotal: summary.valorTotal,
      potenciaKwp: summary.potenciaKwp ?? budget.potenciaKwp,
    },
  });
}

export async function createBudget(formData: FormData) {
  await assertAuthenticated();
  const clientId = String(formData.get("clientId"));
  const projectId = parseOptionalString(formData.get("projectId"));
  const codigo = String(formData.get("codigo")).trim();
  const titulo = String(formData.get("titulo")).trim();
  const validade = formData.get("validade");

  const budget = await prisma.budget.create({
    data: {
      codigo,
      titulo,
      clientId,
      projectId,
      tipoInstalacao: String(formData.get("tipoInstalacao")) as ProjectType,
      potenciaKwp: parseFloatOr(String(formData.get("potenciaKwp"))) || null,
      enderecoInstalacao: parseOptionalString(formData.get("enderecoInstalacao")),
      cidadeInstalacao: parseOptionalString(formData.get("cidadeInstalacao")),
      estadoInstalacao: parseOptionalString(formData.get("estadoInstalacao")),
      cepInstalacao: parseOptionalString(formData.get("cepInstalacao")),
      responsavelComercial: parseOptionalString(formData.get("responsavelComercial")),
      bdiPercentual: parseFloatOr(String(formData.get("bdiPercentual"))),
      observacoesTecnicas: parseOptionalString(formData.get("observacoesTecnicas")),
      observacoesComerciais: parseOptionalString(formData.get("observacoesComerciais")),
      validade: validade ? new Date(String(validade)) : null,
      status: "RASCUNHO",
    },
  });

  await recordAudit("Budget", budget.id, "CREATE");
  revalidatePath("/orcamentos");
  redirect(`/orcamentos/${budget.id}/editar`);
}

export async function updateBudget(formData: FormData) {
  await assertAuthenticated();
  const id = String(formData.get("id"));
  const validade = formData.get("validade");
  const status = String(formData.get("status") || "RASCUNHO") as BudgetStatus;

  await prisma.budget.update({
    where: { id },
    data: {
      titulo: String(formData.get("titulo")).trim(),
      clientId: String(formData.get("clientId")),
      projectId: parseOptionalString(formData.get("projectId")),
      tipoInstalacao: String(formData.get("tipoInstalacao")) as ProjectType,
      potenciaKwp: parseFloatOr(String(formData.get("potenciaKwp"))) || null,
      enderecoInstalacao: parseOptionalString(formData.get("enderecoInstalacao")),
      cidadeInstalacao: parseOptionalString(formData.get("cidadeInstalacao")),
      estadoInstalacao: parseOptionalString(formData.get("estadoInstalacao")),
      cepInstalacao: parseOptionalString(formData.get("cepInstalacao")),
      responsavelComercial: parseOptionalString(formData.get("responsavelComercial")),
      bdiPercentual: parseFloatOr(String(formData.get("bdiPercentual"))),
      observacoesTecnicas: parseOptionalString(formData.get("observacoesTecnicas")),
      observacoesComerciais: parseOptionalString(formData.get("observacoesComerciais")),
      validade: validade ? new Date(String(validade)) : null,
      status,
    },
  });

  await recalculateBudgetTotals(id);
  await recordAudit("Budget", id, "UPDATE");
  revalidatePath("/orcamentos");
  revalidatePath(`/orcamentos/${id}`);
  redirect(`/orcamentos/${id}`);
}

export async function saveBudgetLineItem(formData: FormData) {
  await assertAuthenticated();
  const budgetId = String(formData.get("budgetId"));
  const id = parseOptionalString(formData.get("id"));
  const quantidade = parseFloatOr(String(formData.get("quantidade")), 1);
  const valorUnitario = parseFloatOr(String(formData.get("valorUnitario")));
  const potencia = formData.get("potenciaUnitaria");
  const potenciaUnitaria = potencia ? parseFloatOr(String(potencia)) || null : null;

  const data = {
    budgetId,
    categoria: String(formData.get("categoria")) as BudgetLineCategory,
    descricao: String(formData.get("descricao")).trim(),
    quantidade,
    unidade: String(formData.get("unidade") || "un"),
    valorUnitario,
    valorTotal: calcLineTotal(quantidade, valorUnitario),
    potenciaUnitaria,
    marca: parseOptionalString(formData.get("marca")),
    fornecedorId: parseOptionalString(formData.get("fornecedorId")),
  };

  if (id) {
    await prisma.budgetLineItem.update({ where: { id }, data });
  } else {
    const maxOrdem = await prisma.budgetLineItem.aggregate({
      where: { budgetId },
      _max: { ordem: true },
    });
    await prisma.budgetLineItem.create({
      data: { ...data, ordem: (maxOrdem._max.ordem ?? -1) + 1 },
    });
  }

  await recalculateBudgetTotals(budgetId);
  revalidatePath(`/orcamentos/${budgetId}`);
  revalidatePath(`/orcamentos/${budgetId}/editar`);
  redirect(`/orcamentos/${budgetId}/editar`);
}

export async function deleteBudgetLineItem(formData: FormData) {
  await assertAuthenticated();
  const id = String(formData.get("id"));
  const budgetId = String(formData.get("budgetId"));
  await prisma.budgetLineItem.delete({ where: { id } });
  await recalculateBudgetTotals(budgetId);
  revalidatePath(`/orcamentos/${budgetId}`);
  revalidatePath(`/orcamentos/${budgetId}/editar`);
  redirect(`/orcamentos/${budgetId}/editar`);
}

export async function saveBudgetPaymentSchedule(formData: FormData) {
  await assertAuthenticated();
  const budgetId = String(formData.get("budgetId"));
  const id = parseOptionalString(formData.get("id"));
  const parcelas = Math.max(1, parseInt(String(formData.get("parcelas") || "1"), 10) || 1);
  const dias = formData.get("diasAposAprovacao");

  const data = {
    budgetId,
    tipo: String(formData.get("tipo")) as never,
    descricao: String(formData.get("descricao")).trim(),
    percentual: parseFloatOr(String(formData.get("percentual"))) || null,
    valor: parseFloatOr(String(formData.get("valor"))),
    parcelas,
    diasAposAprovacao: dias ? parseInt(String(dias), 10) : null,
    metodoPagamento: parseOptionalString(formData.get("metodoPagamento")) as never,
  };

  if (id) {
    await prisma.budgetPaymentSchedule.update({ where: { id }, data });
  } else {
    const maxOrdem = await prisma.budgetPaymentSchedule.aggregate({
      where: { budgetId },
      _max: { ordem: true },
    });
    await prisma.budgetPaymentSchedule.create({
      data: { ...data, ordem: (maxOrdem._max.ordem ?? -1) + 1 },
    });
  }

  revalidatePath(`/orcamentos/${budgetId}`);
  revalidatePath(`/orcamentos/${budgetId}/editar`);
  redirect(`/orcamentos/${budgetId}/editar`);
}

export async function deleteBudgetPaymentSchedule(formData: FormData) {
  await assertAuthenticated();
  const id = String(formData.get("id"));
  const budgetId = String(formData.get("budgetId"));
  await prisma.budgetPaymentSchedule.delete({ where: { id } });
  revalidatePath(`/orcamentos/${budgetId}`);
  revalidatePath(`/orcamentos/${budgetId}/editar`);
  redirect(`/orcamentos/${budgetId}/editar`);
}

export async function updateBudgetStatus(formData: FormData) {
  await assertAuthenticated();
  const id = String(formData.get("id"));
  const status = String(formData.get("status")) as BudgetStatus;
  await prisma.budget.update({ where: { id }, data: { status } });
  revalidatePath("/orcamentos");
  revalidatePath(`/orcamentos/${id}`);
  redirect(`/orcamentos/${id}`);
}

export async function approveBudget(formData: FormData) {
  await assertAuthenticated();
  const id = String(formData.get("id"));
  const createReceivables = formData.get("createReceivables") !== "false";

  const budget = await prisma.budget.findUnique({
    where: { id },
    include: {
      lineItems: { orderBy: { ordem: "asc" } },
      paymentSchedule: { orderBy: { ordem: "asc" } },
      client: true,
    },
  });

  if (!budget) throw new Error("Orçamento não encontrado");
  if (budget.status === "APROVADO") {
    redirect(`/orcamentos/${id}`);
  }

  let projectId = budget.projectId;

  if (!projectId) {
    const year = new Date().getFullYear();
    const count = await prisma.project.count();
    const codigo = `SOL-${year}-${String(count + 1).padStart(3, "0")}`;

    const project = await prisma.project.create({
      data: {
        codigo,
        nome: budget.titulo,
        clientId: budget.clientId,
        tipo: budget.tipoInstalacao,
        status: "APROVADO",
        valorContratado: budget.valorTotal,
        potenciaKwp: budget.potenciaKwp,
        enderecoInstalacao: budget.enderecoInstalacao,
        cidadeInstalacao: budget.cidadeInstalacao,
        estadoInstalacao: budget.estadoInstalacao,
        cepInstalacao: budget.cepInstalacao,
        responsavelComercial: budget.responsavelComercial,
      },
    });

    await prisma.costCenter.create({
      data: { codigo: `PRJ-${codigo}`, nome: project.nome, projectId: project.id },
    });

    projectId = project.id;
  } else {
    await prisma.project.update({
      where: { id: projectId },
      data: {
        valorContratado: budget.valorTotal,
        potenciaKwp: budget.potenciaKwp ?? undefined,
        status: "APROVADO",
        enderecoInstalacao: budget.enderecoInstalacao,
        cidadeInstalacao: budget.cidadeInstalacao,
        estadoInstalacao: budget.estadoInstalacao,
        cepInstalacao: budget.cepInstalacao,
        responsavelComercial: budget.responsavelComercial,
      },
    });
  }

  await prisma.projectBudgetItem.deleteMany({ where: { projectId } });

  if (budget.lineItems.length > 0) {
    await prisma.projectBudgetItem.createMany({
      data: budget.lineItems.map((line) => ({
        projectId: projectId!,
        descricao: line.marca
          ? `${line.descricao} (${line.marca})`
          : line.descricao,
        tipo: categoryToBudgetItemType(line.categoria),
        valorPrevisto: line.valorTotal,
        valorReal: 0,
        observacoes: `Sincronizado do orçamento ${budget.codigo}`,
      })),
    });
  }

  const now = new Date();

  if (createReceivables && budget.paymentSchedule.length > 0) {
    const existing = await prisma.accountsReceivable.count({
      where: { projectId, descricao: { contains: budget.codigo } },
    });

    if (existing === 0) {
      const amounts = calcPaymentScheduleAmounts(
        budget.valorTotal,
        budget.paymentSchedule
      );

      const catEntrada = await prisma.financialCategory.findFirst({
        where: { codigo: "REC-ENTRADA" },
      });
      const catParcela = await prisma.financialCategory.findFirst({
        where: { codigo: "REC-PARCELA" },
      });
      const costCenter = await prisma.costCenter.findFirst({
        where: { projectId },
      });

      for (const item of amounts) {
        const categoriaId =
          item.tipo === "ENTRADA" ? catEntrada?.id : catParcela?.id;
        const dias = item.diasAposAprovacao ?? 0;

        for (let p = 0; p < item.parcelas; p++) {
          const suffix =
            item.parcelas > 1 ? ` — ${p + 1}/${item.parcelas}` : "";
          await prisma.accountsReceivable.create({
            data: {
              projectId,
              clientId: budget.clientId,
              costCenterId: costCenter?.id,
              categoriaId,
              descricao: `${item.descricao}${suffix} (${budget.codigo})`,
              valorBruto: item.valorParcela,
              valorLiquido: item.valorParcela,
              dataCompetencia: now,
              dataVencimento: addDays(now, dias + p * 30),
              status: "ABERTA",
              metodoRecebimento: (item.metodoPagamento ?? "PIX") as never,
            },
          });
        }
      }
    }
  }

  await prisma.budget.update({
    where: { id },
    data: {
      status: "APROVADO",
      dataAprovacao: now,
      projectId,
    },
  });

  await recordAudit("Budget", id, "UPDATE");
  revalidatePath("/orcamentos");
  revalidatePath(`/orcamentos/${id}`);
  revalidatePath("/contas-receber");
  redirect(`/orcamentos/${id}?aprovado=1`);
}
