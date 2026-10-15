/**
 * @copyright (c) 2026 VIRGO Srl. All rights reserved.
 *
 * This source code is proprietary and confidential.
 * Unauthorized copying, distribution, modification, or use of this
 * file, via any medium, is strictly prohibited without the express
 * written permission of VIRGO Srl.
 */

/**
 * @review - 2026-07-22
 * Risoluzione del TIPO di un file da mostrare in preview. Modulo puro (nessun
 * import, nessun DOM): è la sola fonte di verità su "cosa so renderizzare",
 * così aggiungere un formato significa toccare una mappa qui e registrare un
 * viewer in components/viewers/file-view.tsx - non sparpagliare `if` nella UI.
 *
 * L'ordine di risoluzione è: URL Google Workspace -> mimeType dichiarato ->
 * estensione (dal titolo, poi dal path). Il Google embed viene PRIMA perché un
 * documento Drive non ha byte scaricabili same-origin: l'unico rendering
 * possibile è l'iframe ufficiale, e vale anche quando il mimeType dice "docx".
 *
 * Sicurezza:
 * - `googleEmbedUrl` NON propaga l'URL memorizzato dentro l'iframe: estrae il
 *   solo file id (allowlist di host + regex sull'id) e RICOSTRUISCE l'URL di
 *   embed. Un fileUrl manipolato non può quindi diventare un src arbitrario.
 * - SVG è deliberatamente "unsupported": è un documento attivo (script, foreign
 *   object), non un'immagine, e non è tra i formati richiesti.
 *
 * @review - 2026-07-30
 * `FileKind`, `PreviewSource` e `ResolvedPreview` sono nel file unico dei tipi
 * (lib/types.ts); qui resta solo la logica di risoluzione.
 *
 * @review - 2026-10-15
 * Modulo spostato da `packages/ui/src/lib/file-kind.ts` a questo pacchetto:
 * `packages/icons/src/file-icon.tsx` lo importava con un percorso relativo
 * fuori pacchetto, nel verso opposto alla dipendenza dichiarata (UI -> icone).
 * Il modulo è puro (nessun import di valori, nessun DOM), quindi lo
 * spostamento è privo di effetti; la UI lo riesporta da `lib/file-kind.ts`
 * per retrocompatibilità.
 */

import type { FileKind, PreviewSource, ResolvedPreview } from "./types"

/**
 * Host di cui accettiamo di costruire un embed. Qualsiasi altro dominio non
 * finisce mai in un iframe: al massimo diventa un link "apri il file".
 */
const GOOGLE_EMBED_HOSTS = new Set(["docs.google.com", "drive.google.com"])

/** App Google con viewer /preview: Forms è escluso (usa /viewform, non richiesto). */
const GOOGLE_APPS = new Set(["document", "spreadsheets", "presentation"])

/** Gli id Drive sono base64url; il minimo di 8 caratteri scarta segmenti come "e" di /d/e/<id>/pub. */
const GOOGLE_FILE_ID = /^[A-Za-z0-9_-]{8,256}$/

const MIME_KINDS: Record<string, FileKind> = {
  "application/pdf": "pdf",

  "image/png": "image",
  "image/jpeg": "image",
  "image/jpg": "image",
  "image/webp": "image",
  "image/gif": "image",
  "image/avif": "image",
  "image/bmp": "image",
  // Vedi nota di sicurezza in testa: l'SVG non passa dal viewer immagini.
  "image/svg+xml": "unsupported",

  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  // .doc legacy (BIFF): nessun renderer client-side, resta il download.
  "application/msword": "unsupported",

  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "sheet",
  "application/vnd.ms-excel": "sheet",
  "application/vnd.ms-excel.sheet.macroenabled.12": "sheet",
  "application/vnd.oasis.opendocument.spreadsheet": "sheet",
  "text/csv": "sheet",
  "text/tab-separated-values": "sheet",

  "application/vnd.openxmlformats-officedocument.presentationml.presentation": "slides",
  "application/vnd.ms-powerpoint": "unsupported",

  "text/markdown": "markdown",
  "text/x-markdown": "markdown",

  "text/plain": "text",
  "text/xml": "text",
  "application/xml": "text",
  "application/json": "text",
  "text/yaml": "text",
  "application/yaml": "text",
}

