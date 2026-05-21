import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    port: 5173,
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: "react-vendor", test: /node_modules\/(react|react-dom|react-router|react-router-dom|@remix-run)\// },
            { name: "data-vendor", test: /node_modules\/(@tanstack|@supabase)\// },
            { name: "xlsx-vendor", test: /node_modules\/xlsx\// },
          ],
        },
      },
    },
  },
});
