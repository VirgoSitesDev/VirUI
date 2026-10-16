import { notFound } from "next/navigation"

import {
  DESIGN_RULES,
  ERROR_CATEGORIES,
  errorCodesIn,
  formatDesignRule,
  type ErrorCategory,
} from "@virgositesdev/design-rules"

import { DocShell } from "@/components/docs/doc-shell"
import { CopyButton } from "@/components/docs/copy-button"

/**
 * Una pagina per CENTINAIA di codici (`100`, `200`, ...), non una per codice.
 *
 * Come per le icone (una pagina per gruppo, non per icona): i codici di una
 * categoria condividono formato, comportamento warn/throw ed escape hatch
 * `ignoreWarnings`, quindi la spiegazione sta scritta una volta sola in cima e
 * sotto resta il catalogo dei codici (`201`, `202`, ...) letto dal pacchetto
 * `@virgositesdev/design-rules` - un codice nuovo compare senza toccare nulla.
 */
const CATEGORIES = Object.keys(ERROR_CATEGORIES) as ErrorCategory[]

export function generateStaticParams() {
  return CATEGORIES.map((category) => ({ category }))
}

export const dynamicParams = false

export async function generateMetadata({
  params,
}: PageProps<"/errors/[category]">) {
  const { category } = await params
  const meta = ERROR_CATEGORIES[category as ErrorCategory]
  return {
    title: meta ? `${category} — ${meta.title}` : "Errors",
    description: meta?.description,
  }
}

export default async function Page({
  params,
}: PageProps<"/errors/[category]">) {
  const { category } = await params
  if (!CATEGORIES.includes(category as ErrorCategory)) notFound()
  const cat = category as ErrorCategory
  const meta = ERROR_CATEGORIES[cat]
  const codes = errorCodesIn(cat)

  return (
    <DocShell
      title={`${cat} — ${meta.title}`}
      description={meta.description}
      source="packages/design-rules/src/codes.ts"
    >
      <div className="mb-8 flex flex-col gap-3 text-sm leading-relaxed">
        <p>
          I codici sono <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">VIRGO-DS</code> più
          tre cifre: la centinaia è la categoria (questa pagina), le altre due
          identificano la regola dentro la categoria. Ogni regola ha anche uno
          CUID stabile — è quello che si passa nelle chiamate (
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
            {"warn({ id })"}
          </code>
          , copiabile da sotto) — mentre il codice resta ciò che si legge in
          console.
        </p>
        <p>
          In sviluppo e preview la violazione scrive un{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">console.warn</code>,
          in produzione lancia un{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">Error</code> e
          blocca la build: è voluto, il deploy è protetto contro i componenti
          usati male. Se la violazione è intenzionale, la prop{" "}
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">ignoreWarnings</code> sul
          componente la silenzia.
        </p>
      </div>

      {codes.length === 0 ? (
        <div className="rounded-xl border border-dashed p-8 text-center">
          <p className="text-sm font-medium">Nessun codice registrato</p>
          <p className="mt-2 text-sm text-muted-foreground">
            L&apos;intervallo è riservato: quando un componente solleverà un
            errore di questa categoria, il codice comparirà qui da solo.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          {codes.map((code) => {
            const rule = DESIGN_RULES[code]
            return (
              <section key={code} id={code} className="scroll-mt-20">
                <h2 className="font-mono text-base font-semibold">{code}</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {rule.message}
                </p>
                <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span className="font-medium">CUID</span>
                  <code className="rounded bg-muted px-1.5 py-0.5 font-mono">
                    {rule.cuid}
                  </code>
                  <CopyButton text={rule.cuid} label={`Copia CUID ${rule.cuid}`} />
                </p>
                <p className="mt-4 mb-2 text-sm font-medium">
                  Output in console
                </p>
                {/* L'esempio è calcolato dal registry, non scritto a mano:
                    è esattamente ciò che `generateWarnings` stampa. */}
                <pre className="overflow-x-auto rounded-lg border bg-muted/50 p-4 font-mono text-xs leading-relaxed">
                  {formatDesignRule(code)}
                </pre>
              </section>
            )
          })}
        </div>
      )}
    </DocShell>
  )
}
