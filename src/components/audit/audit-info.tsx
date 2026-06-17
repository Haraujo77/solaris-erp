import { formatDateTime } from "@/lib/format";
import { getEntityAudit, getLastAudit } from "@/lib/audit";

const actionLabels: Record<string, string> = {
  CREATE: "Criação",
  UPDATE: "Alteração",
  DELETE: "Exclusão",
};

export async function AuditInfo({
  entityType,
  entityId,
}: {
  entityType: string;
  entityId: string;
}) {
  const [last, history] = await Promise.all([
    getLastAudit(entityType, entityId),
    getEntityAudit(entityType, entityId),
  ]);

  if (!last) return null;

  return (
    <div className="mb-6 rounded-lg border border-slate-800 bg-slate-900/50 p-4 text-sm">
      <p className="font-medium text-slate-300">Histórico de alterações</p>
      <p className="mt-1 text-slate-400">
        Última ação: {actionLabels[last.action] ?? last.action} por{" "}
        <span className="text-slate-200">{last.userName ?? last.userEmail}</span> em{" "}
        {formatDateTime(last.createdAt)}
      </p>
      {history.length > 1 && (
        <ul className="mt-3 space-y-1 border-t border-slate-800 pt-3 text-xs text-slate-500">
          {history.slice(1, 6).map((entry) => (
            <li key={entry.id}>
              {actionLabels[entry.action] ?? entry.action} — {entry.userName ?? entry.userEmail} —{" "}
              {formatDateTime(entry.createdAt)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
