import { useQuery } from "@tanstack/react-query";
import { listCatalog } from "@/features/checkbits/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function SettingsPage() {
  const { data: catalog } = useQuery({ queryKey: ["checkbits-catalog"], queryFn: listCatalog });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-fluid-2xl font-bold">Configurações</h1>
        <p className="text-fluid-sm text-muted-foreground">
          Itens do checkbits e gerenciamento de usuários.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Itens do checkbits</CardTitle>
          <CardDescription>
            Cada item aparece no formulário de checklist (terça e quinta). Edição via Supabase por
            enquanto — coluna <code>checkbits_items_catalog</code>.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ol className="ml-5 list-decimal space-y-1 text-fluid-sm">
            {(catalog ?? []).map((it) => (
              <li key={it.id}>{it.label}</li>
            ))}
            {(catalog ?? []).length === 0 && (
              <li className="text-muted-foreground">Catálogo vazio — rode a migration 0002.</li>
            )}
          </ol>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Usuários</CardTitle>
          <CardDescription>
            Convites e definição de role (<code>admin</code> ou <code>viewer</code>) são feitos pelo
            painel do Supabase, em <strong>Authentication → Users</strong> e na tabela{" "}
            <code>profiles</code>.
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
