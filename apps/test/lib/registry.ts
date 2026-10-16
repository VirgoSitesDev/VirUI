import fs from "node:fs/promises"
import path from "node:path"
import { cache } from "react"

import {
  ICON_CATEGORIES,
  type IconCategory,
  iconCategory,
} from "@virgositesdev/icons/catalog"
import {
  ERROR_CATEGORIES,
  type ErrorCategory,
} from "@virgositesdev/design-rules"

import { kebab, titleize } from "@/lib/text"

/**
 * Inventario dei due pacchetti (`packages/icons`, `packages/ui`) letto dai
 * sorgenti invece che da una lista scritta a mano: una voce nuova compare
 * appena il file esiste, senza toccare la sidebar.
 *
 * La documentazione vera e propria sta in `content/**.mdx` (vedi lib/docs.ts):
 * qui si annota soltanto quali voci ce l'hanno già.
 */
export type NavItem = {
  title: string
  href?: string
  /** false = la voce esiste nel pacchetto ma non ha ancora una pagina .mdx */
  documented?: boolean
  items?: NavItem[]
}

export type IconEntry = {
  /** Nome del componente esportato, così com'è da importare. */
  name: string
  /** Segmento di URL (`CustomSendIcon` -> `custom-send-icon`). */
  slug: string
  /** Gruppo d'uso, dal catalogo del pacchetto icone. */
  category: IconCategory
}

export type Registry = {
  icons: IconEntry[]
  components: string[]
}

/**
 * `process.cwd()` è `apps/test` con `next dev`, ma non è garantito quando il
 * comando parte da turbo o dalla root: si risale finché non si trova il
 * marcatore del workspace pnpm.
 */
export const workspaceRoot = cache(async (): Promise<string> => {
  let dir = process.cwd()
  for (;;) {
    try {
      await fs.access(path.join(dir, "pnpm-workspace.yaml"))
      return dir
    } catch {
      const parent = path.dirname(dir)
      if (parent === dir) return process.cwd()
      dir = parent
    }
  }
})

/** I file di una cartella con una certa estensione, senza estensione e ordinati. */
async function filesIn(dir: string, extension: string): Promise<string[]> {
  let entries
  try {
    entries = await fs.readdir(dir, { withFileTypes: true })
  } catch {
    return []
  }
  return entries
    .filter(
      (entry) =>
        entry.isFile() &&
        entry.name.endsWith(extension) &&
        !entry.name.startsWith("_")
    )
    .map((entry) => entry.name.slice(0, -extension.length))
    .sort()
}

/**
 * `packages/icons` esporta molte icone da pochi file, quindi la voce di
 * navigazione è il componente esportato, non il file: si scandiscono i sorgenti
 * cercando le `export function` con iniziale maiuscola (le minuscole sono
 * helper come `fileIcon`, non icone).
 */
async function exportedIcons(dir: string): Promise<IconEntry[]> {
  const files = await filesIn(dir, ".tsx")
  const names = new Set<string>()
  for (const file of files) {
    const source = await fs.readFile(path.join(dir, `${file}.tsx`), "utf8")
    for (const match of source.matchAll(/^export\s+function\s+([A-Z]\w*)/gm)) {
      names.add(match[1])
    }
  }
  return [...names]
    .sort()
    .map((name) => ({
      name,
      slug: kebab(name),
      category: iconCategory(name),
    }))
}

export const getRegistry = cache(async (): Promise<Registry> => {
  const root = await workspaceRoot()
  const uiSrc = path.join(root, "packages", "ui", "src")

  const [icons, components] = await Promise.all([
    exportedIcons(path.join(root, "packages", "icons", "src")),
    filesIn(path.join(uiSrc, "components"), ".tsx"),
  ])

  return { icons, components }
})

/** Gli slug che hanno un .mdx in `content/<area>`. */
export const documentedSlugs = cache(
  async (area: string): Promise<Set<string>> =>
    new Set(await filesIn(path.join(process.cwd(), "content", area), ".mdx"))
)

export const getNavigation = cache(async (): Promise<NavItem[]> => {
  // Le icone non si leggono più qui: la sidebar ne elenca i tre GRUPPI, che
  // sono fissi, e a riempirli ci pensa la pagina di ciascuno.
  const { components } = await getRegistry()
  const componentDocs = await documentedSlugs("ui/components")

  return [
    { title: "Installation", href: "/", documented: true },
    { title: "Contributions", href: "/contributions", documented: true },
    { title: "Playground", href: "/playground", documented: true },
    {
      title: "icons",
      /**
       * Una voce per GRUPPO d'uso (gui / branding / misc), non una per icona:
       * la pagina del gruppo è un catalogo con tutte le sue icone, e le regole
       * d'uso - misure, colore, import - ci stanno scritte una volta sola.
       *
       * Elencare qui ogni singola icona faceva una sidebar lunga decine di
       * voci in cui si cerca per nome, ma un'icona la si cerca guardandola:
       * l'elenco per nome è proprio il modo in cui non la si trova.
       *
       * La classificazione arriva dal catalogo del pacchetto, non da una lista
       * tenuta qui: un'icona nuova entra nella sua pagina da sola.
       */
      items: [
        ...(Object.keys(ICON_CATEGORIES) as IconCategory[]).map(
          (category) => ({
            title: ICON_CATEGORIES[category].label,
            href: `/icons/${category}`,
            documented: true,
          })
        ),
        /**
         * Non è un gruppo del catalogo, ed è scritta a mano per questo:
         * `file-icon.tsx` non esporta icone, esporta la scelta di quale icona
         * spetti a un file. Sta comunque qui perché è dove la si cerca -
         * chi apre "icons" sta cercando l'icona di qualcosa.
         */
        { title: "file", href: "/icons/files", documented: true },
      ],
    },
    {
      title: "ui",
      items: [
        {
          title: "components",
          items: components.map((slug) => ({
            title: titleize(slug),
            href: `/ui/components/${slug}`,
            documented: componentDocs.has(slug),
          })),
        },
      ],
    },
    {
      title: "errors",
      /**
       * Una voce per CENTINAIA (`100`, `200`, ...), non una per codice: i
       * codici di una categoria si usano tutti allo stesso modo - stesso
       * formato, stesso comportamento warn/throw, stesso `ignoreWarnings` -
       * quindi la spiegazione sta scritta una volta sola in cima alla pagina e
       * sotto resta il catalogo dei codici (`201`, `202`, ...) con messaggio
       * ed esempio di output. Le categorie arrivano dal pacchetto
       * `@virgositesdev/design-rules`, non da una lista tenuta qui: un codice
       * nuovo si documenta da solo.
       */
      items: [
        { title: "Overview", href: "/errors", documented: true },
        ...(Object.keys(ERROR_CATEGORIES) as ErrorCategory[]).map(
          (category) => ({
            title: category,
            href: `/errors/${category}`,
            documented: true,
          })
        ),
      ],
    },
  ]
})
