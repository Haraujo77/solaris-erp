"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { assertAuthenticated } from "@/lib/auth";
import { recordAudit } from "@/lib/audit";
import { bool, dateOrNull, dateRequired, num, str, strRequired } from "@/lib/form-utils";
import { prisma } from "@/lib/prisma";

function calcLiquido(bruto: number, descontos: number, juros = 0) {
  return bruto - descontos + juros;
}

// ─── Contas a pagar / receber ────────────────────────────────────────────────

export async function updatePayable(formData: FormData) {
  await assertAuthenticated();
  const id = strRequired(formData, "id");
  const valorBruto = num(formData, "valorBruto");
  const descontos = num(formData, "descontos");
  const jurosMulta = num(formData, "jurosMulta");
  await prisma.accountsPayable.update({
    where: { id },
    data: {
      descricao: strRequired(formData, "descricao"),
      projectId: str(formData, "projectId"),
      fornecedorId: str(formData, "fornecedorId"),
      funcionarioId: str(formData, "funcionarioId"),
      prestadorId: str(formData, "prestadorId"),
      costCenterId: str(formData, "costCenterId"),
      valorBruto,
      descontos,
      jurosMulta,
      valorLiquido: calcLiquido(valorBruto, descontos, jurosMulta),
      dataCompetencia: dateOrNull(formData, "dataCompetencia"),
      dataVencimento: dateRequired(formData, "dataVencimento"),
      status: strRequired(formData, "status") as never,
      metodoPagamento: str(formData, "metodoPagamento") as never,
      observacoes: str(formData, "observacoes"),
    },
  });
  await recordAudit("AccountsPayable", id, "UPDATE");
  revalidatePath("/contas-pagar");
  redirect(`/contas-pagar/${id}/editar?saved=1`);
}

export async function updateReceivable(formData: FormData) {
  await assertAuthenticated();
  const id = strRequired(formData, "id");
  const valorBruto = num(formData, "valorBruto");
  const descontos = num(formData, "descontos");
  const jurosMulta = num(formData, "jurosMulta");
  await prisma.accountsReceivable.update({
    where: { id },
    data: {
      descricao: strRequired(formData, "descricao"),
      projectId: str(formData, "projectId"),
      clientId: str(formData, "clientId"),
      costCenterId: str(formData, "costCenterId"),
      valorBruto,
      descontos,
      jurosMulta,
      valorLiquido: calcLiquido(valorBruto, descontos, jurosMulta),
      dataCompetencia: dateOrNull(formData, "dataCompetencia"),
      dataVencimento: dateRequired(formData, "dataVencimento"),
      status: strRequired(formData, "status") as never,
      metodoRecebimento: str(formData, "metodoRecebimento") as never,
      notaFiscalEmitida: bool(formData, "notaFiscalEmitida"),
      numeroNotaFiscal: str(formData, "numeroNotaFiscal"),
      observacoes: str(formData, "observacoes"),
    },
  });
  await recordAudit("AccountsReceivable", id, "UPDATE");
  revalidatePath("/contas-receber");
  redirect(`/contas-receber/${id}/editar?saved=1`);
}

// ─── Folha ───────────────────────────────────────────────────────────────────

export async function createPayrollEntry(formData: FormData) {
  await assertAuthenticated();
  const entry = await prisma.payrollEntry.create({
    data: payrollData(formData),
  });
  await recordAudit("PayrollEntry", entry.id, "CREATE");
  revalidatePath("/folha");
  redirect(`/folha/${entry.id}/editar`);
}

export async function updatePayrollEntry(formData: FormData) {
  await assertAuthenticated();
  const id = strRequired(formData, "id");
  await prisma.payrollEntry.update({ where: { id }, data: payrollData(formData) });
  await recordAudit("PayrollEntry", id, "UPDATE");
  revalidatePath("/folha");
  redirect(`/folha/${id}/editar?saved=1`);
}

function payrollData(formData: FormData) {
  const salarioBruto = num(formData, "salarioBruto");
  const adicionais = num(formData, "adicionais");
  const horasExtras = num(formData, "horasExtras");
  const bonus = num(formData, "bonus");
  const comissao = num(formData, "comissao");
  const descontos = num(formData, "descontos");
  const adiantamentos = num(formData, "adiantamentos");
  const beneficios = num(formData, "beneficios");
  const inssPrevisto = num(formData, "inssPrevisto");
  const fgtsPrevisto = num(formData, "fgtsPrevisto");
  const outrosEncargos = num(formData, "outrosEncargos");
  const valorLiquido =
    salarioBruto +
    adicionais +
    horasExtras +
    bonus +
    comissao +
    beneficios -
    descontos -
    adiantamentos -
    inssPrevisto -
    fgtsPrevisto -
    outrosEncargos;

  return {
    funcionarioId: strRequired(formData, "funcionarioId"),
    competencia: strRequired(formData, "competencia"),
    salarioBruto,
    adicionais,
    horasExtras,
    bonus,
    comissao,
    descontos,
    adiantamentos,
    beneficios,
    inssPrevisto,
    fgtsPrevisto,
    outrosEncargos,
    valorLiquido,
    dataVencimento: dateRequired(formData, "dataVencimento"),
    dataPagamento: dateOrNull(formData, "dataPagamento"),
    status: strRequired(formData, "status") as never,
    contaBancariaId: str(formData, "contaBancariaId"),
    observacoes: str(formData, "observacoes"),
  };
}

// ─── Pró-labore ──────────────────────────────────────────────────────────────

export async function createProLaboreEntry(formData: FormData) {
  await assertAuthenticated();
  const entry = await prisma.proLabore.create({ data: proLaboreData(formData) });
  await recordAudit("ProLabore", entry.id, "CREATE");
  revalidatePath("/pro-labore");
  redirect(`/pro-labore/${entry.id}/editar`);
}

