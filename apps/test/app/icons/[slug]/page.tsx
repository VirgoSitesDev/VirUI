import { notFound } from "next/navigation"

import {
  ICON_CATEGORIES,
  type IconCategory,
} from "@virgositesdev/icons/catalog"

import { DocShell } from "@/components/docs/doc-shell"
import { IconGrid } from "@/components/docs/icon-grid"
import { resolveDoc } from "@/lib/docs"

/**
 * Una pagina per GRUPPO d'icone (gui, branding, misc), non una per icona.
 *
 * Le icone di un gruppo si usano tutte allo stesso modo: stesse misure, stesse
 * regole di colore, stesso import. Una pagina per icona ripeteva quella
 * spiegazione decine di volte e costringeva a conoscere già il nome per
 * arrivarci - mentre un'icona la si cerca guardandola. Qui si scorre la
 * griglia, si legge il nome sotto quella giusta, e le regole d'uso stanno
 * scritte una volta sola in cima.
 *
 * Il testo della pagina è un .mdx per gruppo (`content/icons/<gruppo>.mdx`); la
 * griglia la mette la route, così una nuova icona compare senza toccare nulla.
 */
const CATEGORIES = Object.keys(ICON_CATEGORIES) as IconCategory[]

export function generateStaticParams() {
  return CATEGORIES.map((slug) => ({ slug }))
}

export const dynamicParams = false

export async function generateMetadata({ params }: PageProps<"/icons/[slug]">) {
  const { slug } = await params
  return { title: ICON_CATEGORIES[slug as IconCategory]?.label ?? "Icons" }
}

export default async function Page({ params }: PageProps<"/icons/[slug]">) {
  const { slug } = await params
  const category = CATEGORIES.find((entry) => entry === slug)
  if (!category) notFound()

  const doc = await resolveDoc(() => import(`@/content/icons/${category}.mdx`))
  const Content = doc?.default

  return (
    <DocShell
      title={doc?.meta?.title ?? ICON_CATEGORIES[category].label}
      description={
        doc?.meta?.description ?? ICON_CATEGORIES[category].description
      }
      source="packages/icons/src/icon.tsx"
    >
      {Content ? <Content /> : null}
      <IconGrid category={category} />
    </DocShell>
  )
}
