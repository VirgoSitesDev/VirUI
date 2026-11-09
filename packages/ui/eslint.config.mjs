import js from "@eslint/js";
import tseslint from "typescript-eslint";
import reactPlugin from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";

/** @type {import("eslint").Linter.Config[]} */
export default [
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    plugins: {
      react: reactPlugin,
      "react-hooks": reactHooks,
    },
    rules: {
      // Solo le due regole classiche (hooks chiamati correttamente + deps
      // dichiarate). Il resto di `recommended` in v7 sono le regole di
      // readiness per React Compiler (refs, set-state-in-effect, ...), che
      // qui flaggano pattern deliberati (es. ref letti in render per evitare
      // un render extra) - questo package non usa il Compiler.
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "warn",
      "react/react-in-jsx-scope": "off",
    },
    settings: {
      react: { version: "detect" },
    },
  },
  {
    ignores: [
      "dist/**",
      "node_modules/**",
      ".next/**",
      ".turbo/**",
      // Codice vendorizzato (react-day-picker, @date-fns/tz): di terzi, non
      // segue le regole di questo package e va tenuto identico all'upstream.
      "src/vendor/**",
    ],
  },
];
