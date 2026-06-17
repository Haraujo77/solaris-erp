import { PageHeader } from "@/components/layout/page-header";
import { MetricCard } from "@/components/financial/metric-card";
import { getDREData } from "@/lib/queries";
import { formatBRL } from "@/lib/format";
import { cn } from "@/lib/utils";


export default async function DREPage() {
  const { competencia, lines } = await getDREData();
  const resultadoFinal = lines.find((l) => l.label === "Resultado final")?.value ?? 0;

  return (
    <div>
      <PageHeader
        title="DRE Gerencial"
        description={`Demonstração do resultado do exercício — competência ${competencia}`}
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        <MetricCard title="Competência" value={competencia} />
        <MetricCard
          title="Resultado final"
          value={formatBRL(resultadoFinal)}
          variant={resultadoFinal >= 0 ? "positive" : "negative"}
        />
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-800">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-900/80">
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">
                Linha
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-400">
                Valor
              </th>
            </tr>
          </thead>
          <tbody>
            {lines.map((line, i) => (
              <tr
                key={line.label}
                className={cn(
                  "border-b border-slate-800/60",
                  i % 2 === 0 ? "bg-transparent" : "bg-slate-900/20",
                  line.level === 0 && "font-semibold"
                )}
              >
                <td
                  className="px-4 py-3 text-slate-200"
                  style={{ paddingLeft: `${16 + line.level * 24}px` }}
                >
                  {line.label}
                </td>
                <td
                  className={cn(
                    "px-4 py-3 text-right tabular-nums",
                    line.value >= 0 ? "text-emerald-400" : "text-red-400",
                    line.level === 0 && "text-slate-100"
                  )}
                >
                  {formatBRL(line.value)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
