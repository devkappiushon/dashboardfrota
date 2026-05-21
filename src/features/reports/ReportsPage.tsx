import { useQuery } from "@tanstack/react-query";
import { Download, FileSpreadsheet } from "lucide-react";
import * as XLSX from "xlsx";
import { listVehicles } from "@/features/vehicles/api";
import { listPlans } from "@/features/maintenance/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { todayISO, formatDateBR } from "@/lib/date";
import { useToast } from "@/components/ui/toaster";

export function ReportsPage() {
  const { toast } = useToast();
  const { data: vehicles } = useQuery({ queryKey: ["vehicles"], queryFn: listVehicles });
  const { data: plans } = useQuery({ queryKey: ["maintenance-plans"], queryFn: listPlans });

  const total = vehicles?.length ?? 0;
  const oficina = (vehicles ?? []).filter((v) => v.status === "oficina");
  const semRastreador = (vehicles ?? []).filter((v) => !v.compliance?.has_tracker);
  const semLivro = (vehicles ?? []).filter((v) => !v.compliance?.has_logbook);
  const semPlano = (vehicles ?? []).filter((v) => !v.compliance?.has_maintenance_plan);
  const alienados = (vehicles ?? []).filter((v) => v.gravame === "alienado");
  const busca = (vehicles ?? []).filter((v) =>
    (v.observacoes ?? "").toLowerCase().includes("busca"),
  );
  const today = todayISO();
  const manutVencida = (plans ?? []).filter(
    (p) => p.next_service_date && p.next_service_date < today,
  );

  const exportFrota = () => {
    if (!vehicles) return;
    const rows = vehicles.map((v) => ({
      PLACA: v.placa,
      MODELO: v.modelo,
      VERSAO: v.versao,
      ANO_FAB: v.ano_fab,
      ANO_MOD: v.ano_mod,
      COR: v.cor,
      MOTOR: v.motor,
      "TANQUE (L)": v.tanque_l,
      "CENTRO DE CUSTO": v.centro_custo,
      DONO: v.dono,
      RENAVAM: v.renavam,
      CHASSI: v.chassi,
      "VALOR FIPE": v.valor_fipe,
      DOC: v.doc_ano,
      STATUS: v.status,
      GRAVAME: v.gravame,
      "BANCO DA ALIENAÇÃO": v.banco_alienacao,
      "% JERÔNIMO": v.pct_jeronimo,
      "% DOUGLAS": v.pct_douglas,
      "VALOR JERÔNIMO": v.valor_jeronimo,
      "VALOR DOUGLAS": v.valor_douglas,
      "TEM RASTREADOR": v.compliance?.has_tracker ? "SIM" : "NÃO",
      "TEM LIVRO DE BORDO": v.compliance?.has_logbook ? "SIM" : "NÃO",
      "TEM PLANO DE MANUTENÇÃO": v.compliance?.has_maintenance_plan ? "SIM" : "NÃO",
      OBSERVAÇÕES: v.observacoes,
    }));
    downloadXLSX(rows, `frota-${today}.xlsx`, "Frota");
    toast({ title: "Planilha gerada", variant: "success" });
  };

  const exportPendencias = () => {
    const rows = (vehicles ?? [])
      .filter(
        (v) =>
          !v.compliance?.has_tracker ||
          !v.compliance?.has_logbook ||
          !v.compliance?.has_maintenance_plan,
      )
      .map((v) => ({
        PLACA: v.placa,
        MODELO: v.modelo,
        "CENTRO DE CUSTO": v.centro_custo,
        "FALTA RASTREADOR": v.compliance?.has_tracker ? "" : "X",
        "FALTA LIVRO DE BORDO": v.compliance?.has_logbook ? "" : "X",
        "FALTA PLANO DE MANUTENÇÃO": v.compliance?.has_maintenance_plan ? "" : "X",
        OBSERVAÇÕES: v.observacoes,
      }));
    downloadXLSX(rows, `pendencias-${today}.xlsx`, "Pendências");
    toast({ title: "Planilha gerada", variant: "success" });
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-fluid-2xl font-bold">Relatórios</h1>
        <p className="text-fluid-sm text-muted-foreground">
          Exportações e alertas consolidados — {formatDateBR(today)}.
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5" />
              Frota completa
            </CardTitle>
            <CardDescription>
              Exporta os {total} veículos com todas as colunas + flags de conformidade.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={exportFrota} disabled={total === 0}>
              <Download className="h-4 w-4" />
              Baixar XLSX
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5" />
              Pendências de conformidade
            </CardTitle>
            <CardDescription>
              Apenas veículos com alguma flag pendente (rastreador, livro, plano).
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={exportPendencias} disabled={total === 0}>
              <Download className="h-4 w-4" />
              Baixar XLSX
            </Button>
          </CardContent>
        </Card>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Alertas consolidados</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <AlertItem label="Em oficina" value={oficina.length} variant="warning" />
          <AlertItem label="Sem rastreador" value={semRastreador.length} variant="destructive" />
          <AlertItem label="Sem livro de bordo" value={semLivro.length} variant="warning" />
          <AlertItem label="Sem plano de manutenção" value={semPlano.length} variant="warning" />
          <AlertItem label="Alienados" value={alienados.length} variant="outline" />
          <AlertItem label="Com busca e apreensão" value={busca.length} variant="destructive" />
          <AlertItem label="Manutenção vencida" value={manutVencida.length} variant="destructive" />
        </CardContent>
      </Card>
    </div>
  );
}

function AlertItem({
  label,
  value,
  variant,
}: {
  label: string;
  value: number;
  variant: "destructive" | "warning" | "outline";
}) {
  return (
    <div className="flex items-center justify-between rounded-md border bg-card px-3 py-2">
      <span className="text-fluid-sm">{label}</span>
      <Badge variant={variant}>{value}</Badge>
    </div>
  );
}

function downloadXLSX(rows: Record<string, unknown>[], filename: string, sheetName: string) {
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  XLSX.writeFile(wb, filename);
}
