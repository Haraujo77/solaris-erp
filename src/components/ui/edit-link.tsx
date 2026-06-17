import Link from "next/link";
import { Pencil } from "lucide-react";

export function EditLink({ href, label = "Editar" }: { href: string; label?: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1 text-xs font-medium text-amber-400 hover:text-amber-300 hover:underline"
    >
      <Pencil className="h-3.5 w-3.5" />
      {label}
    </Link>
  );
}
