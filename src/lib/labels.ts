import type {
  ProjectStatus,
  ProjectType,
  PayableStatus,
  ReceivableStatus,
  PaymentMethod,
  EmploymentType,
  EmployeeStatus,
  SupplierType,
  ProviderType,
  ContractType,
  ExpenseCategory,
  TaxType,
  TaxStatus,
  CommissionStatus,
  PayrollStatus,
  ProLaboreStatus,
  ExpenseStatus,
} from "@/generated/prisma/client";

export const projectStatusLabels: Record<ProjectStatus, string> = {
  LEAD: "Lead",
  ORCAMENTO: "Orçamento",
  APROVADO: "Aprovado",
  EM_COMPRAS: "Em compras",
  EM_INSTALACAO: "Em instalação",
  CONCLUIDO: "Concluído",
  CANCELADO: "Cancelado",
};

export const projectTypeLabels: Record<ProjectType, string> = {
  RESIDENCIAL: "Residencial",
  COMERCIAL: "Comercial",
  RURAL: "Rural",
  INDUSTRIAL: "Industrial",
};

export const payableStatusLabels: Record<PayableStatus, string> = {
  ABERTA: "Aberta",
  PAGA: "Paga",
  ATRASADA: "Atrasada",
  CANCELADA: "Cancelada",
  PARCIALMENTE_PAGA: "Parcialmente paga",
};

export const receivableStatusLabels: Record<ReceivableStatus, string> = {
  ABERTA: "Aberta",
  RECEBIDA: "Recebida",
  ATRASADA: "Atrasada",
  CANCELADA: "Cancelada",
  PARCIALMENTE_RECEBIDA: "Parcialmente recebida",
};

export const paymentMethodLabels: Record<PaymentMethod, string> = {
  PIX: "PIX",
  BOLETO: "Boleto",
  TRANSFERENCIA: "Transferência",
  CARTAO: "Cartão",
  DINHEIRO: "Dinheiro",
  FINANCIAMENTO: "Financiamento",
  OUTRO: "Outro",
};

export const employmentTypeLabels: Record<EmploymentType, string> = {
  CLT: "CLT",
  PJ: "PJ",
  AUTONOMO: "Autônomo",
  SOCIO: "Sócio",
};

export const employeeStatusLabels: Record<EmployeeStatus, string> = {
  ATIVO: "Ativo",
  AFASTADO: "Afastado",
  DESLIGADO: "Desligado",
};

export const supplierTypeLabels: Record<SupplierType, string> = {
  EQUIPAMENTOS: "Equipamentos",
  MATERIAL_ELETRICO: "Material elétrico",
  SERVICO: "Serviço",
  FRETE: "Frete",
  MAO_DE_OBRA: "Mão de obra",
  CONTABILIDADE: "Contabilidade",
  SOFTWARE: "Software",
  ALUGUEL: "Aluguel",
  OUTROS: "Outros",
};

export const providerTypeLabels: Record<ProviderType, string> = {
  ELETRICISTA: "Eletricista",
  INSTALADOR: "Instalador",
  ENGENHEIRO: "Engenheiro",
  PROJETISTA: "Projetista",
  VENDEDOR: "Vendedor",
  ADMINISTRATIVO: "Administrativo",
  CONTADOR: "Contador",
  OUTRO: "Outro",
};

export const contractTypeLabels: Record<ContractType, string> = {
  PJ: "PJ",
  AUTONOMO: "Autônomo",
  DIARIA: "Diária",
  EMPREITADA: "Empreitada",
  MENSALISTA: "Mensalista",
};

export const expenseCategoryLabels: Record<ExpenseCategory, string> = {
  ALUGUEL: "Aluguel",
  ENERGIA: "Energia elétrica",
  AGUA: "Água",
  INTERNET: "Internet",
  TELEFONE: "Telefone",
  CONTABILIDADE: "Contabilidade",
  SOFTWARE: "Software",
  MARKETING: "Marketing",
  ESCRITORIO: "Escritório",
  VEICULOS: "Veículos",
  COMBUSTIVEL: "Combustível",
  MANUTENCAO: "Manutenção",
  FERRAMENTAS: "Ferramentas",
  EPIS: "EPIs",
  SEGUROS: "Seguros",
  TARIFAS_BANCARIAS: "Tarifas bancárias",
  JUROS: "Juros",
  EMPRESTIMOS: "Empréstimos",
  IMPOSTOS: "Impostos",
  PRO_LABORE: "Pró-labore",
  FOLHA_ADMINISTRATIVA: "Folha administrativa",
  OUTROS: "Outros",
};

export const taxTypeLabels: Record<TaxType, string> = {
  DAS: "DAS",
  ISS: "ISS",
  INSS: "INSS",
  FGTS: "FGTS",
  IRRF: "IRRF",
  CSLL: "CSLL",
  PIS: "PIS",
  COFINS: "COFINS",
  ICMS: "ICMS",
  OUTRO: "Outro",
};

export const taxStatusLabels: Record<TaxStatus, string> = {
  ABERTO: "Aberto",
  PAGO: "Pago",
  ATRASADO: "Atrasado",
  CANCELADO: "Cancelado",
};

export const commissionStatusLabels: Record<CommissionStatus, string> = {
  PREVISTA: "Prevista",
  LIBERADA: "Liberada",
  PAGA: "Paga",
  CANCELADA: "Cancelada",
};

export const payrollStatusLabels: Record<PayrollStatus, string> = {
  ABERTA: "Aberta",
  PAGA: "Paga",
  ATRASADA: "Atrasada",
  CANCELADA: "Cancelada",
};

export const proLaboreStatusLabels: Record<ProLaboreStatus, string> = {
  ABERTA: "Aberta",
  PAGA: "Paga",
  ATRASADA: "Atrasada",
  CANCELADA: "Cancelada",
};

export const expenseStatusLabels: Record<ExpenseStatus, string> = {
  ABERTA: "Aberta",
  PAGA: "Paga",
  ATRASADA: "Atrasada",
  CANCELADA: "Cancelada",
};

export type ProjectFinancialStatus =
  | "SAUDAVEL"
  | "ATENCAO"
  | "CRITICO"
  | "CAIXA_PRESSIONADO"
  | "INADIMPLENTE";

export const projectFinancialStatusLabels: Record<ProjectFinancialStatus, string> = {
  SAUDAVEL: "Saudável",
  ATENCAO: "Atenção",
  CRITICO: "Crítico",
  CAIXA_PRESSIONADO: "Caixa pressionado",
  INADIMPLENTE: "Inadimplente",
};
