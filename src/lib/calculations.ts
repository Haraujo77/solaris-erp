import {
  startOfMonth,
  endOfMonth,
  addDays,
  isBefore,
  startOfDay,
  eachDayOfInterval,
  format,
} from "date-fns";
import type {
  AccountsPayable,
  AccountsReceivable,
  FinancialMovement,
  Project,
  ProjectBudgetItem,
  PayrollEntry,
  ProLabore,
  AdminExpense,
  TaxObligation,
} from "@/generated/prisma/client";
import type { ProjectFinancialStatus } from "./labels";

export interface ProjectMetrics {
  receitaContratada: number;
  receitaRecebida: number;
  receitaEmAberto: number;
  custoPrevisto: number;
  custoReal: number;
  custoEmAberto: number;
  margemPrevista: number;
  margemPrevistaPct: number;
  margemReal: number;
  margemRealPct: number;
  caixaLiquido: number;
  statusFinanceiro: ProjectFinancialStatus;
}

export function calcProjectMetrics(input: {
  valorContratado: number;
  receivables: Pick<
    AccountsReceivable,
    "valorLiquido" | "valorRecebido" | "status"
  >[];
  payables: Pick<
    AccountsPayable,
    "valorLiquido" | "valorPago" | "status"
  >[];
  budgetItems: Pick<ProjectBudgetItem, "valorPrevisto" | "valorReal">[];
  laborReal?: number;
}): ProjectMetrics {
  const receitaContratada = input.valorContratado;
  const receitaRecebida = input.receivables
    .filter((r) => r.status === "RECEBIDA" || r.status === "PARCIALMENTE_RECEBIDA")
    .reduce((s, r) => s + r.valorRecebido, 0);
  const receitaEmAberto = input.receivables
    .filter((r) => r.status === "ABERTA" || r.status === "ATRASADA" || r.status === "PARCIALMENTE_RECEBIDA")
    .reduce((s, r) => s + (r.valorLiquido - r.valorRecebido), 0);

  const custoPrevisto = input.budgetItems.reduce((s, b) => s + b.valorPrevisto, 0);
  const custoRealBudget = input.budgetItems.reduce((s, b) => s + b.valorReal, 0);
  const custoRealPayables = input.payables
    .filter((p) => p.status === "PAGA" || p.status === "PARCIALMENTE_PAGA")
    .reduce((s, p) => s + p.valorPago, 0);
  const custoReal = custoRealBudget + custoRealPayables + (input.laborReal ?? 0);
  const custoEmAberto = input.payables
    .filter((p) => p.status === "ABERTA" || p.status === "ATRASADA" || p.status === "PARCIALMENTE_PAGA")
    .reduce((s, p) => s + (p.valorLiquido - p.valorPago), 0);

  const margemPrevista = receitaContratada - custoPrevisto;
  const margemPrevistaPct =
    receitaContratada > 0 ? (margemPrevista / receitaContratada) * 100 : 0;

  const receitaBase = receitaRecebida > 0 ? receitaRecebida : receitaContratada;
  const margemReal = receitaBase - custoReal;
  const margemRealPct = receitaBase > 0 ? (margemReal / receitaBase) * 100 : 0;
  const caixaLiquido = receitaRecebida - custoRealPayables;

  const hasOverdueReceivable = input.receivables.some((r) => r.status === "ATRASADA");
  let statusFinanceiro: ProjectFinancialStatus = "SAUDAVEL";
  const marginPct = margemRealPct || margemPrevistaPct;

  if (hasOverdueReceivable) statusFinanceiro = "INADIMPLENTE";
  else if (caixaLiquido < 0 && margemReal > 0) statusFinanceiro = "CAIXA_PRESSIONADO";
  else if (marginPct < 10) statusFinanceiro = "CRITICO";
  else if (marginPct < 20) statusFinanceiro = "ATENCAO";

  return {
    receitaContratada,
    receitaRecebida,
    receitaEmAberto,
    custoPrevisto,
    custoReal,
    custoEmAberto,
    margemPrevista,
    margemPrevistaPct,
    margemReal,
    margemRealPct,
    caixaLiquido,
    statusFinanceiro,
  };
}

export interface DashboardMetrics {
  saldoAtual: number;
  entradasPrevistasMes: number;
  saidasPrevistasMes: number;
  resultadoProjetado: number;
  entradasRealizadasMes: number;
  saidasRealizadasMes: number;
  resultadoRealizado: number;
  contasReceberAberto: number;
  contasPagarAberto: number;
  contasVencidas: number;
  folhaMes: number;
  impostosMes: number;
  despesasAdminMes: number;
  margemMediaProjetos: number;
  projetosMargemNegativa: number;
  fluxo30: number;
  fluxo60: number;
  fluxo90: number;
}

