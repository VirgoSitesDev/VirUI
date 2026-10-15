/**
 * @copyright (c) 2026 VIRGO Srl. All rights reserved.
 *
 * This source code is proprietary and confidential.
 * Unauthorized copying, distribution, modification, or use of this
 * file, via any medium, is strictly prohibited without the express
 * written permission of VIRGO Srl.
 *
 * @author @Riky04-theSwagOne
 */

/**
 * @review - 2026-10-15
 * Fonte di verità dei tipi del pacchetto icone. `IconDirection` e `WezyIcon`
 * erano definiti in `packages/ui/src/lib/types.ts` e importati qui con un
 * percorso relativo (`../../ui/src/lib/types`) che scavalcava il confine di
 * pacchetto: la dipendenza dichiarata è UI -> icone
 * (`@virgositesdev/ui` dipende da `@virgositesdev/icons`), quindi il verso
 * dell'import era invertito e il tarball pubblicato delle icone non avrebbe
 * avuto quel file. Ora vivono qui; la UI li riesporta da `lib/types.ts` per
 * retrocompatibilità.
 */

/**
 * Icon orientation. Used for icons that require an orientation (e.g. Arrow).
 * Includes:
 * * `r` - *right*
 * * `tr` - *top-right*
 * * `t` - *top*
 * * `tl` - *top-left*
 * * `l` - *left*
 * * `br` - *bottom-right*
 * * `b` - *bottom*
 * * `bl` - *bottom-left*
 * * `center` - *center*
 */
export enum IconDirection {
  r,
  tr,
  t,
  tl,
  l,
  br,
  b,
  bl,
  center,
}

/**
 * Variante cromatica del logo Wezy (colore pieno o grigio, su fondo chiaro
 * o scuro).
 */
export enum WezyIcon {
  default,
  defaultLight,
  gray,
  grayLight,
}

// ==============================================================
// ============================ FILE ============================
// ==============================================================

/**
 * @review - 2026-10-15
 * Anche questi tipi vivevano in `packages/ui/src/lib/types.ts` e sono stati
 * spostati qui per lo stesso motivo delle enum sopra: servono a
 * `file-icon.tsx` (questo pacchetto) per scegliere l'icona di un file, quindi
 * la fonte di verità appartiene alle icone. La UI li riesporta per
 * retrocompatibilità.
 */

/**
 * Servizio che ospita un file, per scegliere l'icona da mostrare accanto al
 * titolo. Rispecchia l'enum FileProvider di schema.prisma.
 */
export enum FileProviderEnum {
  googleDrive,
  googleDocs,
  googleSheets,
  googleSlides,
  googleForms,
  dropbox,
  oneDrive,
  /**
   * @review - 2026-07-09
   * File generati internamente da Wezy (per ora i PDF dei preventivi):
   * non hanno un provider esterno, servono per i riferimenti della
   * conversazione e per la preview.
   */
  pdf,
}

/**
 * Wrapper minimo per un valore di FileProviderEnum, dove serve passarlo come
 * proprietà di un oggetto.
 */
export type FileProvider = {
  provider: FileProviderEnum
}

/**
 * Categoria di file che la preview sa renderizzare: decide quale viewer
 * montare. "unsupported" è la categoria esplicita per cui resta solo il
 * download.
 */
export type FileKind =
  "pdf" | "image" | "docx" | "sheet" | "slides" | "markdown" | "text" | "embed" | "unsupported"

/**
 * Contratto minimo che la risoluzione del tipo conosce di un file (URL più i
 * suggerimenti opzionali mimeType/provider). Sottoinsieme di PreviewFile.
 */
export type PreviewSource = {
  url: string
  title?: string
  /** Content-Type dichiarato dal server, quando disponibile. */
  mimeType?: string | null
  /** Valore dell'enum Prisma FileProvider, come stringa (la UI non importa il client Prisma). */
  provider?: string | null
}

/**
 * Esito della risoluzione del tipo di un file: la categoria scelta, l'URL di
 * embed ricostruito (solo per i documenti Google) e l'estensione normalizzata.
 */
export type ResolvedPreview = {
  kind: FileKind
  /** Valorizzato solo per kind "embed": URL ricostruito, sicuro come src dell'iframe. */
  embedUrl?: string
  /** Estensione normalizzata senza punto, quando deducibile. */
  extension?: string
}
