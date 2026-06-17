import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { toCsv } from "@/lib/format";
import { formatDate } from "@/lib/format";
import { calcProjectMetrics } from "@/lib/calculations";

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type") ?? "payables";

  let csv = "";
  let filename = "export.csv";

  if (type === "payables") {
    const items = await prisma.accountsPayable.findMany({
      include: { project: true, fornecedor: true },
      orderBy: { dataVencimento: "asc" },
    });
    csv = toCsv(
      items.map((p) => ({
        descricao: p.descricao,
        projeto: p.project?.codigo ?? "",
        fornecedor: p.fornecedor?.nome ?? "",
        valor_liquido: p.valorLiquido,
        vencimento: formatDate(p.dataVencimento),
        pagamento: formatDate(p.dataPagamento),
        status: p.status,
      }))
    );
    filename = "contas-a-pagar.csv";
  } else if (type === "receivables") {
    const items = await prisma.accountsReceivable.findMany({
      include: { project: true, client: true },
      orderBy: { dataVencimento: "asc" },
    });
    csv = toCsv(
      items.map((r) => ({
        descricao: r.descricao,
        projeto: r.project?.codigo ?? "",
        cliente: r.client?.nome ?? "",
        valor_liquido: r.valorLiquido,
        vencimento: formatDate(r.dataVencimento),
        recebimento: formatDate(r.dataRecebimento),
        status: r.status,
      }))
    );
    filename = "contas-a-receber.csv";
  } else if (type === "projects") {
    const projects = await prisma.project.findMany({
      include: { client: true, budgetItems: true, receivables: true, payables: true },
    });
    csv = toCsv(
      projects.map((p) => {
        const m = calcProjectMetrics({
          valorContratado: p.valorContratado,
          receivables: p.receivables,
          payables: p.payables,
          budgetItems: p.budgetItems,
        });
        return {
          codigo: p.codigo,
          nome: p.nome,
          cliente: p.client.nome,
          status: p.status,
          valor_contratado: p.valorContratado,
          receita_recebida: m.receitaRecebida,
          custo_real: m.custoReal,
          margem_real_pct: m.margemRealPct.toFixed(2),
          caixa_liquido: m.caixaLiquido,
        };
      })
    );
    filename = "projetos.csv";
  } else if (type === "movements") {
    const items = await prisma.financialMovement.findMany({
      include: { project: true, contaBancaria: true },
      orderBy: { data: "asc" },
    });
    csv = toCsv(
      items.map((m) => ({
        data: formatDate(m.data),
        tipo: m.tipo,
        descricao: m.descricao,
        valor: m.valor,
        projeto: m.project?.codigo ?? "",
        conta: m.contaBancaria.nome,
        origem: m.origem,
      }))
    );
    filename = "movimentos-financeiros.csv";
  } else if (type === "dre") {
    const { getDREData } = await import("@/lib/queries");
    const { competencia, lines } = await getDREData();
    csv = toCsv(lines.map((l) => ({ competencia, linha: l.label, valor: l.value })));
    filename = `dre-${competencia.replace("/", "-")}.csv`;
  }

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