export function calcDashboardMetrics(input: {
  bankBalances: { saldoInicial: number; movements: number }[];
  receivables: AccountsReceivable[];
  payables: AccountsPayable[];
  movements: FinancialMovement[];
  payrolls: PayrollEntry[];
  taxes: TaxObligation[];
  adminExpenses: AdminExpense[];
  projectMargins: number[];
  referenceDate?: Date;
}): DashboardMetrics {
  const now = input.referenceDate ?? new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);
  const today = startOfDay(now);

  const saldoAtual = input.bankBalances.reduce(
    (s, b) => s + b.saldoInicial + b.movements,
    0
  );

  const entradasPrevistasMes = input.receivables
    .filter(
      (r) =>
        (r.status === "ABERTA" || r.status === "ATRASADA") &&
        r.dataVencimento >= monthStart &&
        r.dataVencimento <= monthEnd
    )
    .reduce((s, r) => s + (r.valorLiquido - r.valorRecebido), 0);

  const saidasPrevistasMes = input.payables
    .filter(
      (p) =>
        (p.status === "ABERTA" || p.status === "ATRASADA") &&
        p.dataVencimento >= monthStart &&
        p.dataVencimento <= monthEnd
    )
    .reduce((s, p) => s + (p.valorLiquido - p.valorPago), 0);

  const entradasRealizadasMes = input.movements
    .filter(
      (m) =>
        m.tipo === "ENTRADA" && m.data >= monthStart && m.data <= monthEnd
    )
    .reduce((s, m) => s + m.valor, 0);

  const saidasRealizadasMes = input.movements
    .filter(
      (m) => m.tipo === "SAIDA" && m.data >= monthStart && m.data <= monthEnd
    )
    .reduce((s, m) => s + m.valor, 0);

  const contasReceberAberto = input.receivables
    .filter((r) => r.status === "ABERTA" || r.status === "ATRASADA" || r.status === "PARCIALMENTE_RECEBIDA")
    .reduce((s, r) => s + (r.valorLiquido - r.valorRecebido), 0);

  const contasPagarAberto = input.payables
    .filter((p) => p.status === "ABERTA" || p.status === "ATRASADA" || p.status === "PARCIALMENTE_PAGA")
    .reduce((s, p) => s + (p.valorLiquido - p.valorPago), 0);

  const contasVencidas =
    input.receivables
      .filter((r) => r.status === "ATRASADA")
      .reduce((s, r) => s + (r.valorLiquido - r.valorRecebido), 0) +
    input.payables
      .filter((p) => p.status === "ATRASADA")
      .reduce((s, p) => s + (p.valorLiquido - p.valorPago), 0);

  const competenciaAtual = format(now, "MM/yyyy");
  const folhaMes = input.payrolls
    .filter((p) => p.competencia === competenciaAtual && p.status !== "CANCELADA")
    .reduce((s, p) => s + p.valorLiquido, 0);

  const impostosMes = input.taxes
    .filter((t) => t.competencia === competenciaAtual && t.status !== "CANCELADO")
    .reduce((s, t) => s + t.valor, 0);

  const despesasAdminMes = input.adminExpenses
    .filter(
      (e) =>
        e.dataVencimento >= monthStart &&
        e.dataVencimento <= monthEnd &&
        e.status !== "CANCELADA"
    )
    .reduce((s, e) => s + e.valor, 0);

  const margemMediaProjetos =
    input.projectMargins.length > 0
      ? input.projectMargins.reduce((a, b) => a + b, 0) / input.projectMargins.length
      : 0;

  const projetosMargemNegativa = input.projectMargins.filter((m) => m < 0).length;

  const fluxoForPeriod = (days: number) => {
    const end = addDays(today, days);
    const entradas = input.receivables
      .filter(
        (r) =>
          (r.status === "ABERTA" || r.status === "ATRASADA") &&
          r.dataVencimento >= today &&
          r.dataVencimento <= end
      )
      .reduce((s, r) => s + (r.valorLiquido - r.valorRecebido), 0);
    const saidas = input.payables
      .filter(
        (p) =>
          (p.status === "ABERTA" || p.status === "ATRASADA") &&
          p.dataVencimento >= today &&
          p.dataVencimento <= end
      )
      .reduce((s, p) => s + (p.valorLiquido - p.valorPago), 0);
    return saldoAtual + entradas - saidas;
  };

  return {
    saldoAtual,
    entradasPrevistasMes,
    saidasPrevistasMes,
    resultadoProjetado: entradasPrevistasMes - saidasPrevistasMes,
    entradasRealizadasMes,
    saidasRealizadasMes,
    resultadoRealizado: entradasRealizadasMes - saidasRealizadasMes,
    contasReceberAberto,
    contasPagarAberto,
    contasVencidas,
    folhaMes,
    impostosMes,
    despesasAdminMes,
    margemMediaProjetos,
    projetosMargemNegativa,
    fluxo30: fluxoForPeriod(30),
    fluxo60: fluxoForPeriod(60),
    fluxo90: fluxoForPeriod(90),
  };
}

