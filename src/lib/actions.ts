"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "./prisma";
import { registerPayablePayment, registerReceivablePayment } from "./financial-service";

export async function createClient(formData: FormData) {
  const tipo = formData.get("tipo") as "PF" | "PJ";
  const client = await prisma.client.create({
    data: {
      tipo,
      nome: String(formData.get("nome")),
      razaoSocial: String(formData.get("razaoSocial") || "") || null,
      nomeFantasia: String(formData.get("nomeFantasia") || "") || null,
      cpfCnpj: String(formData.get("cpfCnpj")).replace(/\D/g, ""),
      email: String(formData.get("email") || "") || null,
      telefone: String(formData.get("telefone") || "") || null,
      whatsapp: String(formData.get("whatsapp") || "") || null,
      cep: String(formData.get("cep") || "") || null,
      endereco: String(formData.get("endereco") || "") || null,
      cidade: String(formData.get("cidade") || "") || null,
      estado: String(formData.get("estado") || "") || null,
      observacoes: String(formData.get("observacoes") || "") || null,
    },
  });
  revalidatePath("/clientes");
  redirect(`/clientes?created=${client.id}`);
}

export async function createProject(formData: FormData) {
  const clientId = String(formData.get("clientId"));
  const codigo = String(formData.get("codigo"));
  const valorContratado = parseFloat(String(formData.get("valorContratado")));

  const project = await prisma.project.create({
    data: {
      codigo,
      nome: String(formData.get("nome")),
      clientId,
      tipo: String(formData.get("tipo")) as never,
      status: "ORCAMENTO",
      valorContratado,
      potenciaKwp: parseFloat(String(formData.get("potenciaKwp") || "0")) || null,
      enderecoInstalacao: String(formData.get("enderecoInstalacao") || "") || null,
      cidadeInstalacao: String(formData.get("cidadeInstalacao") || "") || null,
      estadoInstalacao: String(formData.get("estadoInstalacao") || "") || null,
      responsavelComercial: String(formData.get("responsavelComercial") || "") || null,
      responsavelTecnico: String(formData.get("responsavelTecnico") || "") || null,
    },
  });

  await prisma.costCenter.create({
    data: { codigo: `PRJ-${codigo}`, nome: project.nome, projectId: project.id },
  });

  revalidatePath("/projetos");
  redirect(`/projetos/${project.id}`);
}

export async function updateProject(formData: FormData) {
  const id = String(formData.get("id"));
  const nome = String(formData.get("nome"));
  const valorContratado = parseFloat(String(formData.get("valorContratado")));
  const dataInicio = formData.get("dataInicioPrevista");
  const dataConclusao = formData.get("dataConclusaoPrevista");

  await prisma.project.update({
    where: { id },
    data: {
      nome,
      clientId: String(formData.get("clientId")),
      tipo: String(formData.get("tipo")) as never,
      status: String(formData.get("status")) as never,
      valorContratado,
      potenciaKwp: parseFloat(String(formData.get("potenciaKwp") || "0")) || null,
      enderecoInstalacao: String(formData.get("enderecoInstalacao") || "") || null,
      cidadeInstalacao: String(formData.get("cidadeInstalacao") || "") || null,
      estadoInstalacao: String(formData.get("estadoInstalacao") || "") || null,
      cepInstalacao: String(formData.get("cepInstalacao") || "") || null,
      responsavelComercial: String(formData.get("responsavelComercial") || "") || null,
      responsavelTecnico: String(formData.get("responsavelTecnico") || "") || null,
      observacoes: String(formData.get("observacoes") || "") || null,
      dataInicioPrevista: dataInicio ? new Date(String(dataInicio)) : null,
      dataConclusaoPrevista: dataConclusao ? new Date(String(dataConclusao)) : null,
    },
  });

  await prisma.costCenter.updateMany({
    where: { projectId: id },
    data: { nome },
  });

  revalidatePath("/projetos");
  revalidatePath(`/projetos/${id}`);
  redirect(`/projetos/${id}`);
}

export async function createReceivable(formData: FormData) {
  const valorBruto = parseFloat(String(formData.get("valorBruto")));
  const descontos = parseFloat(String(formData.get("descontos") || "0"));
  const valorLiquido = valorBruto - descontos;

  await prisma.accountsReceivable.create({
    data: {
      projectId: String(formData.get("projectId") || "") || null,
      clientId: String(formData.get("clientId") || "") || null,
      descricao: String(formData.get("descricao")),
      valorBruto,
      descontos,
      valorLiquido,
      dataCompetencia: new Date(String(formData.get("dataCompetencia"))),
      dataVencimento: new Date(String(formData.get("dataVencimento"))),
      status: "ABERTA",
      metodoRecebimento: (String(formData.get("metodo") || "PIX")) as never,
    },
  });
  revalidatePath("/contas-receber");
  redirect("/contas-receber");
}

export async function createPayable(formData: FormData) {
  const valorBruto = parseFloat(String(formData.get("valorBruto")));
  const descontos = parseFloat(String(formData.get("descontos") || "0"));
  const valorLiquido = valorBruto - descontos;

  await prisma.accountsPayable.create({
    data: {
      origem: "MANUAL",
      projectId: String(formData.get("projectId") || "") || null,
      fornecedorId: String(formData.get("fornecedorId") || "") || null,
      descricao: String(formData.get("descricao")),
      valorBruto,
      descontos,
      valorLiquido,
      dataCompetencia: new Date(String(formData.get("dataCompetencia"))),
      dataVencimento: new Date(String(formData.get("dataVencimento"))),
      status: "ABERTA",
      metodoPagamento: (String(formData.get("metodo") || "PIX")) as never,
    },
  });
  revalidatePath("/contas-pagar");
  redirect("/contas-pagar");
}

export async function payReceivable(formData: FormData) {
  const id = String(formData.get("id"));
  const amount = parseFloat(String(formData.get("amount")));
  const bankAccountId = String(formData.get("bankAccountId"));
  await registerReceivablePayment(id, amount, new Date(), bankAccountId);
  revalidatePath("/contas-receber");
  revalidatePath("/");
}

export async function payPayable(formData: FormData) {
  const id = String(formData.get("id"));
  const amount = parseFloat(String(formData.get("amount")));
  const bankAccountId = String(formData.get("bankAccountId"));
  await registerPayablePayment(id, amount, new Date(), bankAccountId);
  revalidatePath("/contas-pagar");
  revalidatePath("/");
}
