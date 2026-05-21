import * as React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { listAllRuns } from "./api";
import { listVehicles } from "@/features/vehicles/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { formatDateBR } from "@/lib/date";
import { CheckbitsRunForm } from "./CheckbitsRunForm";
import type { RunWithVehicle } from "./types";

export function CheckbitsHistoryPage() {
  const [vehicleId, setVehicleId] = React.useState<string>("");
  const [from, setFrom] = React.useState<string>("");
  const [to, setTo] = React.useState<string>("");
  const [status, setStatus] = React.useState<string>("");
  const [activeRun, setActiveRun] = React.useState<RunWithVehicle | null>(null);

  const { data: vehicles } = useQuery({ queryKey: ["vehicles"], queryFn: listVehicles });

  const { data: runs, isLoading } = useQuery({
    queryKey: ["checkbits-history-all", vehicleId, from, to, status],
    queryFn: () =>
      listAllRuns({
        vehicleId: vehicleId || undefined,
        from: from || undefined,
        to: to || undefined,
        status: (status || undefined) as "pending" | "ok" | "issue" | undefined,
      }),
  });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-fluid-2xl font-bold">Histórico de checkbits</h1>
        <p className="text-fluid-sm text-muted-foreground">
          Todas as rodadas, com filtros por veículo, período e situação.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-4">
            <div className="space-y-1.5">
              <Label>Veículo</Label>
              <Select value={vehicleId} onChange={(e) => setVehicleId(e.target.value)}>
                <option value="">— todos —</option>
                {(vehicles ?? []).map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.placa}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>De</Label>
              <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Até</Label>
              <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Situação</Label>
              <Select value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="">— qualquer —</option>
                <option value="pending">pendente</option>
                <option value="ok">ok</option>
                <option value="issue">com problema</option>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-fluid-sm">
            <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Data</th>
                <th className="px-4 py-3">Dia</th>
                <th className="px-4 py-3">Veículo</th>
                <th className="px-4 py-3">Modelo</th>
                <th className="px-4 py-3">Situação</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">
                    Carregando…
                  </td>
                </tr>
              )}
              {!isLoading && (runs ?? []).length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">
                    Nenhuma rodada encontrada com esses filtros.
                  </td>
                </tr>
              )}
              {(runs ?? []).map((r) => (
                <tr key={r.id} className="border-t hover:bg-muted/40">
                  <td className="px-4 py-3 whitespace-nowrap">{formatDateBR(r.run_date)}</td>
                  <td className="px-4 py-3">{r.weekday === "tue" ? "terça" : "quinta"}</td>
                  <td className="px-4 py-3 font-mono">
                    <Link to={`/veiculos/${r.vehicle_id}`} className="hover:underline">
                      {r.vehicle.placa}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{r.vehicle.modelo}</td>
                  <td className="px-4 py-3">
                    <RunBadge status={r.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      className="text-fluid-sm text-primary hover:underline"
                      onClick={() => setActiveRun(r)}
                    >
                      {r.status === "pending" ? "Preencher" : "Ver"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {activeRun && <CheckbitsRunForm run={activeRun} onClose={() => setActiveRun(null)} />}
    </div>
  );
}

function RunBadge({ status }: { status: "pending" | "ok" | "issue" }) {
  if (status === "pending") return <Badge variant="warning">Pendente</Badge>;
  if (status === "ok") return <Badge variant="success">OK</Badge>;
  return <Badge variant="destructive">Com problema</Badge>;
}
