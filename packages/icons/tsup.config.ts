import { defineConfig } from "tsup";

export default defineConfig((options) => ({
  entryPoints: ["src/icon.tsx", "src/file-icon.tsx"],
  format: ["cjs", "esm"],
  dts: true,
  external: ["react"],
  ...options,
}));
