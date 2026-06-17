import { prisma } from "./prisma";
import { syncOverdueStatuses } from "./financial-service";
import {
  calcProjectMetrics,
  calcDashboardMetrics,
  calcCashFlow,
  calcDRE,
} from "./calculations";
import { format, startOfMonth, endOfMonth, addMonths } from "date-fns";

export async function getDashboardData() {
  await syncOverdueStatuses();

  const [
    bankAccounts,
    receivables,
    payables,
    movements,
    payrolls,
    taxes,
    adminExpenses,
    projects,
  ] = await Promise.all([
    prisma.bankAccount.findMany({ where: { ativo: true }, include: { movements: true } }),
    prisma.accountsReceivable.findMany(),
    prisma.accountsPayable.findMany(),
    prisma.financialMovement.findMany(),
    prisma.payrollEntry.findMany(),
    prisma.taxObligation.findMany(),
    prisma.adminExpense.findMany(),
    prisma.project.findMany({
      include: { budgetItems: true, receivables: true, payables: true, client: true },
    }),
  ]);

  const bankBalances = bankAccounts.map((a) => ({
    saldoInicial: a.saldoInicial,
    movements: a.movements.reduce(
      (b, m) => (m.tipo === "ENTRADA" ? b + m.valor : b - m.valor),
      0
    ),
  }));

  const projectMargins = projects.map((p) => {
    const m = calcProjectMetrics({
      valorContratado: p.valorContratado,
      receivables: p.receivables,
      payables: p.payables,
      budgetItems: p.budgetItems,
    });
    return m.margemRealPct || m.margemPrevistaPct;
  });

  const metrics = calcDashboardMetrics({
    bankBalances,
    receivables,
    payables,
    movements,
    payrolls,
    taxes,
    adminExpenses,
    projectMargins,
  });

  const projectsWithMetrics = projects.map((p) => ({
    ...p,
    metrics: calcProjectMetrics({
      valorContratado: p.valorContratado,
      receivables: p.receivables,
      payables: p.payables,
      budgetItems: p.budgetItems,
    }),
  }));

  const overduePayables = payables.filter((p) => p.status === "ATRASADA").slice(0, 5);
  const overdueReceivables = receivables.filter((r) => r.status === "ATRASADA").slice(0, 5);

  return { metrics, projectsWithMetrics, overduePayables, overdueReceivables, bankAccounts };
}

export async function getCashFlowData(filters?: {
  projectId?: string;
  costCenterId?: string;
  bankAccountId?: string;
}) {
  await syncOverdueStatuses();
  const now = new Date();
  const start = startOfMonth(now);
  const end = endOfMonth(addMonths(now, 2));

  const [receivables, payables, movements, bankAccounts] = await Promise.all([
    prisma.accountsReceivable.findMany({
      where: filters?.projectId ? { projectId: filters.projectId } : undefined,
    }),
    prisma.accountsPayable.findMany({
      where: filters?.projectId ? { projectId: filters.projectId } : undefined,
    }),
    prisma.financialMovement.findMany({
      where: {
        ...(filters?.projectId ? { projectId: filters.projectId } : {}),
        ...(filters?.costCenterId ? { costCenterId: filters.costCenterId } : {}),
        ...(filters?.bankAccountId ? { contaBancariaId: filters.bankAccountId } : {}),
      },
    }),
    prisma.bankAccount.findMany({ where: { ativo: true }, include: { movements: true } }),
  ]);

  const saldoInicial = bankAccounts.reduce((s, a) => {
    const mov = a.movements.reduce(
      (b, m) => (m.tipo === "ENTRADA" ? b + m.valor : b - m.valor),
      a.saldoInicial
    );
    return s + mov;
  }, 0);

  const points = calcCashFlow({ startDate: start, endDate: end, saldoInicial, receivables, payables, movements });
  return { points, saldoInicial };
}

