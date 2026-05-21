export type MaintenancePlan = {
  id: string;
  vehicle_id: string;
  type: string;
  interval_km: number | null;
  last_service_km: number | null;
  last_service_date: string | null;
  next_service_km: number | null;
  next_service_date: string | null;
  notes: string | null;
  created_at: string;
};

export type MaintenancePlanWithVehicle = MaintenancePlan & {
  vehicle: { placa: string; modelo: string | null };
};
