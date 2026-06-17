export function str(fd: FormData, key: string): string | null {
  const v = String(fd.get(key) ?? "").trim();
  return v || null;
}

export function strRequired(fd: FormData, key: string): string {
  return String(fd.get(key) ?? "").trim();
}

export function num(fd: FormData, key: string, fallback = 0): number {
  const n = parseFloat(String(fd.get(key) ?? ""));
  return Number.isFinite(n) ? n : fallback;
}

export function intOrNull(fd: FormData, key: string): number | null {
  const v = str(fd, key);
  if (!v) return null;
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? n : null;
}

export function dateOrNull(fd: FormData, key: string): Date | null {
  const v = str(fd, key);
  return v ? new Date(v) : null;
}

export function dateRequired(fd: FormData, key: string): Date {
  return new Date(strRequired(fd, key));
}

export function bool(fd: FormData, key: string): boolean {
  return fd.get(key) === "on" || fd.get(key) === "true" || fd.get(key) === "1";
}
