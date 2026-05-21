import * as React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Upload, Plus, Search } from "lucide-react";
import { listVehicles } from "./api";
import { StatusBadge, ComplianceDots } from "./VehicleStatusBadges";
import { ImportSheetDialog } from "./ImportSheetDialog";
import { useAuth } from "@/features/auth/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { formatBRL } from "@/lib/utils";

export function VehiclesListPage() {
  const { isAdmin } = useAuth();
  const [search, setSearch] = React.useState("");
  const [importOpen, setImportOpen] = React.useState(false);

  const { data: vehicles, isLoading } = useQuery({
    queryKey: ["vehicles"],
    queryFn: listVehicles,
  });

  const filtered = React.useMemo(() => {
    if (!vehicles) return [];
    const term = search.trim().toLowerCase();
    if (!term) return vehicles;
    return vehicles.filter((v) =>
      [v.placa, v.modelo, v.versao, v.centro_custo, v.dono].some((f) =>
        (f ?? "").toLowerCase().includes(term),
      ),
    );
  }, [vehicles, search]);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-fluid-2xl font-bold">Frota</h1>
          <p className="text-fluid-sm text-muted-foreground">
            {vehicles?.length ?? 0} veículo{(vehicles?.length ?? 0) === 1 ? "" : "s"}
          </p>
        </div>
        {isAdmin && (
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setImportOpen(true)}>
              <Upload className="h-4 w-4" />
              Importar planilha
            </Button>
            <Button asChild>
              <Link to="/veiculos/novo">
                <Plus className="h-4 w-4" />
                Novo
              </Link>
            </Button>
          </div>
        )}
      </header>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Buscar por placa, modelo, centro de custo…"
          className="pl-9"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-fluid-sm">
            <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Placa</th>
                <th className="px-4 py-3">Modelo</th>
                <th className="px-4 py-3">Ano</th>
                <th className="px-4 py-3">Centro de custo</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Conformidade</th>
                <th className="px-4 py-3 text-right">FIPE</th>
              </tr>
            </thead>
            <tbody>
              {isLoading && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-muted-foreground">
                    Carregando…
                  </td>
                </tr>
              )}
              {!isLoading && filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-muted-foreground">
                    Nenhum veículo encontrado.{" "}
                    {isAdmin && (
                      <button
                        type="button"
                        className="text-primary underline-offset-2 hover:underline"
                        onClick={() => setImportOpen(true)}
                      >
                        Importar planilha
                      </button>
                    )}
                  </td>
                </tr>
              )}
              {filtered.map((v) => (
                <tr key={v.id} className="border-t hover:bg-muted/40">
                  <td className="px-4 py-3 font-mono font-medium">
                    <Link to={`/veiculos/${v.id}`} className="hover:underline">
                      {v.placa}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{v.modelo ?? "—"}</div>
                    <div className="text-xs text-muted-foreground">{v.versao ?? ""}</div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {v.ano_fab ?? "—"}/{v.ano_mod ?? "—"}
                  </td>
                  <td className="px-4 py-3">{v.centro_custo ?? "—"}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={v.status} />
                  </td>
                  <td className="px-4 py-3">
                    <ComplianceDots compliance={v.compliance} />
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">{formatBRL(v.valor_fipe)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <ImportSheetDialog open={importOpen} onOpenChange={setImportOpen} />
    </div>
  );
}
