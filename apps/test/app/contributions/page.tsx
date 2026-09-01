import { DocShell } from "@/components/docs/doc-shell"
import { resolveDoc } from "@/lib/docs"

/** Pagina singola: l'unico .mdx senza slug, importato direttamente. */
const load = () => resolveDoc(() => import("@/content/contributions.mdx"))

export async function generateMetadata() {
  const doc = await load()
  return {
    title: doc?.meta?.title ?? "Contributions",
    description: doc?.meta?.description,
  }
}

export default async function Page() {
  const doc = await load()
  const Content = doc?.default

  return (
    <DocShell
      title={doc?.meta?.title ?? "Contributions"}
      description={doc?.meta?.description}
    >
      {Content ? <Content /> : null}
    </DocShell>
  )
}
