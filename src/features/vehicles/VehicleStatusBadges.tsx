import { Badge } from "@/components/ui/badge";
import type { VehicleStatus, VehicleCompliance } from "./types";

export function StatusBadge({ status }: { status: VehicleStatus }) {
  const map: Record<VehicleStatus, { label: string; variant: "default" | "warning" | "destructive" | "secondary" }> = {
    "em atividade": { label: "Em atividade", variant: "default" },
    oficina: { label: "Oficina", variant: "warning" },
    inativo: { label: "Inativo", variant: "secondary" },
    vendido: { label: "Vendido", variant: "secondary" },
    baixado: { label: "Baixado", variant: "destructive" },
  };
  const { label, variant } = map[status] ?? { label: status, variant: "secondary" as const };
  return <Badge variant={variant}>{label}</Badge>;
}

export function ComplianceDots({ compliance }: { compliance: VehicleCompliance | null }) {
  const items: { ok: boolean; label: string }[] = [
    { ok: compliance?.has_tracker ?? false, label: "Rastreador" },
    { ok: compliance?.has_logbook ?? false, label: "Livro de bordo" },
    { ok: compliance?.has_maintenance_plan ?? false, label: "Plano de manutenção" },
  ];
  return (
    <div className="flex items-center gap-1.5">
      {items.map((item) => (
        <span
          key={item.label}
          title={`${item.label}: ${item.ok ? "OK" : "pendente"}`}
          className={`inline-block h-2 w-2 rounded-full ${item.ok ? "bg-success" : "bg-destructive/60"}`}
        />
      ))}
    </div>
  );
}
