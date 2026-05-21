// Helpers de data — sempre em fuso de São Paulo (frota é nacional, opera em BRT)

export type Weekday = "sun" | "mon" | "tue" | "wed" | "thu" | "fri" | "sat";

const WEEKDAY_MAP: Weekday[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

export function todayISO(): string {
  // YYYY-MM-DD no fuso local
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function currentWeekday(): Weekday {
  return WEEKDAY_MAP[new Date().getDay()];
}

export function isCheckbitsDay(date: Date = new Date()): boolean {
  const wd = WEEKDAY_MAP[date.getDay()];
  return wd === "tue" || wd === "thu";
}

export function formatDateBR(iso: string | null | undefined): string {
  if (!iso) return "—";
  const [y, m, d] = iso.split("T")[0].split("-");
  return `${d}/${m}/${y}`;
}

export function formatDateTimeBR(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
