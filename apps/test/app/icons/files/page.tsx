import { DocShell, MissingDoc } from "@/components/docs/doc-shell"
import { resolveDoc } from "@/lib/docs"

/**
 * L'unica pagina della sezione icone che non è un gruppo del catalogo, e per
 * questo è una route sua invece di uno slug in più in `[slug]`: lì gli slug
 * sono le categorie di `packages/icons/src/catalog.ts` e la route ci appende la
 * griglia delle icone. Qui non c'è nessuna categoria e non c'è niente da
 * elencare — si documenta `file-icon.tsx`, che di icone non ne esporta: sceglie
 * quale mostrare. Un segmento statico vince sul dinamico, quindi le due
 * convivono senza che `[slug]` debba conoscere l'eccezione.
 */
export const metadata = {
  title: "file",
  description:
    "Come si sceglie l'icona di un file: vince il tipo, il provider è il fallback.",
}

export default async function Page() {
  const doc = await resolveDoc(() => import("@/content/icons/files.mdx"))
  const Content = doc?.default

  return (
    <DocShell
      title={doc?.meta?.title ?? "file"}
      description={doc?.meta?.description}
      source="packages/icons/src/file-icon.tsx"
    >
      {Content ? (
        <Content />
      ) : (
        <MissingDoc path="apps/test/content/icons/files.mdx" />
      )}
    </DocShell>
  )
}
