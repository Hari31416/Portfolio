import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// base "./" because the page is served from /<slug>/, not the domain root.
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
});