export async function getDREData(month?: string) {
  await syncOverdueStatuses();
  const now = new Date();
  const competencia = month ?? format(now, "MM/yyyy");
  const [year, mon] = competencia.split("/").map(Number);
  const monthStart = new Date(year, mon - 1, 1);
  const monthEnd = endOfMonth(monthStart);

  const [receivables, payables, taxes, adminExpenses, payrolls, proLabores, projects] =
    await Promise.all([
      prisma.accountsReceivable.findMany({
        where: { dataCompetencia: { gte: monthStart, lte: monthEnd } },
      }),
      prisma.accountsPayable.findMany({
        where: { dataCompetencia: { gte: monthStart, lte: monthEnd } },
      }),
      prisma.taxObligation.findMany({ where: { competencia } }),
      prisma.adminExpense.findMany({
        where: { dataVencimento: { gte: monthStart, lte: monthEnd } },
      }),
      prisma.payrollEntry.findMany({ where: { competencia } }),
      prisma.proLabore.findMany({ where: { competencia } }),
      prisma.project.findMany({ include: { payables: true, budgetItems: true } }),
    ]);

  const receitaBruta = receivables.reduce((s, r) => s + r.valorLiquido, 0);
  const impostosReceita = taxes
    .filter((t) => ["ISS", "PIS", "COFINS", "ICMS"].includes(t.tipo))
    .reduce((s, t) => s + t.valor, 0);
  const custoProjetos = payables
    .filter((p) => p.projectId)
    .reduce((s, p) => s + p.valorLiquido, 0);
  const despesasComerciais = payables
    .filter((p) => p.descricao.toLowerCase().includes("comiss"))
    .reduce((s, p) => s + p.valorLiquido, 0);
  const despesasAdministrativas = adminExpenses.reduce((s, e) => s + e.valor, 0);
  const folhaAdministrativa = payrolls.reduce((s, p) => s + p.valorLiquido, 0);
  const proLabore = proLabores.reduce((s, p) => s + p.valorLiquido, 0);
  const jurosTarifas = adminExpenses
    .filter((e) => ["JUROS", "TARIFAS_BANCARIAS", "EMPRESTIMOS"].includes(e.categoria))
    .reduce((s, e) => s + e.valor, 0);

  const lines = calcDRE({
    receitaBruta,
    impostosReceita,
    custoProjetos,
    despesasComerciais,
    despesasAdministrativas,
    folhaAdministrativa,
    proLabore,
    jurosTarifas,
  });

  return { competencia, lines };
}

export async function getProjectsList() {
  await syncOverdueStatuses();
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
  return projects.map((p) => ({
    ...p,
    metrics: calcProjectMetrics({
      valorContratado: p.valorContratado,
      receivables: p.receivables,
      payables: p.payables,
      budgetItems: p.budgetItems,
      laborReal: p.laborAllocations.reduce((s, l) => s + l.valorReal, 0),
    }),
  }));
}

export async function getProjectDetail(id: string) {
  await syncOverdueStatuses();
  const project = await prisma.project.findUniqueOrThrow({
    where: { id },
    include: {
      client: true,
      budgetItems: { include: { categoria: true } },
      receivables: true,
      payables: { include: { fornecedor: true } },
      laborAllocations: { include: { employee: true, provider: true } },
      commissions: true,
      documents: true,
      movements: true,
      costCenter: true,
      budgets: { orderBy: { createdAt: "desc" } },
    },
  });
  const metrics = calcProjectMetrics({
    valorContratado: project.valorContratado,
    receivables: project.receivables,
    payables: project.payables,
    budgetItems: project.budgetItems,
    laborReal: project.laborAllocations.reduce((s, l) => s + l.valorReal, 0),
  });
  return { project, metrics };
}

export async function getClients() {
  return prisma.client.findMany({ orderBy: { nome: "asc" }, include: { _count: { select: { projects: true } } } });
}

export async function getSuppliers() {
  return prisma.supplier.findMany({ orderBy: { nome: "asc" } });
}

export async function getEmployees() {
  return prisma.employee.findMany({
    orderBy: { nome: "asc" },
    include: { costCenter: true },
  });
}

export async function getProviders() {
  return prisma.serviceProvider.findMany({ orderBy: { nome: "asc" } });
}

export async function getProjectsForFilter() {
  return prisma.project.findMany({
    select: { id: true, codigo: true, nome: true },
    orderBy: { codigo: "asc" },
  });
}

export async function getPayables(filters?: { status?: string; projectId?: string }) {
  await syncOverdueStatuses();
  return prisma.accountsPayable.findMany({
    where: {
      ...(filters?.status ? { status: filters.status as never } : {}),
      ...(filters?.projectId ? { projectId: filters.projectId } : {}),
    },
    include: { project: true, fornecedor: true, funcionario: true, prestador: true, categoria: true },
    orderBy: { dataVencimento: "asc" },
  });
}

export async function getReceivables(filters?: { status?: string; projectId?: string }) {
  await syncOverdueStatuses();
  return prisma.accountsReceivable.findMany({
    where: {
      ...(filters?.status ? { status: filters.status as never } : {}),
      ...(filters?.projectId ? { projectId: filters.projectId } : {}),
    },
    include: { project: true, client: true, categoria: true },
    orderBy: { dataVencimento: "asc" },
  });
}

