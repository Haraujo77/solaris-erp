export function SavedBanner({ show }: { show?: boolean }) {
  if (!show) return null;
  return (
    <div className="mb-4 rounded-lg border border-emerald-800 bg-emerald-950/40 px-4 py-3 text-sm text-emerald-300">
      Alterações salvas com sucesso.
    </div>
  );
}
