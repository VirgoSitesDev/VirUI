import { defineConfig } from "tsup";

export default defineConfig((options) => ({
  // Anche i `.ts`: `catalog.ts` non disegna icone ma le classifica, ed è
  // importato dai consumatori come gli altri moduli del pacchetto.
  entryPoints: ["src/*.tsx", "src/*.ts"],
  format: ["cjs", "esm"],
  dts: true,
  external: ["react"],
  ...options,
}));
