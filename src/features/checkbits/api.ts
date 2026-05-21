import { supabase } from "@/lib/supabase";
import { todayISO, currentWeekday } from "@/lib/date";
import type { CatalogItem, CheckbitsRun, CheckbitsRunItem, RunWithVehicle, ItemStatus } from "./types";

export async function listCatalog(): Promise<CatalogItem[]> {
  const { data, error } = await supabase
    .from("checkbits_items_catalog")
    .select("*")
    .eq("active", true)
    .order("sort_order");
  if (error) throw error;
  return (data ?? []) as CatalogItem[];
}

// Garante uma run pendente para cada veículo ativo no dia (ter/qui)
export async function ensureTodayRuns(): Promise<RunWithVehicle[]> {
  const today = todayISO();
  const wd = currentWeekday();
  if (wd !== "tue" && wd !== "thu") return listTodayRuns();

  // Vehicles ativos sem run hoje
  const { data: vehicles, error: vErr } = await supabase
    .from("vehicles")
    .select("id, placa")
    .eq("status", "em atividade");
  if (vErr) throw vErr;

  const { data: existingRuns, error: rErr } = await supabase
    .from("checkbits_runs")
    .select("vehicle_id")
    .eq("run_date", today);
  if (rErr) throw rErr;

  const existing = new Set((existingRuns ?? []).map((r) => r.vehicle_id));
  const toCreate = (vehicles ?? [])
    .filter((v) => !existing.has(v.id))
    .map((v) => ({ vehicle_id: v.id, run_date: today, weekday: wd, status: "pending" as const }));

  if (toCreate.length > 0) {
    const { error: iErr } = await supabase.from("checkbits_runs").insert(toCreate);
    if (iErr) throw iErr;
  }

  return listTodayRuns();
}

export async function listTodayRuns(): Promise<RunWithVehicle[]> {
  const today = todayISO();
  const { data, error } = await supabase
    .from("checkbits_runs")
    .select("*, vehicle:vehicles(placa, modelo, versao)")
    .eq("run_date", today)
    .order("status")
    .order("vehicle_id");
  if (error) throw error;
  return (data ?? []) as RunWithVehicle[];
}

export async function listAllRuns(filters: {
  vehicleId?: string;
  from?: string;
  to?: string;
  status?: "pending" | "ok" | "issue";
  limit?: number;
}): Promise<RunWithVehicle[]> {
  let q = supabase
    .from("checkbits_runs")
    .select("*, vehicle:vehicles(placa, modelo, versao)")
    .order("run_date", { ascending: false })
    .order("vehicle_id");
  if (filters.vehicleId) q = q.eq("vehicle_id", filters.vehicleId);
  if (filters.from) q = q.gte("run_date", filters.from);
  if (filters.to) q = q.lte("run_date", filters.to);
  if (filters.status) q = q.eq("status", filters.status);
  q = q.limit(filters.limit ?? 200);
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as RunWithVehicle[];
}

export async function listRunsByVehicle(vehicleId: string, limit = 20): Promise<CheckbitsRun[]> {
  const { data, error } = await supabase
    .from("checkbits_runs")
    .select("*")
    .eq("vehicle_id", vehicleId)
    .order("run_date", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as CheckbitsRun[];
}

export async function getRunWithItems(runId: string): Promise<{
  run: CheckbitsRun;
  items: CheckbitsRunItem[];
}> {
  const { data: run, error: rErr } = await supabase
    .from("checkbits_runs")
    .select("*")
    .eq("id", runId)
    .single();
  if (rErr) throw rErr;

  const { data: items, error: iErr } = await supabase
    .from("checkbits_run_items")
    .select("*")
    .eq("run_id", runId);
  if (iErr) throw iErr;

  return { run: run as CheckbitsRun, items: (items ?? []) as CheckbitsRunItem[] };
}

export async function submitRun(
  runId: string,
  items: { item_id: string; status: ItemStatus; notes?: string }[],
  userId: string,
): Promise<void> {
  // Apaga itens anteriores (caso de re-submit) e regrava
  await supabase.from("checkbits_run_items").delete().eq("run_id", runId);
  const { error: insErr } = await supabase
    .from("checkbits_run_items")
    .insert(items.map((i) => ({ run_id: runId, ...i, notes: i.notes ?? null })));
  if (insErr) throw insErr;

  const hasIssue = items.some((i) => i.status === "issue" || i.status === "warning");
  const { error: updErr } = await supabase
    .from("checkbits_runs")
    .update({
      status: hasIssue ? "issue" : "ok",
      completed_at: new Date().toISOString(),
      completed_by: userId,
    })
    .eq("id", runId);
  if (updErr) throw updErr;
}
