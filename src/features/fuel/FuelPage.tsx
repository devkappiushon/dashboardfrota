import { Fuel, FileSpreadsheet, Plug } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function FuelPage() {
  return (
    <div className="space-y-6">
      <header className="flex items-start gap-3">
        <Fuel className="mt-1 h-7 w-7 text-primary" />
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-fluid-2xl font-bold">Combustível</h1>
            <Badge variant="outline">Fase 2</Badge>
          </div>
          <p className="text-fluid-sm text-muted-foreground">
            Integração com <strong>TicketLog</strong> — consumo por veículo, R$/km, alertas de outliers.
          </p>
        </div>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>O que será entregue</CardTitle>
          <CardDescription>Roadmap da integração — em construção.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="ml-5 list-disc space-y-2 text-fluid-sm">
            <li>
              Importação do extrato mensal da TicketLog (CSV/XLSX) — abastecimentos por placa, data,
              litros, R$, posto, km no momento.
            </li>
            <li>
              Cálculo automático de <strong>l/100 km</strong> e <strong>R$/km</strong> por veículo.
            </li>
            <li>Detecção de outliers (abastecimento fora do padrão, possível fraude).</li>
            <li>Dashboard por centro de custo: consumo total, médias, top 5 mais caros.</li>
            <li>API direta da TicketLog (se disponível) para sincronização automática.</li>
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5" />
            Por enquanto
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-fluid-sm">
          <p>
            Você pode exportar manualmente os extratos da TicketLog e mantê-los como referência.
            Marque na ficha de cada veículo (aba <strong>Conformidade</strong>) o número do cartão
            combustível em <em>"Cartão combustível (TicketLog)"</em>.
          </p>
          <p>
            Quando começarmos a fase 2, esses cartões servirão para associar cada abastecimento ao
            veículo correto.
          </p>
        </CardContent>
      </Card>

      <Card className="border-dashed">
        <CardContent className="flex items-center gap-3 py-5 text-fluid-sm text-muted-foreground">
          <Plug className="h-5 w-5" />
          Quando quiser começar a fase 2, é só me chamar: <code>“ligar TicketLog”</code>.
        </CardContent>
      </Card>
    </div>
  );
}