export async function updateProLaboreEntry(formData: FormData) {
  await assertAuthenticated();
  const id = strRequired(formData, "id");
  await prisma.proLabore.update({ where: { id }, data: proLaboreData(formData) });
  await recordAudit("ProLabore", id, "UPDATE");
  revalidatePath("/pro-labore");
  redirect(`/pro-labore/${id}/editar?saved=1`);
}

function proLaboreData(formData: FormData) {
  const valorBruto = num(formData, "valorBruto");
  const descontos = num(formData, "descontos");
  const encargosPrevistos = num(formData, "encargosPrevistos");
  return {
    socioId: strRequired(formData, "socioId"),
    competencia: strRequired(formData, "competencia"),
    valorBruto,
    descontos,
    encargosPrevistos,
    valorLiquido: valorBruto - descontos - encargosPrevistos,
    dataVencimento: dateRequired(formData, "dataVencimento"),
    dataPagamento: dateOrNull(formData, "dataPagamento"),
    status: strRequired(formData, "status") as never,
    observacoes: str(formData, "observacoes"),
  };
}

// ─── Comissões ───────────────────────────────────────────────────────────────

export async function createCommissionEntry(formData: FormData) {
  await assertAuthenticated();
  const entry = await prisma.commission.create({ data: commissionData(formData) });
  await recordAudit("Commission", entry.id, "CREATE");
  revalidatePath("/comissoes");
  redirect(`/comissoes/${entry.id}/editar`);
}

export async function updateCommissionEntry(formData: FormData) {
  await assertAuthenticated();
  const id = strRequired(formData, "id");
  await prisma.commission.update({ where: { id }, data: commissionData(formData) });
  await recordAudit("Commission", id, "UPDATE");
  revalidatePath("/comissoes");
  redirect(`/comissoes/${id}/editar?saved=1`);
}

function commissionData(formData: FormData) {
  return {
    projectId: strRequired(formData, "projectId"),
    funcionarioId: str(formData, "funcionarioId"),
    prestadorId: str(formData, "prestadorId"),
    tipoPessoa: strRequired(formData, "tipoPessoa") as never,
    tipoComissao: strRequired(formData, "tipoComissao") as never,
    percentual: num(formData, "percentual") || null,
    valor: num(formData, "valor"),
    gatilhoPagamento: strRequired(formData, "gatilhoPagamento") as never,
    dataPrevistaPagamento: dateOrNull(formData, "dataPrevistaPagamento"),
    dataRealPagamento: dateOrNull(formData, "dataRealPagamento"),
    status: strRequired(formData, "status") as never,
    observacoes: str(formData, "observacoes"),
  };
}

// ─── Despesas administrativas ────────────────────────────────────────────────

export async function createAdminExpenseEntry(formData: FormData) {
  await assertAuthenticated();
  const entry = await prisma.adminExpense.create({ data: adminExpenseData(formData) });
  await recordAudit("AdminExpense", entry.id, "CREATE");
  revalidatePath("/despesas");
  redirect(`/despesas/${entry.id}/editar`);
}

export async function updateAdminExpenseEntry(formData: FormData) {
  await assertAuthenticated();
  const id = strRequired(formData, "id");
  await prisma.adminExpense.update({ where: { id }, data: adminExpenseData(formData) });
  await recordAudit("AdminExpense", id, "UPDATE");
  revalidatePath("/despesas");
  redirect(`/despesas/${id}/editar?saved=1`);
}

function adminExpenseData(formData: FormData) {
  return {
    descricao: strRequired(formData, "descricao"),
    categoria: strRequired(formData, "categoria") as never,
    fornecedorId: str(formData, "fornecedorId"),
    costCenterId: str(formData, "costCenterId"),
    valor: num(formData, "valor"),
    recorrente: bool(formData, "recorrente"),
    periodicidade: strRequired(formData, "periodicidade") as never,
    dataVencimento: dateRequired(formData, "dataVencimento"),
    dataPagamento: dateOrNull(formData, "dataPagamento"),
    status: strRequired(formData, "status") as never,
    observacoes: str(formData, "observacoes"),
  };
}

// ─── Impostos ────────────────────────────────────────────────────────────────

export async function createTaxEntry(formData: FormData) {
  await assertAuthenticated();
  const entry = await prisma.taxObligation.create({ data: taxData(formData) });
  await recordAudit("TaxObligation", entry.id, "CREATE");
  revalidatePath("/impostos");
  redirect(`/impostos/${entry.id}/editar`);
}

export async function updateTaxEntry(formData: FormData) {
  await assertAuthenticated();
  const id = strRequired(formData, "id");
  await prisma.taxObligation.update({ where: { id }, data: taxData(formData) });
  await recordAudit("TaxObligation", id, "UPDATE");
  revalidatePath("/impostos");
  redirect(`/impostos/${id}/editar?saved=1`);
}

function taxData(formData: FormData) {
  return {
    tipo: strRequired(formData, "tipo") as never,
    competencia: strRequired(formData, "competencia"),
    descricao: strRequired(formData, "descricao"),
    baseCalculo: num(formData, "baseCalculo") || null,
    aliquota: num(formData, "aliquota") || null,
    valor: num(formData, "valor"),
    dataVencimento: dateRequired(formData, "dataVencimento"),
    dataPagamento: dateOrNull(formData, "dataPagamento"),
    status: strRequired(formData, "status") as never,
    projectId: str(formData, "projectId"),
    costCenterId: str(formData, "costCenterId"),
    observacoes: str(formData, "observacoes"),
  };
}
