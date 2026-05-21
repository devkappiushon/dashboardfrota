import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Truck, Radio, BookOpen, Wrench, AlertTriangle, ClipboardCheck } from "lucide-react";
import { listVehicles } from "@/features/vehicles/api";
import { listTodayRuns } from "@/features/checkbits/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { isCheckbitsDay, formatDateBR, todayISO } from "@/lib/date";
import { formatBRL } from "@/lib/utils";

export function DashboardHomePage() {
  const { data: vehicles } = useQuery({ queryKey: ["vehicles"], queryFn: listVehicles });
  const { data: todayRuns } = useQuery({ queryKey: ["checkbits-today"], queryFn: listTodayRuns });

  const total = vehicles?.length ?? 0;
  const semRastreador = (vehicles ?? []).filter((v) => !v.compliance?.has_tracker).length;
  const semLivro = (vehicles ?? []).filter((v) => !v.compliance?.has_logbook).length;
  const semPlano = (vehicles ?? []).filter((v) => !v.compliance?.has_maintenance_plan).length;
  const oficina = (vehicles ?? []).filter((v) => v.status === "oficina").length;
  const buscaApreensao = (vehicles ?? []).filter((v) =>
    (v.observacoes ?? "").toLowerCase().includes("busca"),
  ).length;

  const conformes = (vehicles ?? []).filter(
    (v) => v.compliance?.has_tracker && v.compliance.has_logbook && v.compliance.has_maintenance_plan,
  ).length;
  const pctConformidade = total > 0 ? Math.round((conformes / total) * 100) : 0;

  const totalFipe = (vehicles ?? []).reduce((acc, v) => acc + (v.valor_fipe ?? 0), 0);

  const pending = (todayRuns ?? []).filter((r) => r.status === "pending").length;

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-display text-fluid-3xl font-bold">Início</h1>
        <p className="text-fluid-sm text-muted-foreground">
          {formatDateBR(todayISO())} · panorama da frota
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi icon={Truck} label="Veículos" value={total} sub={`${oficina} em oficina`} to="/veiculos" />
        <Kpi
          icon={ClipboardCheck}
          label="Conformidade"
          value={`${pctConformidade}%`}
          sub={`${conformes} de ${total}`}
        />
        <Kpi
          icon={AlertTriangle}
          label="Checkbits do dia"
          value={pending}
          sub={isCheckbitsDay() ? "pendentes hoje" : "fora do dia oficial"}
          tone={pending > 0 ? "warn" : "muted"}
          to="/checkbits"
        />
        <Kpi
          icon={Wrench}
          label="FIPE total"
          value={formatBRL(totalFipe)}
          sub="patrimônio estimado"
        />
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <AlertCard
          icon={Radio}
          label="Sem rastreador"
          value={semRastreador}
          total={total}
          color="destructive"
        />
        <AlertCard
          icon={BookOpen}
          label="Sem livro de bordo"
          value={semLivro}
          total={total}
          color="warning"
        />
        <AlertCard
          icon={Wrench}
          label="Sem plano de manutenção"
          value={semPlano}
          total={total}
          color="warning"
        />
      </section>

      {buscaApreensao > 0 && (
        <Card className="border-destructive/40 bg-destructive/5">
          <CardHeader>
            <CardTitle className="text-destructive">Atenção: busca e apreensão</CardTitle>
            <CardDescription>
              {buscaApreensao} veículo(s) com observação de "busca e apreensão" — revise os contratos e a
              alienação.
            </CardDescription>
          </CardHeader>
        </Card>
      )}
    </div>
  );
}

function Kpi({
  icon: Icon,
  label,
  value,
  sub,
  to,
  tone,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: React.ReactNode;
  sub?: string;
  to?: string;
  tone?: "warn" | "muted";
}) {
  const card = (
    <Card
      className={
        tone === "warn"
          ? "border-warning/30 bg-warning/5 transition-shadow hover:shadow-md"
          : "transition-shadow hover:shadow-md"
      }
    >
      <CardContent className="flex items-start justify-between gap-3 py-5">
        <div>
          <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
          <div className="font-display text-fluid-2xl font-bold">{value}</div>
          {sub && <div className="text-fluid-xs text-muted-foreground">{sub}</div>}
        </div>
        <Icon className="h-6 w-6 text-muted-foreground" />
      </CardContent>
    </Card>
  );
  return to ? <Link to={to}>{card}</Link> : card;
}

function AlertCard({
  icon: Icon,
  label,
  value,
  total,
  color,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  total: number;
  color: "destructive" | "warning";
}) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <Card>
      <CardContent className="py-5">
        <div className="flex items-center gap-2">
          <Icon className={`h-4 w-4 ${color === "destructive" ? "text-destructive" : "text-warning"}`} />
          <div className="text-fluid-sm font-medium">{label}</div>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="font-display text-fluid-2xl font-bold">{value}</span>
          <span className="text-fluid-sm text-muted-foreground">de {total} ({pct}%)</span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className={color === "destructive" ? "h-full bg-destructive" : "h-full bg-warning"}
            style={{ width: `${pct}%` }}
          />
        </div>
      </CardContent>
    </Card>
  );
}
