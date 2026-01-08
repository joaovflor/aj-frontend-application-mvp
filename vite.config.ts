import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    proxy: {
      "/api": {
        target: process.env.VITE_API_BASE_URL || "https://pqh3lpdcsk.execute-api.us-east-2.amazonaws.com",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
      "/auth": {
        target: process.env.VITE_API_BASE_URL || "https://pqh3lpdcsk.execute-api.us-east-2.amazonaws.com",
        changeOrigin: true,
      },
      "/users": {
        target: process.env.VITE_API_BASE_URL || "https://pqh3lpdcsk.execute-api.us-east-2.amazonaws.com",
        changeOrigin: true,
      },
      "/files": {
        target: process.env.VITE_API_BASE_URL || "https://pqh3lpdcsk.execute-api.us-east-2.amazonaws.com",
        changeOrigin: true,
      },
      "/processes": {
        target: process.env.VITE_API_BASE_URL || "https://pqh3lpdcsk.execute-api.us-east-2.amazonaws.com",
        changeOrigin: true,
      },
      "/companies": {
        target: process.env.VITE_API_BASE_URL || "https://pqh3lpdcsk.execute-api.us-east-2.amazonaws.com",
        changeOrigin: true,
      },
    },
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
