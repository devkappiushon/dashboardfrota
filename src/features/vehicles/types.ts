export type VehicleStatus = "em atividade" | "oficina" | "inativo" | "vendido" | "baixado";
export type Gravame = "alienado" | "nada consta";

export type Vehicle = {
  id: string;
  placa: string;
  modelo: string | null;
  versao: string | null;
  ano_fab: number | null;
  ano_mod: number | null;
  cor: string | null;
  motor: string | null;
  tanque_l: number | null;
  centro_custo: string | null;
  dono: string | null;
  renavam: string | null;
  chassi: string | null;
  valor_fipe: number | null;
  doc_ano: number | null;
  status: VehicleStatus;
  gravame: Gravame | null;
  banco_alienacao: string | null;
  pct_jeronimo: number | null;
  pct_douglas: number | null;
  valor_jeronimo: number | null;
  valor_douglas: number | null;
  observacoes: string | null;
  created_at: string;
  updated_at: string;
};

export type VehicleCompliance = {
  vehicle_id: string;
  has_tracker: boolean;
  tracker_provider: string | null;
  has_logbook: boolean;
  has_maintenance_plan: boolean;
  fuel_card_number: string | null;
  notes: string | null;
  updated_at: string;
};

export type VehicleWithCompliance = Vehicle & {
  compliance: VehicleCompliance | null;
};
