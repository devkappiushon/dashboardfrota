import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { listPlansByVehicle, deletePlan } from "./api";
import { MaintenancePlanDialog } from "./MaintenancePlanDialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/features/auth/useAuth";
import { useToast } from "@/components/ui/toaster";
import { formatDateBR, todayISO } from "@/lib/date";
import { formatNumber } from "@/lib/utils";

export function VehicleMaintenancePanel({ vehicleId }: { vehicleId: string }) {
  const { isAdmin } = useAuth();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = React.useState(false);

  const { data: plans, isLoading } = useQuery({
    queryKey: ["maintenance-plans-vehicle", vehicleId],
    queryFn: () => listPlansByVehicle(vehicleId),
  });

  const remove = useMutation({
    mutationFn: deletePlan,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["maintenance-plans-vehicle", vehicleId] });
      qc.invalidateQueries({ queryKey: ["maintenance-plans"] });
      toast({ title: "Plano removido", variant: "success" });
    },
    onError: (e: Error) =>
      toast({ title: "Erro ao remover", description: e.message, variant: "destructive" }),
  });

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-3 space-y-0">
        <CardTitle>Planos de manutenção</CardTitle>
        {isAdmin && (
          <Button size="sm" onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            Novo
          </Button>
        )}
      </CardHeader>
      <CardContent className="p-0">
        {isLoading && <p className="p-6 text-muted-foreground">Carregando…</p>}
        {!isLoading && (plans ?? []).length === 0 && (
          <p className="p-6 text-fluid-sm text-muted-foreground">
            Nenhum plano cadastrado para este veículo.
          </p>
        )}
        <ul className="divide-y">
          {(plans ?? []).map((p) => {
            const today = todayISO();
            const overdue = p.next_service_date && p.next_service_date < today;
            return (
              <li key={p.id} className="flex flex-wrap items-start justify-between gap-3 px-4 py-3">
                <div>
                  <div className="font-medium">{p.type}</div>
                  <div className="text-xs text-muted-foreground">
                    {p.interval_km ? `a cada ${formatNumber(p.interval_km)} km · ` : ""}
                    Próxima: {formatDateBR(p.next_service_date)}
                    {p.next_service_km ? ` ou ${formatNumber(p.next_service_km)} km` : ""}
                  </div>
                  {p.notes && (
                    <div className="mt-1 text-xs italic text-muted-foreground">{p.notes}</div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {overdue ? (
                    <Badge variant="destructive">Vencida</Badge>
                  ) : p.next_service_date ? (
                    <Badge variant="success">Em dia</Badge>
                  ) : (
                    <Badge variant="outline">Sem data</Badge>
                  )}
                  {isAdmin && (
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => {
                        if (confirm("Remover este plano?")) remove.mutate(p.id);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </CardContent>

      <MaintenancePlanDialog
        open={open}
        onOpenChange={setOpen}
        defaultVehicleId={vehicleId}
      />
    </Card>
  );
}
