import { notFound } from "next/navigation"

import { DocShell, MissingDoc } from "@/components/docs/doc-shell"
import { resolveDoc } from "@/lib/docs"
import { getRegistry } from "@/lib/registry"
import { titleize } from "@/lib/text"

/**
 * Una route per tutti i componenti di `packages/ui`: gli slug arrivano dal
 * registry (quindi dai file del pacchetto) e il contenuto da
 * `content/ui/components/<slug>.mdx`, se esiste.
 */
export async function generateStaticParams() {
  const { components } = await getRegistry()
  return components.map((slug) => ({ slug }))
}

export const dynamicParams = false

const load = (slug: string) =>
  resolveDoc(() => import(`@/content/ui/components/${slug}.mdx`))

export async function generateMetadata({
  params,
}: PageProps<"/ui/components/[slug]">) {
  const { slug } = await params
  const doc = await load(slug)
  return {
    title: doc?.meta?.title ?? titleize(slug),
    description: doc?.meta?.description,
  }
}

export default async function Page({ params }: PageProps<"/ui/components/[slug]">) {
  const { slug } = await params
  const { components } = await getRegistry()
  if (!components.includes(slug)) notFound()

  const doc = await load(slug)
  const Content = doc?.default

  return (
    <DocShell
      title={doc?.meta?.title ?? titleize(slug)}
      description={doc?.meta?.description}
      source={`packages/ui/src/components/${slug}.tsx`}
    >
      {Content ? (
        <Content />
      ) : (
        <MissingDoc path={`apps/test/content/ui/components/${slug}.mdx`} />
      )}
    </DocShell>
  )
}
