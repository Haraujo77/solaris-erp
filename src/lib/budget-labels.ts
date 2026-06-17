import type { BudgetItemType } from "@/generated/prisma/client";

export const budgetItemTypeLabels: Record<BudgetItemType, string> = {
  MATERIAL: "Material",
  EQUIPAMENTO: "Equipamento",
  MAO_DE_OBRA: "Mão de obra",
  SERVICO: "Serviço",
  IMPOSTO: "Imposto",
  COMISSAO: "Comissão",
  FRETE: "Frete",
  OUTRO: "Outro",
};
