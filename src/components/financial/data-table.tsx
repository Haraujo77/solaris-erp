import Link from "next/link";
import { cn } from "@/lib/utils";
import { EditLink } from "@/components/ui/edit-link";

export function DataTable({
  headers,
  rows,
  rowLinks,
  emptyMessage = "Nenhum registro encontrado.",
}: {
  headers: string[];
  rows: (string | React.ReactNode)[][];
  rowLinks?: string[];
  emptyMessage?: string;
}) {
  const showActions = rowLinks && rowLinks.length === rows.length;
  const tableHeaders = showActions ? [...headers, "Ações"] : headers;

  if (rows.length === 0) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-8 text-center text-sm text-slate-400">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-800">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-800 bg-slate-900/80">
            {tableHeaders.map((h) => (
              <th
                key={h}
                className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-400"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => {
            const cells = showActions
              ? [...row, <EditLink key={`edit-${i}`} href={rowLinks![i]} />]
              : row;
            return (
            <tr
              key={i}
              className={cn(
                "border-b border-slate-800/60 transition-colors hover:bg-slate-800/30",
                i % 2 === 0 ? "bg-transparent" : "bg-slate-900/20"
              )}
            >
              {cells.map((cell, j) => (
                <td key={j} className="px-4 py-3 text-slate-200">
                  {cell}
                </td>
              ))}
            </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
