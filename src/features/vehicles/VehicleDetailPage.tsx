import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { getVehicle, updateCompliance } from "./api";
import { useAuth } from "@/features/auth/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "./VehicleStatusBadges";
import { CheckbitsHistory } from "@/features/checkbits/CheckbitsHistory";
import { formatBRL, formatNumber } from "@/lib/utils";
import { useToast } from "@/components/ui/toaster";

export function VehicleDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { isAdmin } = useAuth();
  const qc = useQueryClient();
  const { toast } = useToast();

  const { data: vehicle, isLoading } = useQuery({
    queryKey: ["vehicle", id],
    queryFn: () => getVehicle(id!),
    enabled: Boolean(id),
  });

  const mutation = useMutation({
    mutationFn: async (patch: { field: string; value: boolean }) => {
      await updateCompliance(id!, { [patch.field]: patch.value });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["vehicle", id] });
      qc.invalidateQueries({ queryKey: ["vehicles"] });
      toast({ title: "Conformidade atualizada", variant: "success" });
    },
    onError: (e: Error) => toast({ title: "Erro ao salvar", description: e.message, variant: "destructive" }),
  });

  if (isLoading) return <p className="text-muted-foreground">Carregando…</p>;
  if (!vehicle) return <p className="text-muted-foreground">Veículo não encontrado.</p>;

  return (
    <div className="space-y-6">
      <div>
        <Button variant="ghost" size="sm" asChild className="-ml-2">
          <Link to="/veiculos">
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </Link>
        </Button>
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <h1 className="font-mono text-fluid-2xl font-bold">{vehicle.placa}</h1>
            <p className="text-fluid-sm text-muted-foreground">
              {[vehicle.modelo, vehicle.versao].filter(Boolean).join(" · ")}
            </p>
          </div>
          <StatusBadge status={vehicle.status} />
        </div>
      </div>

      <Tabs defaultValue="dados">
        <TabsList>
          <TabsTrigger value="dados">Dados</TabsTrigger>
          <TabsTrigger value="conformidade">Conformidade</TabsTrigger>
          <TabsTrigger value="manutencao">Manutenção</TabsTrigger>
          <TabsTrigger value="checkbits">Checkbits</TabsTrigger>
        </TabsList>

        <TabsContent value="dados">
          <Card>
            <CardHeader>
              <CardTitle>Dados gerais</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-1 gap-x-8 gap-y-4 text-fluid-sm sm:grid-cols-2 lg:grid-cols-3">
                <Field label="Ano (fab/mod)" value={`${vehicle.ano_fab ?? "—"} / ${vehicle.ano_mod ?? "—"}`} />
                <Field label="Cor" value={vehicle.cor} />
                <Field label="Motor" value={vehicle.motor} />
                <Field label="Tanque (L)" value={formatNumber(vehicle.tanque_l)} />
                <Field label="Centro de custo" value={vehicle.centro_custo} />
                <Field label="Dono" value={vehicle.dono} />
                <Field label="RENAVAM" value={vehicle.renavam} mono />
                <Field label="Chassi" value={vehicle.chassi} mono />
                <Field label="DOC" value={vehicle.doc_ano?.toString()} />
                <Field label="Valor FIPE" value={formatBRL(vehicle.valor_fipe)} />
                <Field label="Gravame" value={vehicle.gravame} />
                <Field label="Banco da alienação" value={vehicle.banco_alienacao} />
                <Field
                  label="% Jerônimo"
                  value={vehicle.pct_jeronimo != null ? `${vehicle.pct_jeronimo}%` : "—"}
                />
                <Field
                  label="% Douglas"
                  value={vehicle.pct_douglas != null ? `${vehicle.pct_douglas}%` : "—"}
                />
                <Field label="Valor Jerônimo" value={formatBRL(vehicle.valor_jeronimo)} />
                <Field label="Valor Douglas" value={formatBRL(vehicle.valor_douglas)} />
              </dl>
              {vehicle.observacoes && (
                <div className="mt-6 rounded-md border-l-4 border-warning bg-warning/10 p-3 text-fluid-sm">
                  <strong>Observações:</strong> {vehicle.observacoes}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="conformidade">
          <Card>
            <CardHeader>
              <CardTitle>Conformidade operacional</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <ComplianceToggle
                label="Tem rastreador (Cobli)"
                value={vehicle.compliance?.has_tracker ?? false}
                disabled={!isAdmin || mutation.isPending}
                onChange={(v) => mutation.mutate({ field: "has_tracker", value: v })}
              />
              <ComplianceToggle
                label="Tem livro de bordo"
                value={vehicle.compliance?.has_logbook ?? false}
                disabled={!isAdmin || mutation.isPending}
                onChange={(v) => mutation.mutate({ field: "has_logbook", value: v })}
              />
              <ComplianceToggle
                label="Tem plano de manutenção"
                value={vehicle.compliance?.has_maintenance_plan ?? false}
                disabled={!isAdmin || mutation.isPending}
                onChange={(v) => mutation.mutate({ field: "has_maintenance_plan", value: v })}
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <Label>Provedor do rastreador</Label>
                  <Input value={vehicle.compliance?.tracker_provider ?? ""} readOnly placeholder="Cobli" />
                </div>
                <div>
                  <Label>Cartão combustível (TicketLog)</Label>
                  <Input value={vehicle.compliance?.fuel_card_number ?? ""} readOnly placeholder="—" />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="manutencao">
          <Card>
            <CardHeader>
              <CardTitle>Plano de manutenção</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-fluid-sm text-muted-foreground">
                Esta tela receberá o cronograma de revisões nas próximas iterações (intervalo, próximo
                serviço, histórico). Por enquanto, marque na aba <strong>Conformidade</strong> se o veículo
                possui plano definido.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="checkbits">
          <CheckbitsHistory vehicleId={vehicle.id} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Field({ label, value, mono }: { label: string; value: string | null | undefined; mono?: boolean }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className={mono ? "font-mono text-fluid-sm" : "text-fluid-sm"}>{value ?? "—"}</dd>
    </div>
  );
}

function ComplianceToggle({
  label,
  value,
  onChange,
  disabled,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4 border-b pb-3 last:border-b-0">
      <Label className="text-fluid-base">{label}</Label>
      <Switch checked={value} onCheckedChange={onChange} disabled={disabled} />
    </div>
  );
}
