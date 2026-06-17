import type { BudgetLineCategory } from "@/generated/prisma/client";

export type BudgetLineInput = {
  categoria: BudgetLineCategory;
  quantidade: number;
  valorUnitario: number;
  potenciaUnitaria?: number | null;
};

const MATERIAL_CATEGORIES: BudgetLineCategory[] = [
  "MODULO",
  "INVERSOR",
  "ESTRUTURA",
  "MATERIAL_ELETRICO",
];

export function calcLineTotal(quantidade: number, valorUnitario: number): number {
  return quantidade * valorUnitario;
}

export function calcSubtotalsByCategory(lines: BudgetLineInput[]) {
  let subtotalMateriais = 0;
  let subtotalServicos = 0;

  for (const line of lines) {
    const total = calcLineTotal(line.quantidade, line.valorUnitario);
    if (MATERIAL_CATEGORIES.includes(line.categoria)) {
      subtotalMateriais += total;
    } else {
      subtotalServicos += total;
    }
  }

  return { subtotalMateriais, subtotalServicos };
}

export function calcBudgetTotal(
  subtotalMateriais: number,
  subtotalServicos: number,
  bdiPercentual: number
): number {
  const base = subtotalMateriais + subtotalServicos;
  return base * (1 + bdiPercentual / 100);
}

export function calcKwpFromModules(lines: BudgetLineInput[]): number {
  return lines
    .filter((l) => l.categoria === "MODULO")
    .reduce((sum, l) => {
      const watts = (l.potenciaUnitaria ?? 0) * l.quantidade;
      return sum + watts / 1000;
    }, 0);
}

export function calcBudgetSummary(
  lines: BudgetLineInput[],
  bdiPercentual: number
) {
  const { subtotalMateriais, subtotalServicos } = calcSubtotalsByCategory(lines);
  const valorTotal = calcBudgetTotal(subtotalMateriais, subtotalServicos, bdiPercentual);
  const potenciaKwp = calcKwpFromModules(lines);

  return {
    subtotalMateriais,
    subtotalServicos,
    valorTotal,
    potenciaKwp: potenciaKwp > 0 ? potenciaKwp : null,
  };
}

export function calcPaymentScheduleAmounts(
  valorTotal: number,
  schedule: {
    tipo: string;
    descricao: string;
    percentual?: number | null;
    valor: number;
    parcelas: number;
    diasAposAprovacao?: number | null;
    metodoPagamento?: string | null;
  }[]
) {
  return schedule.map((item) => {
    const valor =
      item.percentual != null && item.percentual > 0
        ? (valorTotal * item.percentual) / 100
        : item.valor;
    return { ...item, valorCalculado: valor, valorParcela: valor / Math.max(item.parcelas, 1) };
  });
}
