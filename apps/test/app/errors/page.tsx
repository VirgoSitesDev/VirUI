import Link from "next/link"

import { DocShell, MissingDoc } from "@/components/docs/doc-shell"
import { resolveDoc } from "@/lib/docs"
import {
  ERROR_CATEGORIES,
  errorCodesIn,
  type ErrorCategory,
} from "@virgositesdev/design-rules"

/**
 * L'indice della sezione errori: il contenuto sta in
 * `content/errors/overview.mdx` (modificabile come tutte le pagine di docs),
 * mentre le pagine di categoria (`[category]`) sono generate dal registry e
 * non hanno .mdx.
 */
const load = () => resolveDoc(() => import("@/content/errors/overview.mdx"))

export async function generateMetadata() {
  const doc = await load()
  return {
    title: doc?.meta?.title ?? "Errors",
    description: doc?.meta?.description,
  }
}

export default async function Page() {
  const doc = await load()
  const Content = doc?.default

  return (
    <DocShell
      title={doc?.meta?.title ?? "Errors"}
      description={doc?.meta?.description}
      source="packages/design-rules/src/codes.ts"
    >
      {Content ? (
        <>
          <Content />
          <section aria-labelledby="error-categories" className="mt-10">
            <h2 id="error-categories" className="text-lg font-semibold">
              Categorie
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {(Object.keys(ERROR_CATEGORIES) as ErrorCategory[]).map(
                (category) => {
                  const meta = ERROR_CATEGORIES[category]
                  const count = errorCodesIn(category).length
                  return (
                    <Link
                      key={category}
                      href={`/errors/${category}`}
                      className="rounded-xl border p-4 transition-colors hover:bg-muted/50"
                    >
                      <p className="font-mono text-sm font-semibold">
                        {category}
                        <span className="ml-2 font-sans text-sm font-medium">
                          {meta.title}
                        </span>
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {meta.description}
                      </p>
                      <p className="mt-2 text-xs text-muted-foreground">
                        {count === 0
                          ? "Nessun codice registrato"
                          : count === 1
                            ? "1 codice registrato"
                            : `${count} codici registrati`}
                      </p>
                    </Link>
                  )
                },
              )}
            </div>
          </section>
        </>
      ) : (
        <MissingDoc path="apps/test/content/errors/overview.mdx" />
      )}
    </DocShell>
  )
}
