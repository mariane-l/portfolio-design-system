import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

// Le build produit un seul index.html autonome (publiable tel quel).
export default defineConfig({
  plugins: [react(), viteSingleFile()],
});
