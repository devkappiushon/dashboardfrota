import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createPlan } from "./api";
import { listVehicles } from "@/features/vehicles/api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toaster";

const Schema = z.object({
  vehicle_id: z.string().uuid("escolha um veículo"),
  type: z.string().min(1, "obrigatório"),
  interval_km: z.coerce.number().int().optional().or(z.literal("").transform(() => undefined)),
  last_service_km: z.coerce.number().int().optional().or(z.literal("").transform(() => undefined)),
  last_service_date: z.string().optional(),
  next_service_km: z.coerce.number().int().optional().or(z.literal("").transform(() => undefined)),
  next_service_date: z.string().optional(),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof Schema>;

export function MaintenancePlanDialog({
  open,
  onOpenChange,
  defaultVehicleId,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  defaultVehicleId?: string;
}) {
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data: vehicles } = useQuery({ queryKey: ["vehicles"], queryFn: listVehicles });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(Schema),
    defaultValues: { type: "Revisão programada", vehicle_id: defaultVehicleId },
  });

  React.useEffect(() => {
    if (open) reset({ type: "Revisão programada", vehicle_id: defaultVehicleId });
  }, [open, defaultVehicleId, reset]);

  const mutation = useMutation({
    mutationFn: async (values: FormValues) => {
      const payload = {
        vehicle_id: values.vehicle_id,
        type: values.type,
        interval_km: values.interval_km ?? null,
        last_service_km: values.last_service_km ?? null,
        last_service_date: values.last_service_date || null,
        next_service_km: values.next_service_km ?? null,
        next_service_date: values.next_service_date || null,
        notes: values.notes || null,
      };
      await createPlan(payload);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["maintenance-plans"] });
      toast({ title: "Plano de manutenção criado", variant: "success" });
      onOpenChange(false);
    },
    onError: (e: Error) =>
      toast({ title: "Erro ao salvar", description: e.message, variant: "destructive" }),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Novo plano de manutenção</DialogTitle>
          <DialogDescription>
            Defina o intervalo (km) ou a data da próxima revisão. Os alertas usam o que estiver
            preenchido.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={handleSubmit((v) => mutation.mutate(v))}
          className="grid gap-4 sm:grid-cols-2"
        >
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Veículo *</Label>
            <Select {...register("vehicle_id")} disabled={Boolean(defaultVehicleId)}>
              <option value="">— selecione —</option>
              {(vehicles ?? []).map((v) => (
                <option key={v.id} value={v.id}>
                  {v.placa} · {v.modelo ?? ""}
                </option>
              ))}
            </Select>
            {errors.vehicle_id && (
              <p className="text-xs text-destructive">{errors.vehicle_id.message}</p>
            )}
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <Label>Tipo *</Label>
            <Input {...register("type")} placeholder="Revisão programada / Troca de óleo / Pneus" />
            {errors.type && <p className="text-xs text-destructive">{errors.type.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label>Intervalo (km)</Label>
            <Input type="number" {...register("interval_km")} placeholder="10000" />
          </div>
          <div className="space-y-1.5">
            <Label>Próxima revisão (km)</Label>
            <Input type="number" {...register("next_service_km")} />
          </div>
          <div className="space-y-1.5">
            <Label>Última revisão</Label>
            <Input type="date" {...register("last_service_date")} />
          </div>
          <div className="space-y-1.5">
            <Label>Próxima revisão (data)</Label>
            <Input type="date" {...register("next_service_date")} />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Última revisão (km)</Label>
            <Input type="number" {...register("last_service_km")} />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Observações</Label>
            <Textarea rows={2} {...register("notes")} />
          </div>

          <div className="flex justify-end gap-2 sm:col-span-2">
            <Button variant="outline" type="button" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? "Salvando…" : "Salvar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
