import { prisma } from "./prisma";
import { isOverdue } from "./calculations";
import type { MovementOrigin, MovementType, PaymentMethod } from "@/generated/prisma/client";

export async function syncOverdueStatuses() {
  const today = new Date();
  await prisma.accountsPayable.updateMany({
    where: {
      status: { in: ["ABERTA", "PARCIALMENTE_PAGA"] },
      dataVencimento: { lt: today },
    },
    data: { status: "ATRASADA" },
  });
  await prisma.accountsReceivable.updateMany({
    where: {
      status: { in: ["ABERTA", "PARCIALMENTE_RECEBIDA"] },
      dataVencimento: { lt: today },
    },
    data: { status: "ATRASADA" },
  });
  await prisma.payrollEntry.updateMany({
    where: {
      status: "ABERTA",
      dataVencimento: { lt: today },
    },
    data: { status: "ATRASADA" },
  });
  await prisma.proLabore.updateMany({
    where: {
      status: "ABERTA",
      dataVencimento: { lt: today },
    },
    data: { status: "ATRASADA" },
  });
  await prisma.adminExpense.updateMany({
    where: {
      status: "ABERTA",
      dataVencimento: { lt: today },
    },
    data: { status: "ATRASADA" },
  });
  await prisma.taxObligation.updateMany({
    where: {
      status: "ABERTO",
      dataVencimento: { lt: today },
    },
    data: { status: "ATRASADO" },
  });
}

export async function registerPayablePayment(
  payableId: string,
  amount: number,
  paymentDate: Date,
  bankAccountId: string,
  method?: PaymentMethod
) {
  const payable = await prisma.accountsPayable.findUniqueOrThrow({
    where: { id: payableId },
  });

  const newPaid = payable.valorPago + amount;
  const isFull = newPaid >= payable.valorLiquido;
  const status = isFull ? "PAGA" : "PARCIALMENTE_PAGA";

  const movement = await prisma.financialMovement.create({
    data: {
      tipo: "SAIDA",
      origem: "CONTA_PAGAR",
      projectId: payable.projectId,
      costCenterId: payable.costCenterId,
      contaBancariaId: bankAccountId,
      categoriaId: payable.categoriaId,
      payableId: payable.id,
      descricao: `Pagamento: ${payable.descricao}`,
      valor: amount,
      data: paymentDate,
      metodo: method ?? payable.metodoPagamento,
    },
  });

  await prisma.accountsPayable.update({
    where: { id: payableId },
    data: {
      valorPago: newPaid,
      status,
      dataPagamento: isFull ? paymentDate : payable.dataPagamento,
      contaBancariaId: bankAccountId,
      metodoPagamento: method ?? payable.metodoPagamento,
    },
  });

  return movement;
}

export async function registerReceivablePayment(
  receivableId: string,
  amount: number,
  receiptDate: Date,
  bankAccountId: string,
  method?: PaymentMethod
) {
  const receivable = await prisma.accountsReceivable.findUniqueOrThrow({
    where: { id: receivableId },
  });

  const newReceived = receivable.valorRecebido + amount;
  const isFull = newReceived >= receivable.valorLiquido;
  const status = isFull ? "RECEBIDA" : "PARCIALMENTE_RECEBIDA";

  const movement = await prisma.financialMovement.create({
    data: {
      tipo: "ENTRADA",
      origem: "CONTA_RECEBER",
      projectId: receivable.projectId,
      costCenterId: receivable.costCenterId,
      contaBancariaId: bankAccountId,
      categoriaId: receivable.categoriaId,
      receivableId: receivable.id,
      descricao: `Recebimento: ${receivable.descricao}`,
      valor: amount,
      data: receiptDate,
      metodo: method ?? receivable.metodoRecebimento,
    },
  });

  await prisma.accountsReceivable.update({
    where: { id: receivableId },
    data: {
      valorRecebido: newReceived,
      status,
      dataRecebimento: isFull ? receiptDate : receivable.dataRecebimento,
      contaBancariaId: bankAccountId,
      metodoRecebimento: method ?? receivable.metodoRecebimento,
    },
  });

  return movement;
}

export async function getBankBalances() {
  const accounts = await prisma.bankAccount.findMany({
    where: { ativo: true },
    include: { movements: true },
  });
  return accounts.map((a) => ({
    id: a.id,
    nome: a.nome,
    saldoInicial: a.saldoInicial,
    saldoAtual: a.movements.reduce(
      (b, m) => (m.tipo === "ENTRADA" ? b + m.valor : b - m.valor),
      a.saldoInicial
    ),
  }));
}

export async function getProjectWithMetrics(projectId: string) {
  const project = await prisma.project.findUniqueOrThrow({
    where: { id: projectId },
    include: {
      client: true,
      budgetItems: true,
      receivables: true,
      payables: true,
      laborAllocations: true,
      commissions: true,
      documents: true,
      costCenter: true,
    },
  });
  return project;
}

export async function getAllProjectsWithMetrics() {
  const projects = await prisma.project.findMany({
    include: {
      client: true,
      budgetItems: true,
      receivables: true,
      payables: true,
      laborAllocations: true,
    },
    orderBy: { createdAt: "desc" },
  });
  return projects;
}
