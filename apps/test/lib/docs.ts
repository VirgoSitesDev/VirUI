import type * as React from "react"

/**
 * Contratto di un file di documentazione.
 *
 * Ogni `.mdx` sotto `content/` esporta, oltre al contenuto, un `meta` con
 * titolo e descrizione: li usano l'intestazione della pagina e i tag <head>,
 * così il titolo non è duplicato tra il markdown e la route.
 *
 * ```mdx
 * export const meta = { title: "Button", description: "..." }
 * ```
 */
export type DocMeta = {
  title?: string
  description?: string
}

export type DocModule = {
  default: React.ComponentType
  meta?: DocMeta
}

/**
 * Gli import dinamici di MDX vivono nelle singole route (il bundler deve poter
 * vedere il pattern del path per costruire il contesto), quindi qui c'è solo il
 * casting: `@types/mdx` dichiara il default export ma non il nostro `meta`.
 */
export async function resolveDoc(
  load: () => Promise<unknown>
): Promise<DocModule | null> {
  try {
    return (await load()) as DocModule
  } catch {
    // Nessun .mdx per questo slug: la voce esiste nel pacchetto ma la pagina
    // non è ancora scritta, e la route lo dice invece di rompersi.
    return null
  }
}
