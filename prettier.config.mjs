/**
 * @review - 2026-09-22
 * Configurazione Prettier del monorepo, allineata a quella di Wezy
 * (prettier.config.mjs): i due workspace condividono lo stesso set di
 * componenti, quindi il codice portato da uno all'altro non deve passare per
 * una ri-formattazione ogni volta che cambia reparto.
 *
 * Prima non esisteva alcun file di config alla radice: l'estensione di VS Code
 * segnalava nel log il fallback alle impostazioni globali dell'editor, diverse
 * da macchina a macchina. Da qui l'impressione che "non funzionasse": in
 * realtà riformattava tutto in uno stile estraneo.
 *
 * I valori sono quelli di Wezy e producono uno stile unico sui due repo.
 * La prima `pnpm format` dopo questa config normalizzerà anche i residui
 * di stile (punti e virgola, indentazione) rimasti nel packages/ui dal
 * porting: una tantum, il diff è atteso.
 *
 * Formato .mjs (e non .prettierrc) proprio per poter tenere questo commento:
 * JSON non ammette commenti.
 */

/** @type {import("prettier").Config} */
export default {
  semi: false,
  singleQuote: false,
  printWidth: 100,
  tabWidth: 2,
  trailingComma: "all",
  arrowParens: "always",
  endOfLine: "lf",
}