export interface CashFlowPoint {
  date: string;
  entradasPrevistas: number;
  saidasPrevistas: number;
  saldoProjetado: number;
  entradasRealizadas: number;
  saidasRealizadas: number;
  saldoReal: number;
}

export function calcCashFlow(input: {
  startDate: Date;
  endDate: Date;
  saldoInicial: number;
  receivables: AccountsReceivable[];
  payables: AccountsPayable[];
  movements: FinancialMovement[];
}): CashFlowPoint[] {
  const days = eachDayOfInterval({
    start: input.startDate,
    end: input.endDate,
  });

  let saldoProjetado = input.saldoInicial;
  let saldoReal = input.saldoInicial;

  return days.map((day) => {
    const dayStart = startOfDay(day);
    const entradasPrevistas = input.receivables
      .filter(
        (r) =>
          (r.status === "ABERTA" || r.status === "ATRASADA") &&
          startOfDay(r.dataVencimento).getTime() === dayStart.getTime()
      )
      .reduce((s, r) => s + (r.valorLiquido - r.valorRecebido), 0);

    const saidasPrevistas = input.payables
      .filter(
        (p) =>
          (p.status === "ABERTA" || p.status === "ATRASADA") &&
          startOfDay(p.dataVencimento).getTime() === dayStart.getTime()
      )
      .reduce((s, p) => s + (p.valorLiquido - p.valorPago), 0);

    const entradasRealizadas = input.movements
      .filter(
        (m) =>
          m.tipo === "ENTRADA" &&
          startOfDay(m.data).getTime() === dayStart.getTime()
      )
      .reduce((s, m) => s + m.valor, 0);

    const saidasRealizadas = input.movements
      .filter(
        (m) =>
          m.tipo === "SAIDA" &&
          startOfDay(m.data).getTime() === dayStart.getTime()
      )
      .reduce((s, m) => s + m.valor, 0);

    saldoProjetado += entradasPrevistas - saidasPrevistas;
    saldoReal += entradasRealizadas - saidasRealizadas;

    return {
      date: format(day, "dd/MM/yyyy"),
      entradasPrevistas,
      saidasPrevistas,
      saldoProjetado,
      entradasRealizadas,
      saidasRealizadas,
      saldoReal,
    };
  });
}

export interface DRELine {
  label: string;
  value: number;
  level: number;
}

export function calcDRE(input: {
  receitaBruta: number;
  impostosReceita: number;
  custoProjetos: number;
  despesasComerciais: number;
  despesasAdministrativas: number;
  folhaAdministrativa: number;
  proLabore: number;
  jurosTarifas: number;
}): DRELine[] {
  const receitaLiquida = input.receitaBruta - input.impostosReceita;
  const margemBruta = receitaLiquida - input.custoProjetos;
  const resultadoOperacional =
    margemBruta -
    input.despesasComerciais -
    input.despesasAdministrativas -
    input.folhaAdministrativa -
    input.proLabore;
  const resultadoFinal = resultadoOperacional - input.jurosTarifas;

  return [
    { label: "Receita bruta", value: input.receitaBruta, level: 0 },
    { label: "(-) Impostos sobre receita", value: -input.impostosReceita, level: 1 },
    { label: "Receita líquida", value: receitaLiquida, level: 0 },
    { label: "(-) Custo dos projetos vendidos", value: -input.custoProjetos, level: 1 },
    { label: "Margem bruta", value: margemBruta, level: 0 },
    { label: "(-) Despesas comerciais", value: -input.despesasComerciais, level: 1 },
    { label: "(-) Despesas administrativas", value: -input.despesasAdministrativas, level: 1 },
    { label: "(-) Folha administrativa", value: -input.folhaAdministrativa, level: 1 },
    { label: "(-) Pró-labore", value: -input.proLabore, level: 1 },
    { label: "Resultado operacional", value: resultadoOperacional, level: 0 },
    { label: "(-) Juros e tarifas", value: -input.jurosTarifas, level: 1 },
    { label: "Resultado final", value: resultadoFinal, level: 0 },
  ];
}

export function isOverdue(dueDate: Date, status: string): boolean {
  const openStatuses = ["ABERTA", "ABERTO", "PARCIALMENTE_PAGA", "PARCIALMENTE_RECEBIDA"];
  return openStatuses.includes(status) && isBefore(startOfDay(dueDate), startOfDay(new Date()));
}

export function calcBankBalance(
  saldoInicial: number,
  movements: Pick<FinancialMovement, "tipo" | "valor">[]
): number {
  return movements.reduce((balance, m) => {
    return m.tipo === "ENTRADA" ? balance + m.valor : balance - m.valor;
  }, saldoInicial);
}