const EXTENSION_KINDS: Record<string, FileKind> = {
  pdf: "pdf",

  png: "image",
  jpg: "image",
  jpeg: "image",
  webp: "image",
  gif: "image",
  avif: "image",
  bmp: "image",
  svg: "unsupported",

  docx: "docx",
  doc: "unsupported",

  xlsx: "sheet",
  xlsm: "sheet",
  xls: "sheet",
  ods: "sheet",
  csv: "sheet",
  tsv: "sheet",

  pptx: "slides",
  ppt: "unsupported",

  md: "markdown",
  markdown: "markdown",

  txt: "text",
  log: "text",
  json: "text",
  xml: "text",
  yaml: "text",
  yml: "text",
  ini: "text",
}

/**
 * Ricostruisce l'URL di anteprima ufficiale di un documento Google a partire da
 * un link Drive/Docs. Ritorna null (-> nessun embed) se l'host non è in
 * allowlist, se lo schema non è https o se non si riconosce un file id valido.
 */
export function googleEmbedUrl(rawUrl: string): string | null {
  let parsed: URL
  try {
    parsed = new URL(rawUrl)
  } catch {
    return null // URL relativo o malformato: non è un documento Google
  }

  if (parsed.protocol !== "https:") return null
  if (!GOOGLE_EMBED_HOSTS.has(parsed.hostname)) return null

  const segments = parsed.pathname.split("/").filter(Boolean)

  // https://docs.google.com/<app>/d/<id>/edit -> .../preview
  const [app, marker, id] = segments
  if (app && GOOGLE_APPS.has(app) && marker === "d" && id && GOOGLE_FILE_ID.test(id)) {
    return `https://docs.google.com/${app}/d/${id}/preview`
  }

  // https://drive.google.com/file/d/<id>/view -> .../preview
  if (app === "file" && marker === "d" && id && GOOGLE_FILE_ID.test(id)) {
    return `https://drive.google.com/file/d/${id}/preview`
  }

  // https://drive.google.com/open?id=<id>
  if (app === "open") {
    const openId = parsed.searchParams.get("id")
    if (openId && GOOGLE_FILE_ID.test(openId)) {
      return `https://drive.google.com/file/d/${openId}/preview`
    }
  }

  return null
}

/** Estensione in minuscolo, senza punto, da un nome file o da un path. */
function extensionOf(value: string | undefined): string | undefined {
  if (!value) return undefined
  const match = /\.([A-Za-z0-9]{1,8})$/.exec(value)
  return match?.[1]?.toLowerCase()
}

/** Il mimeType può arrivare con i parametri (`text/plain; charset=utf-8`). */
function normalizeMime(mimeType: string | null | undefined): string | undefined {
  if (!mimeType) return undefined
  const bare = mimeType.split(";")[0]?.trim().toLowerCase()
  return bare || undefined
}

/**
 * @review - 2026-08-04
 * Tipo di un file dai soli METADATI (mimeType dichiarato, poi estensione del
 * nome). Estratto da resolvePreview, che ne era l'unico consumatore, perché
 * serve anche a scegliere l'ICONA di una riga: prima l'icona la decideva il
 * solo provider e ogni file senza provider - cioè tutto quello che sta nel
 * nostro bucket - ne riceveva una sbagliata.
 *
 * Niente URL fra i parametri: la parte che guarda l'URL (embed Google, path)
 * resta in resolvePreview, dove è il rendering a dipenderne. Un'icona non
 * cambia perché il file è su Drive.
 */
export function fileKindOf(meta: {
  title?: string
  mimeType?: string | null
}): FileKind | undefined {
  // Il Content-Type dichiarato dal server è più affidabile del nome file.
  const mime = normalizeMime(meta.mimeType)
  if (mime && MIME_KINDS[mime]) return MIME_KINDS[mime]

  const extension = extensionOf(meta.title)
  if (extension && EXTENSION_KINDS[extension]) return EXTENSION_KINDS[extension]

  return undefined
}

/**
 * Estensione dedotta dal PATH dell'URL, quando il titolo non ce l'ha. La base
 * serve solo a rendere parsabili gli URL relativi (es. `/api/files/<id>`).
 */
function urlExtension(url: string): string | undefined {
  try {
    return extensionOf(new URL(url, "https://preview.invalid").pathname)
  } catch {
    return undefined
  }
}

