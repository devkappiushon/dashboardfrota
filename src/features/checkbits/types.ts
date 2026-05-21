export type CatalogItem = {
  id: string;
  label: string;
  sort_order: number;
  active: boolean;
};

export type RunStatus = "pending" | "ok" | "issue";
export type ItemStatus = "ok" | "warning" | "issue";

export type CheckbitsRun = {
  id: string;
  vehicle_id: string;
  run_date: string;
  weekday: "tue" | "thu";
  status: RunStatus;
  completed_at: string | null;
  completed_by: string | null;
};

export type CheckbitsRunItem = {
  id: string;
  run_id: string;
  item_id: string;
  status: ItemStatus;
  notes: string | null;
};

export type RunWithVehicle = CheckbitsRun & {
  vehicle: { placa: string; modelo: string | null; versao: string | null };
};
