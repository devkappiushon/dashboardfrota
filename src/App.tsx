import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { AppShell } from "@/components/AppShell";
import { ProtectedRoute } from "@/features/auth/ProtectedRoute";
import { LoginPage } from "@/features/auth/LoginPage";

const DashboardHomePage = lazy(() =>
  import("@/features/dashboard/DashboardHomePage").then((m) => ({ default: m.DashboardHomePage })),
);
const VehiclesListPage = lazy(() =>
  import("@/features/vehicles/VehiclesListPage").then((m) => ({ default: m.VehiclesListPage })),
);
const VehicleDetailPage = lazy(() =>
  import("@/features/vehicles/VehicleDetailPage").then((m) => ({ default: m.VehicleDetailPage })),
);
const VehicleForm = lazy(() =>
  import("@/features/vehicles/VehicleForm").then((m) => ({ default: m.VehicleForm })),
);
const CheckbitsTodayPage = lazy(() =>
  import("@/features/checkbits/CheckbitsTodayPage").then((m) => ({ default: m.CheckbitsTodayPage })),
);
const CheckbitsHistoryPage = lazy(() =>
  import("@/features/checkbits/CheckbitsHistoryPage").then((m) => ({
    default: m.CheckbitsHistoryPage,
  })),
);
const MaintenancePage = lazy(() =>
  import("@/features/maintenance/MaintenancePage").then((m) => ({ default: m.MaintenancePage })),
);
const FuelPage = lazy(() =>
  import("@/features/fuel/FuelPage").then((m) => ({ default: m.FuelPage })),
);
const TelemetryPage = lazy(() =>
  import("@/features/telemetry/TelemetryPage").then((m) => ({ default: m.TelemetryPage })),
);
const ReportsPage = lazy(() =>
  import("@/features/reports/ReportsPage").then((m) => ({ default: m.ReportsPage })),
);
const SettingsPage = lazy(() =>
  import("@/features/settings/SettingsPage").then((m) => ({ default: m.SettingsPage })),
);

const Fallback = () => (
  <div className="grid min-h-[50vh] place-items-center text-fluid-sm text-muted-foreground">
    Carregando…
  </div>
);

function Page({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<Fallback />}>{children}</Suspense>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <ProtectedRoute>
            <AppShell />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Page><DashboardHomePage /></Page>} />
        <Route path="/veiculos" element={<Page><VehiclesListPage /></Page>} />
        <Route path="/veiculos/novo" element={<Page><VehicleForm /></Page>} />
        <Route path="/veiculos/:id" element={<Page><VehicleDetailPage /></Page>} />
        <Route path="/veiculos/:id/editar" element={<Page><VehicleForm /></Page>} />
        <Route path="/manutencao" element={<Page><MaintenancePage /></Page>} />
        <Route path="/checkbits" element={<Page><CheckbitsTodayPage /></Page>} />
        <Route path="/checkbits/historico" element={<Page><CheckbitsHistoryPage /></Page>} />
        <Route path="/combustivel" element={<Page><FuelPage /></Page>} />
        <Route path="/telemetria" element={<Page><TelemetryPage /></Page>} />
        <Route path="/relatorios" element={<Page><ReportsPage /></Page>} />
        <Route path="/config" element={<Page><SettingsPage /></Page>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
