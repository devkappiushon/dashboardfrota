import { supabase } from "@/lib/supabase";
import type { MaintenancePlan, MaintenancePlanWithVehicle } from "./types";

export async function listPlans(): Promise<MaintenancePlanWithVehicle[]> {
  const { data, error } = await supabase
    .from("maintenance_plans")
    .select("*, vehicle:vehicles(placa, modelo)")
    .order("next_service_date", { ascending: true, nullsFirst: false });
  if (error) throw error;
  return (data ?? []) as MaintenancePlanWithVehicle[];
}

export async function listPlansByVehicle(vehicleId: string): Promise<MaintenancePlan[]> {
  const { data, error } = await supabase
    .from("maintenance_plans")
    .select("*")
    .eq("vehicle_id", vehicleId)
    .order("next_service_date", { ascending: true, nullsFirst: false });
  if (error) throw error;
  return (data ?? []) as MaintenancePlan[];
}

export async function createPlan(plan: Omit<MaintenancePlan, "id" | "created_at">): Promise<void> {
  const { error } = await supabase.from("maintenance_plans").insert(plan);
  if (error) throw error;
}

export async function updatePlan(id: string, patch: Partial<MaintenancePlan>): Promise<void> {
  const { error } = await supabase.from("maintenance_plans").update(patch).eq("id", id);
  if (error) throw error;
}

export async function deletePlan(id: string): Promise<void> {
  const { error } = await supabase.from("maintenance_plans").delete().eq("id", id);
  if (error) throw error;
}
