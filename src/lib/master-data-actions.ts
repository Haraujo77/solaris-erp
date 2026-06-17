"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { assertAuthenticated } from "@/lib/auth";
import { recordAudit } from "@/lib/audit";
import { bool, dateOrNull, intOrNull, num, str, strRequired } from "@/lib/form-utils";
import { prisma } from "@/lib/prisma";

function cpfCnpjDigits(value: string | null) {
  return value?.replace(/\D/g, "") ?? null;
}

// ─── Clientes ────────────────────────────────────────────────────────────────

export async function updateClient(formData: FormData) {
  await assertAuthenticated();
  const id = strRequired(formData, "id");
  await prisma.client.update({
    where: { id },
    data: {
      tipo: strRequired(formData, "tipo") as "PF" | "PJ",
      nome: strRequired(formData, "nome"),
      razaoSocial: str(formData, "razaoSocial"),
      nomeFantasia: str(formData, "nomeFantasia"),
      cpfCnpj: cpfCnpjDigits(strRequired(formData, "cpfCnpj"))!,
      email: str(formData, "email"),
      telefone: str(formData, "telefone"),
      whatsapp: str(formData, "whatsapp"),
      cep: str(formData, "cep"),
      endereco: str(formData, "endereco"),
      cidade: str(formData, "cidade"),
      estado: str(formData, "estado"),
      observacoes: str(formData, "observacoes"),
    },
  });
  await recordAudit("Client", id, "UPDATE");
  revalidatePath("/clientes");
  redirect(`/clientes/${id}/editar?saved=1`);
}

// ─── Fornecedores ────────────────────────────────────────────────────────────

export async function createSupplier(formData: FormData) {
  await assertAuthenticated();
  const supplier = await prisma.supplier.create({
    data: {
      nome: strRequired(formData, "nome"),
      razaoSocial: str(formData, "razaoSocial"),
      nomeFantasia: str(formData, "nomeFantasia"),
      cpfCnpj: cpfCnpjDigits(str(formData, "cpfCnpj")),
      tipo: strRequired(formData, "tipo") as never,
      email: str(formData, "email"),
      telefone: str(formData, "telefone"),
      pix: str(formData, "pix"),
      banco: str(formData, "banco"),
      agencia: str(formData, "agencia"),
      conta: str(formData, "conta"),
      prazoMedioPagamento: intOrNull(formData, "prazoMedioPagamento"),
      observacoes: str(formData, "observacoes"),
    },
  });
  await recordAudit("Supplier", supplier.id, "CREATE");
  revalidatePath("/fornecedores");
  redirect(`/fornecedores/${supplier.id}/editar`);
}

export async function updateSupplier(formData: FormData) {
  await assertAuthenticated();
  const id = strRequired(formData, "id");
  await prisma.supplier.update({
    where: { id },
    data: {
      nome: strRequired(formData, "nome"),
      razaoSocial: str(formData, "razaoSocial"),
      nomeFantasia: str(formData, "nomeFantasia"),
      cpfCnpj: cpfCnpjDigits(str(formData, "cpfCnpj")),
      tipo: strRequired(formData, "tipo") as never,
      email: str(formData, "email"),
      telefone: str(formData, "telefone"),
      pix: str(formData, "pix"),
      banco: str(formData, "banco"),
      agencia: str(formData, "agencia"),
      conta: str(formData, "conta"),
      prazoMedioPagamento: intOrNull(formData, "prazoMedioPagamento"),
      observacoes: str(formData, "observacoes"),
    },
  });
  await recordAudit("Supplier", id, "UPDATE");
  revalidatePath("/fornecedores");
  redirect(`/fornecedores/${id}/editar?saved=1`);
}

// ─── Funcionários ────────────────────────────────────────────────────────────

export async function createEmployee(formData: FormData) {
  await assertAuthenticated();
  const employee = await prisma.employee.create({
    data: {
      nome: strRequired(formData, "nome"),
      cpf: cpfCnpjDigits(str(formData, "cpf")),
      cargo: str(formData, "cargo"),
      tipoVinculo: strRequired(formData, "tipoVinculo") as never,
      salarioBase: num(formData, "salarioBase"),
      valorDiario: num(formData, "valorDiario") || null,
      valorHora: num(formData, "valorHora") || null,
      costCenterId: str(formData, "costCenterId"),
      dataAdmissao: dateOrNull(formData, "dataAdmissao"),
      status: strRequired(formData, "status") as never,
      telefone: str(formData, "telefone"),
      email: str(formData, "email"),
      pix: str(formData, "pix"),
      banco: str(formData, "banco"),
      agencia: str(formData, "agencia"),
      conta: str(formData, "conta"),
      observacoes: str(formData, "observacoes"),
    },
  });
  await recordAudit("Employee", employee.id, "CREATE");
  revalidatePath("/funcionarios");
  redirect(`/funcionarios/${employee.id}/editar`);
}

export async function updateEmployee(formData: FormData) {
  await assertAuthenticated();
  const id = strRequired(formData, "id");
  await prisma.employee.update({
    where: { id },
    data: {
      nome: strRequired(formData, "nome"),
      cpf: cpfCnpjDigits(str(formData, "cpf")),
      cargo: str(formData, "cargo"),
      tipoVinculo: strRequired(formData, "tipoVinculo") as never,
      salarioBase: num(formData, "salarioBase"),
      valorDiario: num(formData, "valorDiario") || null,
      valorHora: num(formData, "valorHora") || null,
      costCenterId: str(formData, "costCenterId"),
      dataAdmissao: dateOrNull(formData, "dataAdmissao"),
      status: strRequired(formData, "status") as never,
      telefone: str(formData, "telefone"),
      email: str(formData, "email"),
      pix: str(formData, "pix"),
      banco: str(formData, "banco"),
      agencia: str(formData, "agencia"),
      conta: str(formData, "conta"),
      observacoes: str(formData, "observacoes"),
    },
  });
  await recordAudit("Employee", id, "UPDATE");
  revalidatePath("/funcionarios");
  redirect(`/funcionarios/${id}/editar?saved=1`);
}