/**
 * @review - 2026-08-10
 * Etichetta breve del tipo di un file, per il badge dell'intestazione di
 * preview. Prima lì si stampava il `mimeType` grezzo, che è la scelta peggiore
 * su entrambi i fronti: quando manca - ed è il caso NORMALE, i riferimenti non
 * lo portano - il badge resta vuoto, e quando c'è è illeggibile
 * (`application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`).
 *
 * L'ordine è: estensione (dal titolo, poi dal path dell'URL) -> categoria
 * risolta. L'estensione viene prima perché è l'etichetta più precisa e più
 * corta possibile ("XLSX" dice più di "Foglio di calcolo"); la categoria copre
 * i file che un'estensione non ce l'hanno, cioè i documenti nativi Google e i
 * PDF dei preventivi, serviti da una route senza estensione nell'URL.
 */
const KIND_LABELS: Record<FileKind, string> = {
  pdf: "PDF",
  image: "Immagine",
  docx: "Documento",
  sheet: "Foglio di calcolo",
  slides: "Presentazione",
  markdown: "Markdown",
  text: "Testo",
  embed: "Documento Google",
  unsupported: "File",
}

export function fileTypeLabel(source: PreviewSource): string {
  const extension = extensionOf(source.title) ?? urlExtension(source.url)
  if (extension) return extension.toUpperCase()

  return KIND_LABELS[resolvePreview(source).kind]
}

/**
 * @review - 2026-08-10
 * Estensione canonica dei mimeType che conosciamo. Non è l'inverso di
 * MIME_KINDS - quella mappa porta a una CATEGORIA, e da "sheet" non si torna
 * indietro a xlsx piuttosto che a csv. Serve solo a dare un nome sensato al
 * file scaricato, quindi copre i tipi che sappiamo nominare e tace sugli altri.
 */
const MIME_EXTENSIONS: Record<string, string> = {
  "application/pdf": "pdf",

  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
  "image/bmp": "bmp",
  "image/svg+xml": "svg",

  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "application/msword": "doc",

  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
  "application/vnd.ms-excel": "xls",
  "application/vnd.ms-excel.sheet.macroenabled.12": "xlsm",
  "application/vnd.oasis.opendocument.spreadsheet": "ods",
  "text/csv": "csv",
  "text/tab-separated-values": "tsv",

  "application/vnd.openxmlformats-officedocument.presentationml.presentation": "pptx",
  "application/vnd.ms-powerpoint": "ppt",

  "text/markdown": "md",
  "text/x-markdown": "md",

  "text/plain": "txt",
  "text/xml": "xml",
  "application/xml": "xml",
  "application/json": "json",
  "text/yaml": "yaml",
  "application/yaml": "yaml",
}

/**
 * @review - 2026-08-10
 * Nome con cui salvare il file scaricato dalla preview.
 *
 * Il titolo da solo non basta: i preventivi si chiamano "Preventivo Mario
 * Rossi - 10/08/2026" e vivono su una route senza estensione nell'URL, quindi
 * il file finirebbe sul disco senza estensione e il sistema operativo non
 * saprebbe con che cosa aprirlo. Quando il titolo un'estensione non ce l'ha, la
 * si aggiunge da mimeType o dal path dell'URL.
 */
export function downloadName(source: PreviewSource): string {
  const title = source.title?.trim() || "documento"
  if (extensionOf(title)) return title

  const mime = normalizeMime(source.mimeType)
  const extension = (mime ? MIME_EXTENSIONS[mime] : undefined) ?? urlExtension(source.url)

  return extension ? `${title}.${extension}` : title
}

export function resolvePreview(source: PreviewSource): ResolvedPreview {
  // 1. Documenti Google: l'unico rendering possibile è l'embed ufficiale.
  const embedUrl = googleEmbedUrl(source.url)
  if (embedUrl) return { kind: "embed", embedUrl }

  // Il provider dice "documento Google" ma l'URL non è riconoscibile: senza un
  // id non si costruisce un embed sicuro, quindi resta il link al provider.
  const provider = source.provider ?? undefined
  if (provider && provider.startsWith("google") && provider !== "googleDrive") {
    return { kind: "unsupported" }
  }

  // 2. mimeType, poi estensione del titolo: la parte che non dipende dall'URL.
  const byMeta = fileKindOf(source)
  if (byMeta) return { kind: byMeta, extension: extensionOf(source.title) }

  // 3. Estensione dal path dell'URL, ultima risorsa quando il titolo non ce l'ha.
  const extension = urlExtension(source.url)
  if (extension && EXTENSION_KINDS[extension])
    return { kind: EXTENSION_KINDS[extension], extension }

  return { kind: "unsupported", extension: extensionOf(source.title) ?? extension }
}
