import * as React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { History } from "lucide-react";
import { ensureTodayRuns } from "./api";
import { isCheckbitsDay, formatDateBR, todayISO } from "@/lib/date";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckbitsRunForm } from "./CheckbitsRunForm";
import type { RunWithVehicle } from "./types";

export function CheckbitsTodayPage() {
  const today = todayISO();
  const isToday = isCheckbitsDay();
  const [activeRun, setActiveRun] = React.useState<RunWithVehicle | null>(null);

  const { data: runs, isLoading, refetch } = useQuery({
    queryKey: ["checkbits-today", today],
    queryFn: ensureTodayRuns,
  });

  const pending = (runs ?? []).filter((r) => r.status === "pending");
  const done = (runs ?? []).filter((r) => r.status !== "pending");

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-fluid-2xl font-bold">Checkbits — {formatDateBR(today)}</h1>
          <p className="text-fluid-sm text-muted-foreground">
            Checklist de integridade do veículo. Rodada padrão: <strong>terça</strong> e{" "}
            <strong>quinta</strong>.
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link to="/checkbits/historico">
            <History className="h-4 w-4" />
            Ver histórico
          </Link>
        </Button>
      </header>

      {!isToday && (
        <Card>
          <CardContent className="py-6 text-fluid-sm text-muted-foreground">
            Hoje não é dia oficial de checkbits. Os dados abaixo refletem qualquer rodada já gerada para a
            data corrente.
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Total" value={runs?.length ?? 0} />
        <Stat label="Pendentes" value={pending.length} tone="warn" />
        <Stat label="Concluídos" value={done.length} tone="ok" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de hoje</CardTitle>
          <CardDescription>Clique em um veículo para preencher o checklist.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading && <p className="p-6 text-muted-foreground">Carregando…</p>}
          {!isLoading && (runs ?? []).length === 0 && (
            <p className="p-6 text-muted-foreground">
              Nenhum veículo ativo cadastrado. Importe a planilha primeiro.
            </p>
          )}
          <ul className="divide-y">
            {(runs ?? []).map((r) => (
              <li
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 hover:bg-muted/40"
              >
                <div>
                  <div className="font-mono font-semibold">{r.vehicle.placa}</div>
                  <div className="text-xs text-muted-foreground">
                    {[r.vehicle.modelo, r.vehicle.versao].filter(Boolean).join(" · ")}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <RunStatusBadge status={r.status} />
                  <Button size="sm" variant={r.status === "pending" ? "default" : "outline"} onClick={() => setActiveRun(r)}>
                    {r.status === "pending" ? "Preencher" : "Ver"}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {activeRun && (
        <CheckbitsRunForm
          run={activeRun}
          onClose={() => {
            setActiveRun(null);
            void refetch();
          }}
        />
      )}
    </div>
  );
}

function RunStatusBadge({ status }: { status: "pending" | "ok" | "issue" }) {
  if (status === "pending") return <Badge variant="warning">Pendente</Badge>;
  if (status === "ok") return <Badge variant="success">OK</Badge>;
  return <Badge variant="destructive">Com problema</Badge>;
}

function Stat({ label, value, tone }: { label: string; value: number; tone?: "ok" | "warn" }) {
  const cls =
    tone === "ok"
      ? "border-success/30 bg-success/10"
      : tone === "warn"
        ? "border-warning/30 bg-warning/10"
        : "";
  return (
    <Card className={cls}>
      <CardContent className="py-4">
        <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
        <div className="font-display text-fluid-2xl font-bold">{value}</div>
      </CardContent>
    </Card>
  );
}