export async function getPayroll(competencia?: string) {
  const comp = competencia ?? format(new Date(), "MM/yyyy");
  return prisma.payrollEntry.findMany({
    where: { competencia: comp },
    include: { funcionario: true },
    orderBy: { dataVencimento: "asc" },
  });
}

export async function getProLabore(competencia?: string) {
  const comp = competencia ?? format(new Date(), "MM/yyyy");
  return prisma.proLabore.findMany({
    where: { competencia: comp },
    include: { socio: true },
  });
}

export async function getCommissions() {
  return prisma.commission.findMany({
    include: { project: true, funcionario: true, prestador: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getTaxes() {
  await syncOverdueStatuses();
  return prisma.taxObligation.findMany({
    include: { project: true, costCenter: true },
    orderBy: { dataVencimento: "asc" },
  });
}

export async function getAdminExpenses() {
  await syncOverdueStatuses();
  return prisma.adminExpense.findMany({
    include: { fornecedor: true, costCenter: true },
    orderBy: { dataVencimento: "asc" },
  });
}

export async function getCostCenters() {
  return prisma.costCenter.findMany({
    include: { project: true, _count: { select: { payables: true, movements: true } } },
    orderBy: { codigo: "asc" },
  });
}

export async function getBankAccounts() {
  return prisma.bankAccount.findMany({
    include: { movements: true },
    orderBy: { nome: "asc" },
  });
}

export async function getCompanySettings() {
  return prisma.companySettings.findFirst();
}

export async function getBudgetsList(filters?: { status?: string; clientId?: string }) {
  return prisma.budget.findMany({
    where: {
      ...(filters?.status ? { status: filters.status as never } : {}),
      ...(filters?.clientId ? { clientId: filters.clientId } : {}),
    },
    include: { client: true, project: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getBudgetDetail(id: string) {
  const budget = await prisma.budget.findUnique({
    where: { id },
    include: {
      client: true,
      project: true,
      lineItems: {
        orderBy: { ordem: "asc" },
        include: { fornecedor: true },
      },
      paymentSchedule: { orderBy: { ordem: "asc" } },
    },
  });
  if (!budget) throw new Error("Orçamento não encontrado");
  return budget;
}

export async function getBudgetsByProject(projectId: string) {
  return prisma.budget.findMany({
    where: { projectId },
    include: { client: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getNextBudgetCode() {
  const year = new Date().getFullYear();
  const count = await prisma.budget.count();
  return `ORC-${year}-${String(count + 1).padStart(3, "0")}`;
}

export async function getClientById(id: string) {
  return prisma.client.findUniqueOrThrow({ where: { id } });
}

export async function getSupplierById(id: string) {
  return prisma.supplier.findUniqueOrThrow({ where: { id } });
}

export async function getEmployeeById(id: string) {
  return prisma.employee.findUniqueOrThrow({ where: { id }, include: { costCenter: true } });
}

export async function getProviderById(id: string) {
  return prisma.serviceProvider.findUniqueOrThrow({ where: { id } });
}

export async function getCostCenterById(id: string) {
  return prisma.costCenter.findUniqueOrThrow({ where: { id }, include: { project: true } });
}

export async function getBankAccountById(id: string) {
  return prisma.bankAccount.findUniqueOrThrow({ where: { id } });
}

export async function getPayableById(id: string) {
  return prisma.accountsPayable.findUniqueOrThrow({
    where: { id },
    include: { project: true, fornecedor: true, funcionario: true, prestador: true },
  });
}

export async function getReceivableById(id: string) {
  return prisma.accountsReceivable.findUniqueOrThrow({
    where: { id },
    include: { project: true, client: true },
  });
}

export async function getPayrollById(id: string) {
  return prisma.payrollEntry.findUniqueOrThrow({ where: { id }, include: { funcionario: true } });
}

export async function getProLaboreById(id: string) {
  return prisma.proLabore.findUniqueOrThrow({ where: { id }, include: { socio: true } });
}

export async function getCommissionById(id: string) {
  return prisma.commission.findUniqueOrThrow({
    where: { id },
    include: { project: true, funcionario: true, prestador: true },
  });
}

export async function getAdminExpenseById(id: string) {
  return prisma.adminExpense.findUniqueOrThrow({
    where: { id },
    include: { fornecedor: true, costCenter: true },
  });
}

export async function getTaxById(id: string) {
  return prisma.taxObligation.findUniqueOrThrow({
    where: { id },
    include: { project: true, costCenter: true },
  });
}
