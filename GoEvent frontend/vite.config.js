import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" makes the build work from any sub-path (e.g. GitHub Pages /GoEvent/)
export default defineConfig({
  base: "./",
  plugins: [react()],
  server: { port: 3000 },
  build: { outDir: "build" },
});
