import { notFound } from "next/navigation"

import { DocShell, MissingDoc } from "@/components/docs/doc-shell"
import { resolveDoc } from "@/lib/docs"
import { getRegistry } from "@/lib/registry"
import { titleize } from "@/lib/text"

/** Gemella della route dei componenti, per `packages/ui/src/blocks`. */
export async function generateStaticParams() {
  const { blocks } = await getRegistry()
  return blocks.map((slug) => ({ slug }))
}

export const dynamicParams = false

const load = (slug: string) =>
  resolveDoc(() => import(`@/content/ui/blocks/${slug}.mdx`))

export async function generateMetadata({
  params,
}: PageProps<"/ui/blocks/[slug]">) {
  const { slug } = await params
  const doc = await load(slug)
  return {
    title: doc?.meta?.title ?? titleize(slug),
    description: doc?.meta?.description,
  }
}

export default async function Page({ params }: PageProps<"/ui/blocks/[slug]">) {
  const { slug } = await params
  const { blocks } = await getRegistry()
  if (!blocks.includes(slug)) notFound()

  const doc = await load(slug)
  const Content = doc?.default

  return (
    <DocShell
      title={doc?.meta?.title ?? titleize(slug)}
      description={doc?.meta?.description}
      source={`packages/ui/src/blocks/${slug}.tsx`}
    >
      {Content ? (
        <Content />
      ) : (
        <MissingDoc path={`apps/test/content/ui/blocks/${slug}.mdx`} />
      )}
    </DocShell>
  )
}
