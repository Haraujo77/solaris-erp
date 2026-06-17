import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { createClient } from "@supabase/supabase-js";
import { addDays, subDays, startOfMonth, endOfMonth } from "date-fns";

const connectionString =
  process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? process.env.DATABASE_URL_DIRECT;
if (!connectionString) {
  throw new Error("DATABASE_URL/DIRECT_URL não configurada para o seed");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  await prisma.financialMovement.deleteMany();
  await prisma.accountsPayable.deleteMany();
  await prisma.accountsReceivable.deleteMany();
  await prisma.payrollEntry.deleteMany();
  await prisma.proLabore.deleteMany();
  await prisma.commission.deleteMany();
  await prisma.adminExpense.deleteMany();
  await prisma.taxObligation.deleteMany();
  await prisma.document.deleteMany();
  await prisma.projectLaborAllocation.deleteMany();
  await prisma.budgetPaymentSchedule.deleteMany();
  await prisma.budgetLineItem.deleteMany();
  await prisma.budget.deleteMany();
  await prisma.projectBudgetItem.deleteMany();
  await prisma.project.deleteMany();
  await prisma.costCenter.deleteMany();
  await prisma.employee.deleteMany();
  await prisma.serviceProvider.deleteMany();
  await prisma.supplier.deleteMany();
  await prisma.client.deleteMany();
  await prisma.financialCategory.deleteMany();
  await prisma.bankAccount.deleteMany();
  await prisma.companySettings.deleteMany();

  const now = new Date();
  const competencia = `${String(now.getMonth() + 1).padStart(2, "0")}/${now.getFullYear()}`;

  await prisma.companySettings.create({
    data: {
      razaoSocial: "SolarTech Engenharia Elétrica Ltda",
      nomeFantasia: "SolarTech Energia",
      cnpj: "12345678000199",
      taxRegime: "SIMPLES_NACIONAL",
    },
  });

  const bankMain = await prisma.bankAccount.create({
    data: { nome: "Conta Corrente — Banco Inter", banco: "Inter", agencia: "0001", conta: "12345-6", tipo: "CONTA_CORRENTE", saldoInicial: 85000 },
  });
  const bankCash = await prisma.bankAccount.create({
    data: { nome: "Caixa Físico", banco: "Caixa", tipo: "CAIXA_FISICO", saldoInicial: 2500 },
  });

  const costCenters = await Promise.all([
    prisma.costCenter.create({ data: { codigo: "ADM", nome: "Administrativo", descricao: "Despesas gerais administrativas" } }),
    prisma.costCenter.create({ data: { codigo: "COM", nome: "Comercial", descricao: "Vendas e marketing" } }),
    prisma.costCenter.create({ data: { codigo: "ENG", nome: "Engenharia", descricao: "Projetos e engenharia" } }),
    prisma.costCenter.create({ data: { codigo: "INS", nome: "Instalação", descricao: "Equipes de campo" } }),
    prisma.costCenter.create({ data: { codigo: "CMP", nome: "Estoque/Compras", descricao: "Compras de materiais" } }),
    prisma.costCenter.create({ data: { codigo: "DIR", nome: "Diretoria", descricao: "Pró-labore e diretoria" } }),
    prisma.costCenter.create({ data: { codigo: "IMP", nome: "Impostos", descricao: "Obrigações fiscais" } }),
    prisma.costCenter.create({ data: { codigo: "FIN", nome: "Financeiro", descricao: "Gestão financeira" } }),
  ]);
  const [ccAdm, ccCom, ccEng, ccIns, ccCmp, ccDir, ccImp] = costCenters;

  const categories = await Promise.all([
    prisma.financialCategory.create({ data: { codigo: "REC-VENDA", nome: "Venda de projeto solar", tipo: "ENTRADA" } }),
    prisma.financialCategory.create({ data: { codigo: "REC-ENTRADA", nome: "Entrada de contrato", tipo: "ENTRADA" } }),
    prisma.financialCategory.create({ data: { codigo: "REC-PARCELA", nome: "Parcela de cliente", tipo: "ENTRADA" } }),
    prisma.financialCategory.create({ data: { codigo: "SAI-MODULO", nome: "Módulos solares", tipo: "SAIDA" } }),
    prisma.financialCategory.create({ data: { codigo: "SAI-INVERSOR", nome: "Inversores", tipo: "SAIDA" } }),
    prisma.financialCategory.create({ data: { codigo: "SAI-MAT-ELET", nome: "Material elétrico", tipo: "SAIDA" } }),
    prisma.financialCategory.create({ data: { codigo: "SAI-MOBRA", nome: "Mão de obra instalação", tipo: "SAIDA" } }),
    prisma.financialCategory.create({ data: { codigo: "SAI-COMISSAO", nome: "Comissão", tipo: "SAIDA" } }),
    prisma.financialCategory.create({ data: { codigo: "SAI-FOLHA", nome: "Funcionários CLT", tipo: "SAIDA" } }),
    prisma.financialCategory.create({ data: { codigo: "SAI-IMPOSTO", nome: "Impostos", tipo: "SAIDA" } }),
    prisma.financialCategory.create({ data: { codigo: "SAI-ALUGUEL", nome: "Aluguel", tipo: "SAIDA" } }),
  ]);
  const [catVenda, catEntrada, catParcela, catModulo, catInversor, catMatElet, catMObra, catComissao, catFolha, catImposto, catAluguel] = categories;

  const clients = await Promise.all([
    prisma.client.create({ data: { tipo: "PF", nome: "Maria Silva Santos", cpfCnpj: "12345678901", email: "maria@email.com", telefone: "11999887766", cidade: "Campinas", estado: "SP", cep: "13010000", endereco: "Rua das Flores, 123" } }),
    prisma.client.create({ data: { tipo: "PJ", nome: "Agro Vale Ltda", razaoSocial: "Agro Vale Produção Ltda", nomeFantasia: "Agro Vale", cpfCnpj: "98765432000188", email: "financeiro@agrovale.com.br", telefone: "1933456789", cidade: "Ribeirão Preto", estado: "SP" } }),
    prisma.client.create({ data: { tipo: "PF", nome: "João Pedro Oliveira", cpfCnpj: "45678912345", whatsapp: "21988776655", cidade: "Niterói", estado: "RJ" } }),
    prisma.client.create({ data: { tipo: "PJ", nome: "Indústria Metalúrgica Norte", razaoSocial: "Metalúrgica Norte S.A.", cpfCnpj: "11222333000144", cidade: "Joinville", estado: "SC" } }),
    prisma.client.create({ data: { tipo: "PF", nome: "Ana Carolina Mendes", cpfCnpj: "78912345678", email: "ana.mendes@gmail.com", cidade: "Belo Horizonte", estado: "MG" } }),
  ]);

  const suppliers = await Promise.all([
    prisma.supplier.create({ data: { nome: "Canadian Solar Brasil", tipo: "EQUIPAMENTOS", cpfCnpj: "11111111000111", prazoMedioPagamento: 30 } }),
    prisma.supplier.create({ data: { nome: "Fronius do Brasil", tipo: "EQUIPAMENTOS", cpfCnpj: "22222222000122", prazoMedioPagamento: 45 } }),
    prisma.supplier.create({ data: { nome: "Weg Materiais Elétricos", tipo: "MATERIAL_ELETRICO", cpfCnpj: "33333333000133" } }),
    prisma.supplier.create({ data: { nome: "Transportes Rápido Sul", tipo: "FRETE", cpfCnpj: "44444444000144" } }),
    prisma.supplier.create({ data: { nome: "Contabilidade Solar Assessoria", tipo: "CONTABILIDADE", cpfCnpj: "55555555000155" } }),
    prisma.supplier.create({ data: { nome: "Estruturas Metálicas PR", tipo: "EQUIPAMENTOS", cpfCnpj: "66666666000166" } }),
    prisma.supplier.create({ data: { nome: "Distribuidora Elétrica Central", tipo: "MATERIAL_ELETRICO", cpfCnpj: "77777777000177" } }),
    prisma.supplier.create({ data: { nome: "Imobiliária Centro Empresarial", tipo: "ALUGUEL", cpfCnpj: "88888888000188" } }),
  ]);
  const [supModulos, supInversor, supWeg, supFrete, supContab, supEstrutura, supDistrib, supAluguel] = suppliers;

  const employees = await Promise.all([
    prisma.employee.create({ data: { nome: "Carlos Eduardo Lima", cpf: "11122233344", cargo: "Instalador Sênior", tipoVinculo: "CLT", salarioBase: 4500, costCenterId: ccIns.id, dataAdmissao: new Date("2023-03-15"), status: "ATIVO", pix: "11122233344" } }),
    prisma.employee.create({ data: { nome: "Fernanda Costa", cpf: "22233344455", cargo: "Engenheira Eletricista", tipoVinculo: "CLT", salarioBase: 12000, costCenterId: ccEng.id, dataAdmissao: new Date("2022-01-10"), status: "ATIVO" } }),
    prisma.employee.create({ data: { nome: "Ricardo Almeida", cpf: "33344455566", cargo: "Vendedor", tipoVinculo: "CLT", salarioBase: 3500, costCenterId: ccCom.id, dataAdmissao: new Date("2024-06-01"), status: "ATIVO" } }),
    prisma.employee.create({ data: { nome: "Patrícia Souza", cpf: "44455566677", cargo: "Administrativo Financeiro", tipoVinculo: "CLT", salarioBase: 4200, costCenterId: ccAdm.id, status: "ATIVO" } }),
    prisma.employee.create({ data: { nome: "Marcos Vieira — Sócio", cpf: "55566677788", cargo: "Diretor Técnico", tipoVinculo: "SOCIO", salarioBase: 0, costCenterId: ccDir.id, status: "ATIVO" } }),
    prisma.employee.create({ data: { nome: "Juliana Rocha — Sócia", cpf: "66677788899", cargo: "Diretora Comercial", tipoVinculo: "SOCIO", salarioBase: 0, costCenterId: ccDir.id, status: "ATIVO" } }),
  ]);
  const [empCarlos, empFernanda, empRicardo, empPatricia, socioMarcos, socioJuliana] = employees;

  const providers = await Promise.all([
    prisma.serviceProvider.create({ data: { nome: "Eletricista Paulo Mendes", cpfCnpj: "77788899900", tipo: "ELETRICISTA", tipoContratacao: "DIARIA", valorPadrao: 350, emiteNotaFiscal: false } }),
    prisma.serviceProvider.create({ data: { nome: "Instaladores Express PJ", cpfCnpj: "88899900011122", tipo: "INSTALADOR", tipoContratacao: "EMPREITADA", valorPadrao: 15000 } }),
    prisma.serviceProvider.create({ data: { nome: "Eng. Roberto Projetos", cpfCnpj: "99900011133", tipo: "PROJETISTA", tipoContratacao: "PJ", valorPadrao: 2500 } }),
    prisma.serviceProvider.create({ data: { nome: "Representante Comercial Sul", cpfCnpj: "00011122244", tipo: "VENDEDOR", tipoContratacao: "AUTONOMO", valorPadrao: 0, emiteNotaFiscal: false } }),
  ]);
  const [provPaulo, provExpress, provRoberto, provRep] = providers;

  const p1 = await prisma.project.create({
    data: {
      codigo: "SOL-2026-001", nome: "Residencial Maria Silva — 8,5 kWp", clientId: clients[0].id,
      enderecoInstalacao: "Rua das Flores, 123", cidadeInstalacao: "Campinas", estadoInstalacao: "SP",
      tipo: "RESIDENCIAL", potenciaKwp: 8.5, status: "EM_INSTALACAO", valorContratado: 42000,
      dataInicioPrevista: subDays(now, 30), dataConclusaoPrevista: addDays(now, 15),
      responsavelComercial: "Ricardo Almeida", responsavelTecnico: "Fernanda Costa",
    },
  });
  const ccP1 = await prisma.costCenter.create({ data: { codigo: `PRJ-${p1.codigo}`, nome: p1.nome, projectId: p1.id } });

  const p2 = await prisma.project.create({
    data: {
      codigo: "SOL-2026-002", nome: "Comercial Agro Vale — 50 kWp", clientId: clients[1].id,
      cidadeInstalacao: "Ribeirão Preto", estadoInstalacao: "SP", tipo: "COMERCIAL", potenciaKwp: 50,
      status: "EM_COMPRAS", valorContratado: 195000, responsavelComercial: "Ricardo Almeida",
    },
  });
  await prisma.costCenter.create({ data: { codigo: `PRJ-${p2.codigo}`, nome: p2.nome, projectId: p2.id } });

  const p3 = await prisma.project.create({
    data: {
      codigo: "SOL-2026-003", nome: "Residencial João Pedro — 5 kWp", clientId: clients[2].id,
      cidadeInstalacao: "Niterói", estadoInstalacao: "RJ", tipo: "RESIDENCIAL", potenciaKwp: 5,
      status: "CONCLUIDO", valorContratado: 28000, responsavelComercial: "Ricardo Almeida",
    },
  });
  await prisma.costCenter.create({ data: { codigo: `PRJ-${p3.codigo}`, nome: p3.nome, projectId: p3.id } });

  const p4 = await prisma.project.create({
    data: {
      codigo: "SOL-2026-004", nome: "Industrial Metalúrgica — 200 kWp", clientId: clients[3].id,
      cidadeInstalacao: "Joinville", estadoInstalacao: "SC", tipo: "INDUSTRIAL", potenciaKwp: 200,
      status: "EM_INSTALACAO", valorContratado: 680000, responsavelTecnico: "Fernanda Costa",
    },
  });
  await prisma.costCenter.create({ data: { codigo: `PRJ-${p4.codigo}`, nome: p4.nome, projectId: p4.id } });

  const p5 = await prisma.project.create({
    data: {
      codigo: "SOL-2026-005", nome: "Residencial Ana Mendes — 6 kWp", clientId: clients[4].id,
      cidadeInstalacao: "Belo Horizonte", estadoInstalacao: "MG", tipo: "RESIDENCIAL", potenciaKwp: 6,
      status: "APROVADO", valorContratado: 35000, responsavelComercial: "Ricardo Almeida",
    },
  });
  await prisma.costCenter.create({ data: { codigo: `PRJ-${p5.codigo}`, nome: p5.nome, projectId: p5.id } });

  await prisma.projectBudgetItem.createMany({
    data: [
      { projectId: p1.id, descricao: "12 módulos 710W", tipo: "EQUIPAMENTO", categoriaId: catModulo.id, valorPrevisto: 12000, valorReal: 11800 },
      { projectId: p1.id, descricao: "Inversor 8kW", tipo: "EQUIPAMENTO", categoriaId: catInversor.id, valorPrevisto: 5500, valorReal: 5400 },
      { projectId: p1.id, descricao: "Estrutura + cabos", tipo: "MATERIAL", categoriaId: catMatElet.id, valorPrevisto: 4500, valorReal: 4200 },
      { projectId: p1.id, descricao: "Instalação", tipo: "MAO_DE_OBRA", categoriaId: catMObra.id, valorPrevisto: 6000, valorReal: 5500 },
      { projectId: p2.id, descricao: "Módulos 50kWp", tipo: "EQUIPAMENTO", categoriaId: catModulo.id, valorPrevisto: 70000, valorReal: 0 },
      { projectId: p2.id, descricao: "Inversores", tipo: "EQUIPAMENTO", categoriaId: catInversor.id, valorPrevisto: 35000, valorReal: 0 },
      { projectId: p2.id, descricao: "Material elétrico", tipo: "MATERIAL", categoriaId: catMatElet.id, valorPrevisto: 25000, valorReal: 0 },
      { projectId: p2.id, descricao: "Instalação", tipo: "MAO_DE_OBRA", categoriaId: catMObra.id, valorPrevisto: 35000, valorReal: 0 },
      { projectId: p3.id, descricao: "Kit completo 5kWp", tipo: "EQUIPAMENTO", categoriaId: catModulo.id, valorPrevisto: 14000, valorReal: 15500 },
      { projectId: p3.id, descricao: "Instalação", tipo: "MAO_DE_OBRA", categoriaId: catMObra.id, valorPrevisto: 5000, valorReal: 6500 },
      { projectId: p3.id, descricao: "Comissão vendedor", tipo: "COMISSAO", categoriaId: catComissao.id, valorPrevisto: 2000, valorReal: 2800 },
      { projectId: p4.id, descricao: "Módulos 200kWp", tipo: "EQUIPAMENTO", categoriaId: catModulo.id, valorPrevisto: 240000, valorReal: 235000 },
      { projectId: p4.id, descricao: "Inversores industriais", tipo: "EQUIPAMENTO", categoriaId: catInversor.id, valorPrevisto: 120000, valorReal: 118000 },
      { projectId: p4.id, descricao: "Estrutura industrial", tipo: "MATERIAL", categoriaId: catMatElet.id, valorPrevisto: 80000, valorReal: 75000 },
      { projectId: p4.id, descricao: "Mão de obra instalação", tipo: "MAO_DE_OBRA", categoriaId: catMObra.id, valorPrevisto: 90000, valorReal: 85000 },
      { projectId: p5.id, descricao: "Kit 6kWp", tipo: "EQUIPAMENTO", categoriaId: catModulo.id, valorPrevisto: 11000, valorReal: 0 },
      { projectId: p5.id, descricao: "Instalação", tipo: "MAO_DE_OBRA", categoriaId: catMObra.id, valorPrevisto: 5500, valorReal: 0 },
    ],
  });

  const rec1 = await prisma.accountsReceivable.create({
    data: { projectId: p1.id, clientId: clients[0].id, categoriaId: catEntrada.id, costCenterId: ccP1.id, descricao: "Entrada contrato SOL-001", valorBruto: 12600, valorLiquido: 12600, valorRecebido: 12600, dataCompetencia: subDays(now, 25), dataVencimento: subDays(now, 25), dataRecebimento: subDays(now, 24), status: "RECEBIDA", metodoRecebimento: "PIX", contaBancariaId: bankMain.id },
  });
  await prisma.accountsReceivable.create({
    data: { projectId: p1.id, clientId: clients[0].id, categoriaId: catParcela.id, costCenterId: ccP1.id, descricao: "Parcela final SOL-001", valorBruto: 29400, valorLiquido: 29400, dataCompetencia: addDays(now, 10), dataVencimento: addDays(now, 10), status: "ABERTA", metodoRecebimento: "BOLETO" },
  });
  await prisma.accountsReceivable.create({
    data: { projectId: p3.id, clientId: clients[2].id, categoriaId: catVenda.id, descricao: "Recebimento total SOL-003", valorBruto: 28000, valorLiquido: 28000, valorRecebido: 28000, dataCompetencia: subDays(now, 60), dataVencimento: subDays(now, 60), dataRecebimento: subDays(now, 58), status: "RECEBIDA", metodoRecebimento: "TRANSFERENCIA", contaBancariaId: bankMain.id },
  });
  await prisma.accountsReceivable.create({
    data: { projectId: p5.id, clientId: clients[4].id, categoriaId: catEntrada.id, descricao: "Entrada contrato SOL-005 — ATRASADA", valorBruto: 10500, valorLiquido: 10500, dataCompetencia: subDays(now, 20), dataVencimento: subDays(now, 15), status: "ATRASADA", metodoRecebimento: "BOLETO" },
  });
  await prisma.accountsReceivable.create({
    data: { projectId: p4.id, clientId: clients[3].id, categoriaId: catEntrada.id, descricao: "Entrada industrial SOL-004", valorBruto: 204000, valorLiquido: 204000, valorRecebido: 102000, dataCompetencia: subDays(now, 45), dataVencimento: subDays(now, 45), dataRecebimento: subDays(now, 44), status: "PARCIALMENTE_RECEBIDA", metodoRecebimento: "TRANSFERENCIA", contaBancariaId: bankMain.id },
  });
  await prisma.accountsReceivable.create({
    data: { projectId: p4.id, clientId: clients[3].id, categoriaId: catParcela.id, descricao: "2ª parcela industrial SOL-004", valorBruto: 204000, valorLiquido: 204000, dataVencimento: addDays(now, 30), status: "ABERTA" },
  });

  const pay1 = await prisma.accountsPayable.create({
    data: { origem: "COMPRA", projectId: p1.id, costCenterId: ccCmp.id, categoriaId: catModulo.id, fornecedorId: supModulos.id, descricao: "Módulos Canadian Solar — SOL-001", valorBruto: 11800, valorLiquido: 11800, valorPago: 11800, dataVencimento: subDays(now, 20), dataPagamento: subDays(now, 18), status: "PAGA", metodoPagamento: "PIX", contaBancariaId: bankMain.id },
  });
  const pay2 = await prisma.accountsPayable.create({
    data: { origem: "COMPRA", projectId: p1.id, costCenterId: ccCmp.id, categoriaId: catInversor.id, fornecedorId: supInversor.id, descricao: "Inversor Fronius — SOL-001", valorBruto: 5400, valorLiquido: 5400, valorPago: 5400, dataVencimento: subDays(now, 18), dataPagamento: subDays(now, 17), status: "PAGA", metodoPagamento: "BOLETO", contaBancariaId: bankMain.id },
  });
  await prisma.accountsPayable.create({
    data: { origem: "PROJETO", projectId: p4.id, costCenterId: ccCmp.id, categoriaId: catModulo.id, fornecedorId: supModulos.id, descricao: "Módulos 200kWp — SOL-004", valorBruto: 235000, valorLiquido: 235000, valorPago: 235000, dataVencimento: subDays(now, 30), dataPagamento: subDays(now, 28), status: "PAGA", metodoPagamento: "TRANSFERENCIA", contaBancariaId: bankMain.id },
  });
  await prisma.accountsPayable.create({
    data: { origem: "PROJETO", projectId: p4.id, costCenterId: ccCmp.id, categoriaId: catInversor.id, fornecedorId: supInversor.id, descricao: "Inversores industriais — SOL-004", valorBruto: 118000, valorLiquido: 118000, valorPago: 118000, dataVencimento: subDays(now, 25), dataPagamento: subDays(now, 24), status: "PAGA", metodoPagamento: "TRANSFERENCIA", contaBancariaId: bankMain.id },
  });
  await prisma.accountsPayable.create({
    data: { origem: "PROJETO", projectId: p4.id, costCenterId: ccIns.id, categoriaId: catMObra.id, prestadorId: provExpress.id, descricao: "Empreitada instalação — SOL-004", valorBruto: 85000, valorLiquido: 85000, valorPago: 85000, dataVencimento: subDays(now, 10), dataPagamento: subDays(now, 8), status: "PAGA", metodoPagamento: "PIX", contaBancariaId: bankMain.id },
  });
  await prisma.accountsPayable.create({
    data: { origem: "COMPRA", projectId: p3.id, costCenterId: ccCmp.id, categoriaId: catModulo.id, fornecedorId: supModulos.id, descricao: "Kit 5kWp — SOL-003", valorBruto: 15500, valorLiquido: 15500, valorPago: 15500, dataVencimento: subDays(now, 55), dataPagamento: subDays(now, 54), status: "PAGA", metodoPagamento: "PIX", contaBancariaId: bankMain.id },
  });
  await prisma.accountsPayable.create({
    data: { origem: "DESPESA_RECORRENTE", costCenterId: ccAdm.id, categoriaId: catAluguel.id, fornecedorId: supAluguel.id, descricao: "Aluguel escritório — Jun/2026", valorBruto: 4500, valorLiquido: 4500, dataVencimento: addDays(startOfMonth(now), 4), status: "ABERTA", metodoPagamento: "BOLETO" },
  });

  for (const emp of [empCarlos, empFernanda, empRicardo, empPatricia]) {
    const bruto = emp.salarioBase;
    const inss = bruto * 0.11;
    const liquido = bruto - inss;
    await prisma.payrollEntry.create({
      data: {
        funcionarioId: emp.id, competencia, salarioBruto: bruto, inssPrevisto: inss, fgtsPrevisto: bruto * 0.08,
        valorLiquido: liquido, dataVencimento: addDays(startOfMonth(now), 4),
        status: emp.id === empCarlos.id ? "PAGA" : "ABERTA",
        dataPagamento: emp.id === empCarlos.id ? subDays(now, 2) : undefined,
        contaBancariaId: emp.id === empCarlos.id ? bankMain.id : undefined,
      },
    });
  }

  await prisma.proLabore.create({
    data: { socioId: socioMarcos.id, competencia, valorBruto: 8000, encargosPrevistos: 1200, valorLiquido: 6800, dataVencimento: addDays(startOfMonth(now), 5), status: "ABERTA" },
  });
  await prisma.proLabore.create({
    data: { socioId: socioJuliana.id, competencia, valorBruto: 8000, encargosPrevistos: 1200, valorLiquido: 6800, dataVencimento: addDays(startOfMonth(now), 5), status: "ABERTA" },
  });

  await prisma.commission.create({
    data: { projectId: p1.id, funcionarioId: empRicardo.id, tipoPessoa: "FUNCIONARIO", tipoComissao: "PERCENTUAL", percentual: 3, valor: 1260, gatilhoPagamento: "RECEBIMENTO_ENTRADA", dataPrevistaPagamento: addDays(now, 5), status: "LIBERADA" },
  });
  await prisma.commission.create({
    data: { projectId: p3.id, funcionarioId: empRicardo.id, tipoPessoa: "FUNCIONARIO", tipoComissao: "PERCENTUAL", percentual: 5, valor: 1400, gatilhoPagamento: "RECEBIMENTO_TOTAL", dataRealPagamento: subDays(now, 55), status: "PAGA" },
  });

  await prisma.adminExpense.createMany({
    data: [
      { descricao: "Aluguel escritório", categoria: "ALUGUEL", fornecedorId: supAluguel.id, costCenterId: ccAdm.id, valor: 4500, recorrente: true, periodicidade: "MENSAL", dataVencimento: addDays(startOfMonth(now), 4), status: "ABERTA" },
      { descricao: "Internet fibra 500Mb", categoria: "INTERNET", costCenterId: ccAdm.id, valor: 199.9, recorrente: true, periodicidade: "MENSAL", dataVencimento: addDays(startOfMonth(now), 9), status: "ABERTA" },
      { descricao: "Contabilidade mensal", categoria: "CONTABILIDADE", fornecedorId: supContab.id, costCenterId: ccAdm.id, valor: 1200, recorrente: true, periodicidade: "MENSAL", dataVencimento: addDays(startOfMonth(now), 14), status: "ABERTA" },
      { descricao: "Combustível veículo instalação", categoria: "COMBUSTIVEL", costCenterId: ccIns.id, valor: 850, recorrente: false, periodicidade: "UNICA", dataVencimento: subDays(now, 3), dataPagamento: subDays(now, 3), status: "PAGA" },
      { descricao: "Seguro veículos frota", categoria: "SEGUROS", costCenterId: ccAdm.id, valor: 2800, recorrente: true, periodicidade: "MENSAL", dataVencimento: addDays(startOfMonth(now), 19), status: "ABERTA" },
    ],
  });

  await prisma.taxObligation.createMany({
    data: [
      { tipo: "DAS", competencia, descricao: "DAS Simples Nacional — Jun/2026", valor: 4850, dataVencimento: addDays(startOfMonth(now), 19), status: "ABERTO", costCenterId: ccImp.id },
      { tipo: "FGTS", competencia, descricao: "FGTS folha — Mai/2026", valor: 1440, dataVencimento: subDays(now, 5), dataPagamento: subDays(now, 4), status: "PAGO", costCenterId: ccImp.id },
      { tipo: "ISS", competencia, descricao: "ISS serviços — Campinas", baseCalculo: 42000, aliquota: 3, valor: 1260, dataVencimento: addDays(endOfMonth(now), -5), status: "ABERTO", projectId: p1.id, costCenterId: ccImp.id },
    ],
  });

  await prisma.financialMovement.createMany({
    data: [
      { tipo: "ENTRADA", origem: "CONTA_RECEBER", projectId: p1.id, costCenterId: ccP1.id, contaBancariaId: bankMain.id, categoriaId: catEntrada.id, receivableId: rec1.id, descricao: "Entrada contrato SOL-001", valor: 12600, data: subDays(now, 24), metodo: "PIX" },
      { tipo: "SAIDA", origem: "CONTA_PAGAR", projectId: p1.id, costCenterId: ccCmp.id, contaBancariaId: bankMain.id, categoriaId: catModulo.id, payableId: pay1.id, descricao: "Módulos SOL-001", valor: 11800, data: subDays(now, 18), metodo: "PIX" },
      { tipo: "SAIDA", origem: "CONTA_PAGAR", projectId: p1.id, costCenterId: ccCmp.id, contaBancariaId: bankMain.id, categoriaId: catInversor.id, payableId: pay2.id, descricao: "Inversor SOL-001", valor: 5400, data: subDays(now, 17), metodo: "BOLETO" },
      { tipo: "ENTRADA", origem: "CONTA_RECEBER", projectId: p4.id, contaBancariaId: bankMain.id, categoriaId: catEntrada.id, descricao: "Entrada parcial SOL-004", valor: 102000, data: subDays(now, 44), metodo: "TRANSFERENCIA" },
      { tipo: "SAIDA", origem: "CONTA_PAGAR", projectId: p4.id, costCenterId: ccCmp.id, contaBancariaId: bankMain.id, categoriaId: catModulo.id, descricao: "Módulos 200kWp SOL-004", valor: 235000, data: subDays(now, 28), metodo: "TRANSFERENCIA" },
      { tipo: "SAIDA", origem: "CONTA_PAGAR", projectId: p4.id, costCenterId: ccCmp.id, contaBancariaId: bankMain.id, categoriaId: catInversor.id, descricao: "Inversores SOL-004", valor: 118000, data: subDays(now, 24), metodo: "TRANSFERENCIA" },
      { tipo: "SAIDA", origem: "CONTA_PAGAR", projectId: p4.id, costCenterId: ccIns.id, contaBancariaId: bankMain.id, categoriaId: catMObra.id, descricao: "Empreitada SOL-004", valor: 85000, data: subDays(now, 8), metodo: "PIX" },
      { tipo: "SAIDA", origem: "FOLHA", costCenterId: ccIns.id, contaBancariaId: bankMain.id, categoriaId: catFolha.id, descricao: "Folha Carlos Eduardo", valor: 4005, data: subDays(now, 2), metodo: "PIX" },
      { tipo: "SAIDA", origem: "DESPESA", costCenterId: ccIns.id, contaBancariaId: bankCash.id, descricao: "Combustível veículo", valor: 850, data: subDays(now, 3), metodo: "DINHEIRO" },
    ],
  });

  await prisma.projectLaborAllocation.createMany({
    data: [
      { projectId: p1.id, employeeId: empCarlos.id, descricao: "Instalação residencial", dias: 4, valorPrevisto: 1800, valorReal: 1600 },
      { projectId: p1.id, providerId: provPaulo.id, descricao: "Diárias eletricista", dias: 2, valorPrevisto: 700, valorReal: 700 },
      { projectId: p4.id, providerId: provExpress.id, descricao: "Empreitada instalação industrial", valorPrevisto: 90000, valorReal: 85000 },
    ],
  });

  const validadePadrao = addDays(now, 30);

  const orc1 = await prisma.budget.create({
    data: {
      codigo: "ORC-2026-001",
      titulo: "Residencial Maria Silva — 8,5 kWp",
      clientId: clients[0].id,
      projectId: p1.id,
      tipoInstalacao: "RESIDENCIAL",
      potenciaKwp: 8.52,
      enderecoInstalacao: "Rua das Flores, 123",
      cidadeInstalacao: "Campinas",
      estadoInstalacao: "SP",
      status: "APROVADO",
      validade: validadePadrao,
      responsavelComercial: "Ricardo Almeida",
      bdiPercentual: 28,
      subtotalMateriais: 22000,
      subtotalServicos: 10781.25,
      valorTotal: 42000,
      dataAprovacao: subDays(now, 35),
      observacoesTecnicas: "12 módulos 710W bifacial, inversor string 8kW, estrutura telhado cerâmico.",
      observacoesComerciais: "Garantia de geração estimada em 25 anos. Prazo de instalação: 15 dias úteis.",
    },
  });

  await prisma.budgetLineItem.createMany({
    data: [
      { budgetId: orc1.id, categoria: "MODULO", descricao: "Módulo 710W bifacial", quantidade: 12, unidade: "un", valorUnitario: 680, valorTotal: 8160, potenciaUnitaria: 710, marca: "Canadian Solar", fornecedorId: supModulos.id, ordem: 0 },
      { budgetId: orc1.id, categoria: "INVERSOR", descricao: "Inversor string 8kW", quantidade: 1, valorUnitario: 5500, valorTotal: 5500, marca: "Fronius", fornecedorId: supInversor.id, ordem: 1 },
      { budgetId: orc1.id, categoria: "ESTRUTURA", descricao: "Estrutura telhado cerâmico", quantidade: 1, valorUnitario: 3200, valorTotal: 3200, fornecedorId: supEstrutura.id, ordem: 2 },
      { budgetId: orc1.id, categoria: "MATERIAL_ELETRICO", descricao: "Cabos, string box e proteções", quantidade: 1, valorUnitario: 5140, valorTotal: 5140, fornecedorId: supWeg.id, ordem: 3 },
      { budgetId: orc1.id, categoria: "INSTALACAO", descricao: "Instalação completa", quantidade: 1, valorUnitario: 6000, valorTotal: 6000, ordem: 4 },
      { budgetId: orc1.id, categoria: "ENGENHARIA", descricao: "Projeto elétrico e homologação", quantidade: 1, valorUnitario: 2500, valorTotal: 2500, ordem: 5 },
      { budgetId: orc1.id, categoria: "FRETE", descricao: "Frete equipamentos", quantidade: 1, valorUnitario: 800, valorTotal: 800, fornecedorId: supFrete.id, ordem: 6 },
      { budgetId: orc1.id, categoria: "COMISSAO", descricao: "Comissão comercial 3%", quantidade: 1, valorUnitario: 1260, valorTotal: 1260, ordem: 7 },
      { budgetId: orc1.id, categoria: "IMPOSTO", descricao: "Provisão impostos 6%", quantidade: 1, valorUnitario: 1961.25, valorTotal: 1961.25, ordem: 8 },
    ],
  });

  await prisma.budgetPaymentSchedule.createMany({
    data: [
      { budgetId: orc1.id, tipo: "ENTRADA", descricao: "Entrada na assinatura", percentual: 30, valor: 0, parcelas: 1, diasAposAprovacao: 0, metodoPagamento: "PIX", ordem: 0 },
      { budgetId: orc1.id, tipo: "PARCELA", descricao: "Saldo na conclusão", percentual: 70, valor: 0, parcelas: 1, diasAposAprovacao: 45, metodoPagamento: "BOLETO", ordem: 1 },
    ],
  });

  const orc2 = await prisma.budget.create({
    data: {
      codigo: "ORC-2026-002",
      titulo: "Residencial Ana Mendes — 6 kWp",
      clientId: clients[4].id,
      projectId: p5.id,
      tipoInstalacao: "RESIDENCIAL",
      potenciaKwp: 6,
      cidadeInstalacao: "Belo Horizonte",
      estadoInstalacao: "MG",
      status: "ENVIADO",
      validade: addDays(now, 15),
      responsavelComercial: "Ricardo Almeida",
      bdiPercentual: 25,
      subtotalMateriais: 18500,
      subtotalServicos: 9500,
      valorTotal: 35000,
      observacoesComerciais: "Aguardando retorno do cliente sobre forma de pagamento.",
    },
  });

  await prisma.budgetLineItem.createMany({
    data: [
      { budgetId: orc2.id, categoria: "MODULO", descricao: "Módulo 550W", quantidade: 11, valorUnitario: 620, valorTotal: 6820, potenciaUnitaria: 550, marca: "Jinko", ordem: 0 },
      { budgetId: orc2.id, categoria: "INVERSOR", descricao: "Inversor 6kW", quantidade: 1, valorUnitario: 4800, valorTotal: 4800, ordem: 1 },
      { budgetId: orc2.id, categoria: "INSTALACAO", descricao: "Mão de obra instalação", quantidade: 1, valorUnitario: 5500, valorTotal: 5500, ordem: 2 },
      { budgetId: orc2.id, categoria: "MATERIAL_ELETRICO", descricao: "Kit elétrico completo", quantidade: 1, valorUnitario: 6880, valorTotal: 6880, ordem: 3 },
    ],
  });

  await prisma.budgetPaymentSchedule.createMany({
    data: [
      { budgetId: orc2.id, tipo: "ENTRADA", descricao: "Entrada", percentual: 30, valor: 0, parcelas: 1, diasAposAprovacao: 0, metodoPagamento: "PIX", ordem: 0 },
      { budgetId: orc2.id, tipo: "FINANCIAMENTO", descricao: "Financiamento bancário", percentual: 70, valor: 0, parcelas: 48, diasAposAprovacao: 30, metodoPagamento: "FINANCIAMENTO", ordem: 1 },
    ],
  });

  const orc3 = await prisma.budget.create({
    data: {
      codigo: "ORC-2026-003",
      titulo: "Lead — Comercial pequeno porte 15 kWp",
      clientId: clients[1].id,
      tipoInstalacao: "COMERCIAL",
      potenciaKwp: 15,
      cidadeInstalacao: "Ribeirão Preto",
      estadoInstalacao: "SP",
      status: "RASCUNHO",
      validade: addDays(now, 45),
      responsavelComercial: "Ricardo Almeida",
      bdiPercentual: 22,
      subtotalMateriais: 42000,
      subtotalServicos: 18000,
      valorTotal: 73200,
      observacoesTecnicas: "Proposta preliminar — aguardando visita técnica.",
    },
  });

  await prisma.budgetLineItem.createMany({
    data: [
      { budgetId: orc3.id, categoria: "MODULO", descricao: "Módulo 580W", quantidade: 26, valorUnitario: 650, valorTotal: 16900, potenciaUnitaria: 580, ordem: 0 },
      { budgetId: orc3.id, categoria: "INVERSOR", descricao: "Inversor 15kW", quantidade: 1, valorUnitario: 12000, valorTotal: 12000, ordem: 1 },
      { budgetId: orc3.id, categoria: "INSTALACAO", descricao: "Instalação comercial", quantidade: 1, valorUnitario: 12000, valorTotal: 12000, ordem: 2 },
    ],
  });

  console.log("Seed concluído com sucesso!");

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const adminEmail = process.env.INITIAL_ADMIN_EMAIL ?? "admin@solartech.com.br";
  const adminPassword = process.env.INITIAL_ADMIN_PASSWORD ?? "Solaris@2026";
  const adminName = process.env.INITIAL_ADMIN_NAME ?? "Administrador";

  if (supabaseUrl && serviceKey) {
    const supabase = createClient(supabaseUrl, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    const { data: existing } = await supabase.auth.admin.listUsers({ perPage: 200 });
    const hasAdmin = existing.users?.some((u) => u.email === adminEmail);
    if (!hasAdmin) {
      const { error } = await supabase.auth.admin.createUser({
        email: adminEmail,
        password: adminPassword,
        email_confirm: true,
        user_metadata: { name: adminName },
        app_metadata: { role: "admin" },
      });
      if (error) {
        console.warn("Não foi possível criar admin:", error.message);
      } else {
        console.log(`Admin criado: ${adminEmail}`);
      }
    } else {
      console.log(`Admin já existe: ${adminEmail}`);
    }
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
