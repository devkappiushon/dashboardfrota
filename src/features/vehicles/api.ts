import { supabase } from "@/lib/supabase";
import type { Vehicle, VehicleCompliance, VehicleWithCompliance } from "./types";

export async function listVehicles(): Promise<VehicleWithCompliance[]> {
  const { data, error } = await supabase
    .from("vehicles")
    .select("*, compliance:vehicle_compliance(*)")
    .order("placa", { ascending: true });

  if (error) throw error;
  // Supabase devolve relação 1:1 como array; achatamos
  return (data ?? []).map((v: Vehicle & { compliance: VehicleCompliance | VehicleCompliance[] | null }) => ({
    ...v,
    compliance: Array.isArray(v.compliance) ? (v.compliance[0] ?? null) : v.compliance,
  }));
}

export async function getVehicle(id: string): Promise<VehicleWithCompliance | null> {
  const { data, error } = await supabase
    .from("vehicles")
    .select("*, compliance:vehicle_compliance(*)")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;
  const compliance = Array.isArray(data.compliance) ? (data.compliance[0] ?? null) : data.compliance;
  return { ...(data as Vehicle), compliance };
}

export async function upsertVehicles(
  rows: Array<Record<string, unknown> & { placa: string }>,
): Promise<{ inserted: number }> {
  if (rows.length === 0) return { inserted: 0 };
  const { error, count } = await supabase
    .from("vehicles")
    .upsert(rows, { onConflict: "placa", count: "exact" });
  if (error) throw error;
  return { inserted: count ?? rows.length };
}

export async function updateCompliance(
  vehicleId: string,
  patch: Partial<Omit<VehicleCompliance, "vehicle_id" | "updated_at">>,
): Promise<void> {
  const { error } = await supabase
    .from("vehicle_compliance")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("vehicle_id", vehicleId);
  if (error) throw error;
}

export async function updateVehicle(id: string, patch: Partial<Vehicle>): Promise<void> {
  const { error } = await supabase
    .from("vehicles")
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq("id", id);
  if (error) throw error;
}
