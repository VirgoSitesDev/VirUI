import * as React from "react"

/** Intestazione e larghezza di lettura comuni a tutte le pagine di documentazione. */
export function DocShell({
  title,
  description,
  source,
  children,
}: {
  title: string
  description?: string
  /** Path del sorgente nel monorepo, mostrato sotto al titolo. */
  source?: string
  children: React.ReactNode
}) {
  return (
    <article className="mx-auto w-full max-w-3xl flex-1 px-8 py-10">
      <header className="mb-8 flex flex-col gap-2">
        <h1 className="text-3xl font-medium">{title}</h1>
        {description ? (
          <p className="text-sm text-muted-foreground">{description}</p>
        ) : null}
        {source ? (
          <p className="font-mono text-xs text-muted-foreground">{source}</p>
        ) : null}
      </header>
      {children}
    </article>
  )
}

/**
 * Cosa si vede quando un componente esiste nel pacchetto ma non ha ancora la
 * sua pagina: la sidebar lo elenca comunque (è lì che si vede cosa manca) e qui
 * si trova il path esatto del file da creare.
 */
export function MissingDoc({ path }: { path: string }) {
  return (
    <div className="rounded-xl border border-dashed p-8 text-center">
      <p className="text-sm font-medium">Documentazione da scrivere</p>
      <p className="mt-2 text-sm text-muted-foreground">
        Crea il file{" "}
        <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
          {path}
        </code>{" "}
        e questa pagina si popola da sola.
      </p>
    </div>
  )
}