// ─── Prestadores ─────────────────────────────────────────────────────────────

export async function createServiceProvider(formData: FormData) {
  await assertAuthenticated();
  const provider = await prisma.serviceProvider.create({
    data: {
      nome: strRequired(formData, "nome"),
      cpfCnpj: cpfCnpjDigits(str(formData, "cpfCnpj")),
      tipo: strRequired(formData, "tipo") as never,
      tipoContratacao: strRequired(formData, "tipoContratacao") as never,
      valorPadrao: num(formData, "valorPadrao"),
      pix: str(formData, "pix"),
      banco: str(formData, "banco"),
      agencia: str(formData, "agencia"),
      conta: str(formData, "conta"),
      emiteNotaFiscal: bool(formData, "emiteNotaFiscal"),
      observacoes: str(formData, "observacoes"),
    },
  });
  await recordAudit("ServiceProvider", provider.id, "CREATE");
  revalidatePath("/prestadores");
  redirect(`/prestadores/${provider.id}/editar`);
}

export async function updateServiceProvider(formData: FormData) {
  await assertAuthenticated();
  const id = strRequired(formData, "id");
  await prisma.serviceProvider.update({
    where: { id },
    data: {
      nome: strRequired(formData, "nome"),
      cpfCnpj: cpfCnpjDigits(str(formData, "cpfCnpj")),
      tipo: strRequired(formData, "tipo") as never,
      tipoContratacao: strRequired(formData, "tipoContratacao") as never,
      valorPadrao: num(formData, "valorPadrao"),
      pix: str(formData, "pix"),
      banco: str(formData, "banco"),
      agencia: str(formData, "agencia"),
      conta: str(formData, "conta"),
      emiteNotaFiscal: bool(formData, "emiteNotaFiscal"),
      observacoes: str(formData, "observacoes"),
    },
  });
  await recordAudit("ServiceProvider", id, "UPDATE");
  revalidatePath("/prestadores");
  redirect(`/prestadores/${id}/editar?saved=1`);
}

// ─── Centros de custo ────────────────────────────────────────────────────────

export async function createCostCenter(formData: FormData) {
  await assertAuthenticated();
  const cc = await prisma.costCenter.create({
    data: {
      codigo: strRequired(formData, "codigo"),
      nome: strRequired(formData, "nome"),
      descricao: str(formData, "descricao"),
    },
  });
  await recordAudit("CostCenter", cc.id, "CREATE");
  revalidatePath("/centros-custo");
  redirect(`/centros-custo/${cc.id}/editar`);
}

export async function updateCostCenter(formData: FormData) {
  await assertAuthenticated();
  const id = strRequired(formData, "id");
  await prisma.costCenter.update({
    where: { id },
    data: {
      codigo: strRequired(formData, "codigo"),
      nome: strRequired(formData, "nome"),
      descricao: str(formData, "descricao"),
    },
  });
  await recordAudit("CostCenter", id, "UPDATE");
  revalidatePath("/centros-custo");
  redirect(`/centros-custo/${id}/editar?saved=1`);
}

// ─── Contas bancárias ────────────────────────────────────────────────────────

export async function createBankAccount(formData: FormData) {
  await assertAuthenticated();
  const account = await prisma.bankAccount.create({
    data: {
      nome: strRequired(formData, "nome"),
      banco: str(formData, "banco"),
      agencia: str(formData, "agencia"),
      conta: str(formData, "conta"),
      tipo: strRequired(formData, "tipo") as never,
      saldoInicial: num(formData, "saldoInicial"),
      ativo: bool(formData, "ativo"),
    },
  });
  await recordAudit("BankAccount", account.id, "CREATE");
  revalidatePath("/configuracoes");
  redirect(`/configuracoes/contas/${account.id}/editar`);
}

export async function updateBankAccount(formData: FormData) {
  await assertAuthenticated();
  const id = strRequired(formData, "id");
  await prisma.bankAccount.update({
    where: { id },
    data: {
      nome: strRequired(formData, "nome"),
      banco: str(formData, "banco"),
      agencia: str(formData, "agencia"),
      conta: str(formData, "conta"),
      tipo: strRequired(formData, "tipo") as never,
      saldoInicial: num(formData, "saldoInicial"),
      ativo: bool(formData, "ativo"),
    },
  });
  await recordAudit("BankAccount", id, "UPDATE");
  revalidatePath("/configuracoes");
  redirect(`/configuracoes/contas/${id}/editar?saved=1`);
}

// ─── Empresa ─────────────────────────────────────────────────────────────────

export async function updateCompanySettings(formData: FormData) {
  await assertAuthenticated();
  const id = strRequired(formData, "id");
  await prisma.companySettings.update({
    where: { id },
    data: {
      razaoSocial: strRequired(formData, "razaoSocial"),
      nomeFantasia: str(formData, "nomeFantasia"),
      cnpj: cpfCnpjDigits(str(formData, "cnpj")),
      taxRegime: strRequired(formData, "taxRegime") as never,
    },
  });
  await recordAudit("CompanySettings", id, "UPDATE");
  revalidatePath("/configuracoes");
  redirect("/configuracoes/editar?saved=1");
}
