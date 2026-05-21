import * as React from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { upsertVehicles } from "./api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toaster";
import {
  FIELD_LABELS,
  readSheet,
  suggestMapping,
  transformRows,
  type ParsedSheet,
  type RowResult,
} from "@/lib/xlsx-import";

type Step = "upload" | "mapping" | "review" | "done";

export function ImportSheetDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const [step, setStep] = React.useState<Step>("upload");
  const [sheet, setSheet] = React.useState<ParsedSheet | null>(null);
  const [mapping, setMapping] = React.useState<Record<string, string>>({});
  const [results, setResults] = React.useState<RowResult[]>([]);
  const qc = useQueryClient();
  const { toast } = useToast();

  React.useEffect(() => {
    if (!open) {
      setStep("upload");
      setSheet(null);
      setMapping({});
      setResults([]);
    }
  }, [open]);

  const onFile = async (file: File) => {
    try {
      const parsed = await readSheet(file);
      setSheet(parsed);
      setMapping(suggestMapping(parsed.headers) as Record<string, string>);
      setStep("mapping");
    } catch (e) {
      toast({ title: "Erro ao ler planilha", description: (e as Error).message, variant: "destructive" });
    }
  };

  const onContinueToReview = () => {
    if (!sheet) return;
    const r = transformRows(
      sheet.rows,
      mapping as Record<string, "ignore" | keyof typeof FIELD_LABELS>,
    );
    setResults(r);
    setStep("review");
  };

  const mutation = useMutation({
    mutationFn: async () => {
      const valid = results.filter((r): r is Extract<RowResult, { ok: true }> => r.ok).map((r) => r.value);
      return upsertVehicles(valid);
    },
    onSuccess: ({ inserted }) => {
      qc.invalidateQueries({ queryKey: ["vehicles"] });
      toast({
        title: "Importação concluída",
        description: `${inserted} veículo(s) gravado(s).`,
        variant: "success",
      });
      setStep("done");
    },
    onError: (e: Error) =>
      toast({ title: "Erro na importação", description: e.message, variant: "destructive" }),
  });

  const validCount = results.filter((r) => r.ok).length;
  const invalidCount = results.length - validCount;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Importar planilha de frota</DialogTitle>
          <DialogDescription>
            Aceita <code>.xlsx</code> e <code>.csv</code>. Importações repetidas atualizam veículos
            existentes pela <strong>placa</strong>.
          </DialogDescription>
        </DialogHeader>

        {step === "upload" && (
          <div className="space-y-4">
            <Label htmlFor="file">Selecione o arquivo</Label>
            <Input
              id="file"
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void onFile(f);
              }}
            />
            <p className="text-fluid-sm text-muted-foreground">
              Dica: a planilha <em>FROTA CONSOLIDADA</em> tem os cabeçalhos já reconhecidos automaticamente
              (PLACA, MODELO, VERSÃO, ANO FAB, ANO MOD, COR, MOTOR, TANQUE, CENTRO DE CUSTO, DONO, RENAVAM,
              CHASSI, VALOR FIPE, DOC, STATUS, GRAVAME, BANCO DA ALIENAÇÃO, % JERÔNIMO, % DOUGLAS,
              VALOR JERÔNIMO, VALOR DOUGLAS, OBSERVAÇÕES).
            </p>
          </div>
        )}

        {step === "mapping" && sheet && (
          <div className="space-y-4">
            <p className="text-fluid-sm">
              Encontramos {sheet.rows.length} linha(s). Confira o mapeamento dos cabeçalhos:
            </p>
            <div className="max-h-[40vh] overflow-y-auto rounded-md border">
              <table className="w-full text-fluid-sm">
                <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2">Coluna da planilha</th>
                    <th className="px-3 py-2">Campo do sistema</th>
                  </tr>
                </thead>
                <tbody>
                  {sheet.headers.map((h) => (
                    <tr key={h} className="border-t">
                      <td className="px-3 py-2 font-medium">{h}</td>
                      <td className="px-3 py-2">
                        <Select
                          value={mapping[h] ?? "ignore"}
                          onChange={(e) => setMapping({ ...mapping, [h]: e.target.value })}
                        >
                          <option value="ignore">— ignorar —</option>
                          {Object.entries(FIELD_LABELS).map(([k, v]) => (
                            <option key={k} value={k}>
                              {v}
                            </option>
                          ))}
                        </Select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setStep("upload")}>
                Voltar
              </Button>
              <Button onClick={onContinueToReview}>Revisar dados</Button>
            </div>
          </div>
        )}

        {step === "review" && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-4 text-fluid-sm">
              <Stat label="Válidas" value={validCount} tone="ok" />
              <Stat label="Inválidas" value={invalidCount} tone={invalidCount > 0 ? "warn" : "muted"} />
            </div>
            {invalidCount > 0 && (
              <div className="max-h-40 overflow-y-auto rounded-md border-l-4 border-warning bg-warning/10 p-3 text-fluid-sm">
                <strong>Linhas que serão ignoradas:</strong>
                <ul className="mt-1 list-disc pl-5">
                  {results
                    .filter((r) => !r.ok)
                    .slice(0, 20)
                    .map((r, i) => (
                      <li key={i}>{(r as Extract<RowResult, { ok: false }>).error}</li>
                    ))}
                </ul>
              </div>
            )}
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setStep("mapping")}>
                Voltar
              </Button>
              <Button onClick={() => mutation.mutate()} disabled={validCount === 0 || mutation.isPending}>
                {mutation.isPending ? "Gravando…" : `Gravar ${validCount} veículo(s)`}
              </Button>
            </div>
          </div>
        )}

        {step === "done" && (
          <div className="space-y-4">
            <p className="text-fluid-base">Importação concluída com sucesso.</p>
            <div className="flex justify-end">
              <Button onClick={() => onOpenChange(false)}>Fechar</Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Stat({ label, value, tone }: { label: string; value: number; tone: "ok" | "warn" | "muted" }) {
  const cls =
    tone === "ok"
      ? "bg-success/10 text-success-foreground border-success/30"
      : tone === "warn"
        ? "bg-warning/10 text-warning-foreground border-warning/30"
        : "bg-muted text-muted-foreground border-border";
  return (
    <div className={`rounded-md border px-3 py-2 ${cls}`}>
      <div className="text-xs uppercase tracking-wide">{label}</div>
      <div className="font-display text-fluid-xl font-bold">{value}</div>
    </div>
  );
}
