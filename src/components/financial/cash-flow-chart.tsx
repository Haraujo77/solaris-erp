"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import type { CashFlowPoint } from "@/lib/calculations";

export function CashFlowChart({ data }: { data: CashFlowPoint[] }) {
  const sampled = data.filter((_, i) => i % 3 === 0);

  return (
    <div className="h-80 rounded-xl border border-slate-800 bg-slate-900/40 p-4">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={sampled}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
          <XAxis dataKey="date" tick={{ fill: "#94a3b8", fontSize: 11 }} />
          <YAxis
            tick={{ fill: "#94a3b8", fontSize: 11 }}
            tickFormatter={(v) =>
              new Intl.NumberFormat("pt-BR", {
                notation: "compact",
                compactDisplay: "short",
              }).format(v)
            }
          />
          <Tooltip
            contentStyle={{
              background: "#0f172a",
              border: "1px solid #334155",
              borderRadius: "8px",
            }}
            formatter={(value) =>
              new Intl.NumberFormat("pt-BR", {
                style: "currency",
                currency: "BRL",
              }).format(Number(value ?? 0))
            }
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="saldoProjetado"
            name="Saldo projetado"
            stroke="#f59e0b"
            dot={false}
            strokeWidth={2}
          />
          <Line
            type="monotone"
            dataKey="saldoReal"
            name="Saldo real"
            stroke="#34d399"
            dot={false}
            strokeWidth={2}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
