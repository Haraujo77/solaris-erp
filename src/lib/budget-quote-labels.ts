import type {
  BudgetStatus,
  BudgetLineCategory,
  BudgetPaymentScheduleType,
} from "@/generated/prisma/client";

export const budgetStatusLabels: Record<BudgetStatus, string> = {
  RASCUNHO: "Rascunho",
  ENVIADO: "Enviado",
  APROVADO: "Aprovado",
  RECUSADO: "Recusado",
  EXPIRADO: "Expirado",
};

export const budgetLineCategoryLabels: Record<BudgetLineCategory, string> = {
  MODULO: "Módulos",
  INVERSOR: "Inversor(es)",
  ESTRUTURA: "Estrutura",
  MATERIAL_ELETRICO: "Material elétrico",
  ENGENHARIA: "Engenharia / projeto",
  INSTALACAO: "Instalação / mão de obra",
  FRETE: "Frete",
  COMISSAO: "Comissão comercial",
  IMPOSTO: "Provisão impostos",
  OUTRO: "Outros",
};

export const budgetPaymentTypeLabels: Record<BudgetPaymentScheduleType, string> = {
  ENTRADA: "Entrada",
  PARCELA: "Parcela",
  FINANCIAMENTO: "Financiamento",
};

export function budgetStatusVariant(
  status: BudgetStatus
): "default" | "success" | "warning" | "danger" | "info" {
  switch (status) {
    case "APROVADO":
      return "success";
    case "ENVIADO":
      return "info";
    case "RASCUNHO":
      return "default";
    case "RECUSADO":
      return "danger";
    case "EXPIRADO":
      return "warning";
    default:
      return "default";
  }
}
