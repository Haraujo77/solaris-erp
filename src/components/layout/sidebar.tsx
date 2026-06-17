"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ArrowLeftRight,
  Sun,
  Users,
  Truck,
  UserCircle,
  Wrench,
  Wallet,
  HandCoins,
  Percent,
  Receipt,
  CreditCard,
  Landmark,
  Building2,
  FileBarChart,
  Settings,
  ClipboardList,
  PiggyBank,
  FileText,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/fluxo-caixa", label: "Fluxo de Caixa", icon: ArrowLeftRight },
  { href: "/projetos", label: "Projetos", icon: Sun },
  { href: "/orcamentos", label: "Orçamentos", icon: FileText },
  { href: "/clientes", label: "Clientes", icon: Users },
  { href: "/fornecedores", label: "Fornecedores", icon: Truck },
  { href: "/funcionarios", label: "Funcionários", icon: UserCircle },
  { href: "/prestadores", label: "Prestadores", icon: Wrench },
  { href: "/folha", label: "Folha de Pagamento", icon: Wallet },
  { href: "/pro-labore", label: "Pró-labore", icon: PiggyBank },
  { href: "/comissoes", label: "Comissões", icon: Percent },
  { href: "/contas-receber", label: "Contas a Receber", icon: HandCoins },
  { href: "/contas-pagar", label: "Contas a Pagar", icon: CreditCard },
  { href: "/impostos", label: "Impostos", icon: Landmark },
  { href: "/despesas", label: "Despesas Administrativas", icon: Receipt },
  { href: "/centros-custo", label: "Centros de Custo", icon: Building2 },
  { href: "/dre", label: "DRE Gerencial", icon: FileBarChart },
  { href: "/relatorios", label: "Relatórios", icon: ClipboardList },
  { href: "/configuracoes", label: "Configurações", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-slate-800 bg-slate-950">
      <div className="border-b border-slate-800 p-5">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500 text-slate-900">
            <Sun className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-100">Solaris ERP</p>
            <p className="text-xs text-slate-500">Gestão Financeira</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto p-3">
        <ul className="space-y-0.5">
          {navItems.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors",
                    active
                      ? "bg-amber-500/15 font-medium text-amber-400"
                      : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
