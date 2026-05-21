import * as React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { listPlans } from "./api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/features/auth/useAuth";
import { formatDateBR, todayISO } from "@/lib/date";
import { formatNumber } from "@/lib/utils";
import { MaintenancePlanDialog } from "./MaintenancePlanDialog";

export function MaintenancePage() {
  const { isAdmin } = useAuth();
  const { data: plans, isLoading } = useQuery({
    queryKey: ["maintenance-plans"],
    queryFn: listPlans,
  });

  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");

  const filtered = React.useMemo(() => {
    if (!plans) return [];
    const term = search.trim().toLowerCase();
    if (!term) return plans;
    return plans.filter((p) =>
      [p.vehicle.placa, p.vehicle.modelo, p.type].some((f) => (f ?? "").toLowerCase().includes(term)),
    );
  }, [plans, search]);

  const today = todayISO();
  const vencidos = (plans ?? []).filter(
    (p) => p.next_service_date && p.next_service_date < today,
  ).length;
  const proximos30 = (plans ?? []).filter((p) => {
    if (!p.next_service_date) return false;
    const next = new Date(p.next_service_date);
    const limit = new Date();
    limit.setDate(limit.getDate() + 30);
    return next >= new Date(today) && next <= limit;
  }).length;

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-fluid-2xl font-bold">Manutenção</h1>
          <p className="text-fluid-sm text-muted-foreground">
            {plans?.length ?? 0} plano(s) cadastrado(s)
          </p>
        </div>
        {isAdmin && (
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            Novo plano
          </Button>
        )}
      </header>

      <section className="grid gap-4 sm:grid-cols-3">
        <Stat label="Total de planos" value={plans?.length ?? 0} />
        <Stat label="Vencidos" value={vencidos} tone={vencidos > 0 ? "destructive" : "muted"} />
        <Stat label="Próximos 30 dias" value={proximos30} tone={proximos30 > 0 ? "warning" : "muted"} />
      </section>

      <Input
        placeholder="Buscar por placa, modelo ou tipo…"
        className="max-w-md"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-fluid-sm">
            <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Veículo</th>
                <th className="px-4 py-3">Tipo</th>
                <th className="px-4 py-3">Intervalo (km)</th>
                <th className="px-4 py-3">Última revisão</th>
                <th className="px-4 py-3">Próxima</th>
                <th className="px-4 py-3">Situação</th>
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
              {!isLoading && filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">
                    Nenhum plano cadastrado.{" "}
                    {isAdmin && (
                      <button
                        type="button"
                        className="text-primary underline-offset-2 hover:underline"
                        onClick={() => setOpen(true)}
                      >
                        Criar primeiro plano
                      </button>
                    )}
                  </td>
                </tr>
              )}
              {filtered.map((p) => (
                <tr key={p.id} className="border-t hover:bg-muted/40">
                  <td className="px-4 py-3">
                    <Link
                      to={`/veiculos/${p.vehicle_id}`}
                      className="font-mono font-medium hover:underline"
                    >
                      {p.vehicle.placa}
                    </Link>
                    <div className="text-xs text-muted-foreground">{p.vehicle.modelo}</div>
                  </td>
                  <td className="px-4 py-3">{p.type}</td>
                  <td className="px-4 py-3">{p.interval_km ? formatNumber(p.interval_km) : "—"}</td>
                  <td className="px-4 py-3">
                    {formatDateBR(p.last_service_date)}
                    {p.last_service_km && (
                      <div className="text-xs text-muted-foreground">
                        {formatNumber(p.last_service_km)} km
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {formatDateBR(p.next_service_date)}
                    {p.next_service_km && (
                      <div className="text-xs text-muted-foreground">
                        {formatNumber(p.next_service_km)} km
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <SituationBadge nextDate={p.next_service_date} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <MaintenancePlanDialog open={open} onOpenChange={setOpen} />
    </div>
  );
}

function SituationBadge({ nextDate }: { nextDate: string | null }) {
  if (!nextDate) return <Badge variant="outline">Sem data</Badge>;
  const today = todayISO();
  const next = new Date(nextDate);
  const limit = new Date();
  limit.setDate(limit.getDate() + 30);

  if (nextDate < today) return <Badge variant="destructive">Vencida</Badge>;
  if (next <= limit) return <Badge variant="warning">Em 30 dias</Badge>;
  return <Badge variant="success">Em dia</Badge>;
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone?: "warning" | "destructive" | "muted";
}) {
  const cls =
    tone === "destructive"
      ? "border-destructive/30 bg-destructive/5"
      : tone === "warning"
        ? "border-warning/30 bg-warning/5"
        : "";
  return (
    <Card className={cls}>
      <CardHeader className="pb-2">
        <CardDescription className="uppercase tracking-wide">{label}</CardDescription>
        <CardTitle className="text-fluid-2xl">{value}</CardTitle>
      </CardHeader>
      <CardContent className="pb-4" />
    </Card>
  );
}
