"use client";

import { updateUserRole } from "@/lib/auth-actions";
import type { AppRole } from "@/lib/auth-types";
import { ROLE_LABELS } from "@/lib/auth-types";

export function UserRoleForm({
  userId,
  currentRole,
}: {
  userId: string;
  currentRole: AppRole;
}) {
  return (
    <form action={updateUserRole} className="inline-flex items-center gap-2">
      <input type="hidden" name="userId" value={userId} />
      <select
        name="role"
        defaultValue={currentRole}
        onChange={(e) => e.currentTarget.form?.requestSubmit()}
        className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-slate-200"
      >
        {(Object.keys(ROLE_LABELS) as AppRole[]).map((role) => (
          <option key={role} value={role}>
            {ROLE_LABELS[role]}
          </option>
        ))}
      </select>
    </form>
  );
}
