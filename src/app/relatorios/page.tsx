import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Download } from "lucide-react";


const exports = [
  {
    title: "Contas a Pagar",
    description: "Exporta todas as contas a pagar com projeto, fornecedor e status.",
    href: "/api/export?type=payables",
    filename: "contas-a-pagar.csv",
  },
  {
    title: "Contas a Receber",
    description: "Exporta todas as contas a receber com projeto, cliente e status.",
    href: "/api/export?type=receivables",
    filename: "contas-a-receber.csv",
  },
  {
    title: "Projetos",
    description: "Exporta projetos com métricas financeiras calculadas.",
    href: "/api/export?type=projects",
    filename: "projetos.csv",
  },
  {
    title: "Movimentos Financeiros",
    description: "Exporta entradas e saídas bancárias com origem e projeto.",
    href: "/api/export?type=movements",
    filename: "movimentos-financeiros.csv",
  },
  {
    title: "DRE Gerencial",
    description: "Exporta a DRE do mês corrente em formato CSV.",
    href: "/api/export?type=dre",
    filename: "dre.csv",
  },
];

export default function RelatoriosPage() {
  return (
    <div>
      <PageHeader
        title="Relatórios"
        description="Exportação de dados financeiros em CSV para análise externa"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        {exports.map((item) => (
          <Card key={item.href}>
            <CardHeader>
              <CardTitle>{item.title}</CardTitle>
              <CardDescription>{item.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild>
                <a href={item.href} download={item.filename}>
                  <Download className="h-4 w-4" />
                  Baixar CSV
                </a>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
