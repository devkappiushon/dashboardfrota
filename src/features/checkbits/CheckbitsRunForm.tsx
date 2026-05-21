import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { listCatalog, getRunWithItems, submitRun } from "./api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/features/auth/useAuth";
import { useToast } from "@/components/ui/toaster";
import type { ItemStatus, RunWithVehicle } from "./types";
import { cn } from "@/lib/utils";

type ItemDraft = { item_id: string; status: ItemStatus; notes: string };

export function CheckbitsRunForm({ run, onClose }: { run: RunWithVehicle; onClose: () => void }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data: catalog } = useQuery({ queryKey: ["checkbits-catalog"], queryFn: listCatalog });
  const { data: existing } = useQuery({
    queryKey: ["checkbits-run", run.id],
    queryFn: () => getRunWithItems(run.id),
  });

  const [drafts, setDrafts] = React.useState<Record<string, ItemDraft>>({});

  React.useEffect(() => {
    if (!catalog) return;
    const next: Record<string, ItemDraft> = {};
    for (const it of catalog) {
      const prev = existing?.items.find((e) => e.item_id === it.id);
      next[it.id] = {
        item_id: it.id,
        status: prev?.status ?? "ok",
        notes: prev?.notes ?? "",
      };
    }
    setDrafts(next);
  }, [catalog, existing?.items]);

  const isReadOnly = run.status !== "pending";

  const mutation = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Não autenticado");
      const items = Object.values(drafts).map((d) => ({
        item_id: d.item_id,
        status: d.status,
        notes: d.notes || undefined,
      }));
      await submitRun(run.id, items, user.id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["checkbits-today"] });
      qc.invalidateQueries({ queryKey: ["checkbits-run", run.id] });
      toast({ title: "Checklist gravado", variant: "success" });
      onClose();
    },
    onError: (e: Error) =>
      toast({ title: "Erro ao gravar", description: e.message, variant: "destructive" }),
  });

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-mono">{run.vehicle.placa}</DialogTitle>
          <DialogDescription>
            {[run.vehicle.modelo, run.vehicle.versao].filter(Boolean).join(" · ")} ·{" "}
            {isReadOnly ? "Somente leitura" : "Marque cada item"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          {(catalog ?? []).map((it) => {
            const d = drafts[it.id];
            if (!d) return null;
            return (
              <div key={it.id} className="rounded-md border p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-fluid-sm font-medium">{it.label}</span>
                  <div className="flex gap-1">
                    {(["ok", "warning", "issue"] as ItemStatus[]).map((s) => (
                      <button
                        key={s}
                        type="button"
                        disabled={isReadOnly}
                        onClick={() =>
                          setDrafts((prev) => ({ ...prev, [it.id]: { ...prev[it.id], status: s } }))
                        }
                        className={cn(
                          "rounded-md border px-3 py-1 text-xs font-medium uppercase tracking-wide",
                          d.status === s
                            ? s === "ok"
                              ? "border-success bg-success text-success-foreground"
                              : s === "warning"
                                ? "border-warning bg-warning text-warning-foreground"
                                : "border-destructive bg-destructive text-destructive-foreground"
                            : "border-input bg-background text-muted-foreground hover:bg-accent",
                          isReadOnly && "cursor-not-allowed opacity-60",
                        )}
                      >
                        {s === "ok" ? "OK" : s === "warning" ? "Atenção" : "Problema"}
                      </button>
                    ))}
                  </div>
                </div>
                {(d.status !== "ok" || d.notes) && (
                  <Textarea
                    className="mt-2"
                    placeholder="Observações (opcional)"
                    value={d.notes}
                    disabled={isReadOnly}
                    onChange={(e) =>
                      setDrafts((prev) => ({ ...prev, [it.id]: { ...prev[it.id], notes: e.target.value } }))
                    }
                  />
                )}
              </div>
            );
          })}
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Fechar
          </Button>
          {!isReadOnly && (
            <Button onClick={() => mutation.mutate()} disabled={mutation.isPending}>
              {mutation.isPending ? "Gravando…" : "Concluir checklist"}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
