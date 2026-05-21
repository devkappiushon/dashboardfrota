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
const SettingsPage = lazy(() =>
  import("@/features/settings/SettingsPage").then((m) => ({ default: m.SettingsPage })),
);

const Fallback = () => (
  <div className="grid min-h-[50vh] place-items-center text-fluid-sm text-muted-foreground">
    Carregando…
  </div>
);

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
        <Route
          path="/"
          element={
            <Suspense fallback={<Fallback />}>
              <DashboardHomePage />
            </Suspense>
          }
        />
        <Route
          path="/veiculos"
          element={
            <Suspense fallback={<Fallback />}>
              <VehiclesListPage />
            </Suspense>
          }
        />
        <Route
          path="/veiculos/novo"
          element={
            <Suspense fallback={<Fallback />}>
              <VehicleForm />
            </Suspense>
          }
        />
        <Route
          path="/veiculos/:id"
          element={
            <Suspense fallback={<Fallback />}>
              <VehicleDetailPage />
            </Suspense>
          }
        />
        <Route
          path="/checkbits"
          element={
            <Suspense fallback={<Fallback />}>
              <CheckbitsTodayPage />
            </Suspense>
          }
        />
        <Route
          path="/config"
          element={
            <Suspense fallback={<Fallback />}>
              <SettingsPage />
            </Suspense>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
