import { Radio, MapPin, AlertTriangle, Plug } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export function TelemetryPage() {
  return (
    <div className="space-y-6">
      <header className="flex items-start gap-3">
        <Radio className="mt-1 h-7 w-7 text-primary" />
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-fluid-2xl font-bold">Telemetria</h1>
            <Badge variant="outline">Fase 2</Badge>
          </div>
          <p className="text-fluid-sm text-muted-foreground">
            Integração com <strong>Cobli</strong> — posição, hodômetro, comportamento, alertas.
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
              <MapPin className="inline h-4 w-4" /> Última posição conhecida de cada veículo (mapa).
            </li>
            <li>Hodômetro atual sincronizado com o veículo no banco (alimenta planos de manutenção).</li>
            <li>
              <AlertTriangle className="inline h-4 w-4" /> Alerta: <strong>veículos sem sinal</strong>{" "}
              (rastreador desligado ou removido).
            </li>
            <li>Eventos: freadas bruscas, velocidade acima do limite, ignição fora do horário.</li>
            <li>Integração direta com a API Cobli (token por conta).</li>
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Por enquanto</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-fluid-sm">
          <p>
            Marque na ficha de cada veículo (aba <strong>Conformidade</strong>) se o rastreador Cobli
            está instalado e ativo. O <strong>checkbits</strong> da terça/quinta tem um item específico
            ("Rastreador funcionando — status no app Cobli") para garantir verificação visual a cada
            rodada.
          </p>
        </CardContent>
      </Card>

      <Card className="border-dashed">
        <CardContent className="flex items-center gap-3 py-5 text-fluid-sm text-muted-foreground">
          <Plug className="h-5 w-5" />
          Quando quiser começar a fase 2, é só me chamar: <code>“ligar Cobli”</code>.
        </CardContent>
      </Card>
    </div>
  );
}
