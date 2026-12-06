import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5173 },
  // One self-contained bundle (React + framer-motion + icons) so the prototype runs offline in a classroom.
  build: { chunkSizeWarningLimit: 800 },
});
