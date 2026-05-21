import { NavLink, Outlet } from "react-router-dom";
import {
  Truck,
  LayoutDashboard,
  ClipboardCheck,
  Settings,
  LogOut,
  Wrench,
  Fuel,
  Radio,
  FileBarChart,
} from "lucide-react";
import { useAuth } from "@/features/auth/useAuth";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type NavItem = {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  end?: boolean;
};

const NAV: NavItem[] = [
  { to: "/", label: "Início", icon: LayoutDashboard, end: true },
  { to: "/veiculos", label: "Frota", icon: Truck },
  { to: "/manutencao", label: "Manutenção", icon: Wrench },
  { to: "/checkbits", label: "Checkbits", icon: ClipboardCheck },
  { to: "/combustivel", label: "Combustível", icon: Fuel },
  { to: "/telemetria", label: "Telemetria", icon: Radio },
  { to: "/relatorios", label: "Relatórios", icon: FileBarChart },
  { to: "/config", label: "Configurações", icon: Settings },
];

export function AppShell() {
  const { profile, user, signOut } = useAuth();
  const displayName = profile?.full_name || user?.email || "—";

  return (
    <div className="flex min-h-screen bg-muted/30">
      {/* Sidebar */}
      <aside className="hidden w-60 shrink-0 border-r bg-card md:flex md:flex-col">
        <div className="px-6 py-5">
          <h1 className="font-display text-fluid-lg font-bold leading-tight">Frota</h1>
          <p className="text-xs text-muted-foreground">Painel de controle</p>
        </div>
        <nav className="flex-1 space-y-1 px-3">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-md px-3 py-2 text-fluid-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                )
              }
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t p-4 text-xs text-muted-foreground">
          <p className="truncate font-medium text-foreground">{displayName}</p>
          <p className="truncate">{profile?.role === "admin" ? "Administrador" : "Visualizador"}</p>
          <Button
            variant="ghost"
            size="sm"
            className="mt-2 w-full justify-start gap-2"
            onClick={() => signOut()}
          >
            <LogOut className="h-4 w-4" />
            Sair
          </Button>
        </div>
      </aside>

      {/* Mobile topbar */}
      <div className="flex w-full flex-col">
        <header className="flex h-14 items-center justify-between border-b bg-card px-4 md:hidden">
          <h1 className="font-display text-fluid-lg font-bold">Frota</h1>
          <Button variant="ghost" size="sm" onClick={() => signOut()}>
            Sair
          </Button>
        </header>
        <nav className="flex gap-1 overflow-x-auto border-b bg-card px-2 py-2 md:hidden">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1.5 text-fluid-xs font-medium",
                  isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground",
                )
              }
            >
              <item.icon className="h-3.5 w-3.5" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <main className="flex-1 px-4 py-6 md:px-8 md:py-8">
          <Outlet />
        </main>

        <footer className="border-t bg-card px-4 py-3 text-center text-xs text-muted-foreground">
          feito por{" "}
          <a
            href="https://montesouza.dev"
            className="underline-offset-2 hover:underline"
            target="_blank"
            rel="noreferrer"
          >
            montesouza.dev
          </a>
        </footer>
      </div>
    </div>
  );
}
