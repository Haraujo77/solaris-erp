"use client";

import { deactivateUser, reactivateUser } from "@/lib/auth-actions";
import { Button } from "@/components/ui/button";

export function UserStatusActions({
  userId,
  banned,
}: {
  userId: string;
  banned: boolean;
}) {
  if (banned) {
    return (
      <form action={reactivateUser}>
        <input type="hidden" name="userId" value={userId} />
        <Button type="submit" size="sm" variant="outline" className="border-slate-700 text-xs">
          Reativar
        </Button>
      </form>
    );
  }

  return (
    <form action={deactivateUser}>
      <input type="hidden" name="userId" value={userId} />
      <Button
        type="submit"
        size="sm"
        variant="outline"
        className="border-red-900 text-xs text-red-400 hover:bg-red-950"
      >
        Desativar
      </Button>
    </form>
  );
}
