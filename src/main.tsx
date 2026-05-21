import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/query";
import { AuthProvider } from "@/features/auth/useAuth";
import { Toaster } from "@/components/ui/toaster";
import App from "./App";
import "./styles/globals.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <Toaster>
          <AuthProvider>
            <App />
          </AuthProvider>
        </Toaster>
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>,
);
