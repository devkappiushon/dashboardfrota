import { useQuery } from "@tanstack/react-query";
import { listRunsByVehicle } from "./api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDateBR } from "@/lib/date";

export function CheckbitsHistory({ vehicleId }: { vehicleId: string }) {
  const { data: runs, isLoading } = useQuery({
    queryKey: ["checkbits-history", vehicleId],
    queryFn: () => listRunsByVehicle(vehicleId, 20),
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Últimas 20 rodadas</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {isLoading && <p className="p-6 text-muted-foreground">Carregando…</p>}
        {!isLoading && (runs ?? []).length === 0 && (
          <p className="p-6 text-muted-foreground">Nenhuma rodada registrada ainda.</p>
        )}
        <ul className="divide-y">
          {(runs ?? []).map((r) => (
            <li key={r.id} className="flex items-center justify-between px-4 py-3 text-fluid-sm">
              <div>
                <div className="font-medium">{formatDateBR(r.run_date)}</div>
                <div className="text-xs text-muted-foreground">
                  {r.weekday === "tue" ? "terça" : "quinta"}
                </div>
              </div>
              <RunBadge status={r.status} />
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

function RunBadge({ status }: { status: "pending" | "ok" | "issue" }) {
  if (status === "pending") return <Badge variant="warning">Pendente</Badge>;
  if (status === "ok") return <Badge variant="success">OK</Badge>;
  return <Badge variant="destructive">Com problema</Badge>;
}
