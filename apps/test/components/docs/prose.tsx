"use client"

import * as React from "react"

/**
 * MDX avvolge in un `<p>` qualunque testo scritto su una riga a sé, anche
 * quando è il figlio di un componente:
 *
 * ```mdx
 * <Button variant="destructive">
 *   Elimina            <-- diventa <p>Elimina</p>
 * </Button>
 * ```
 *
 * Su riga singola resta testo puro, ma pretendere che chi documenta se lo
 * ricordi è una trappola che scatta di nuovo al primo copia-incolla. E il
 * paragrafo stilato di `mdx-components.tsx` dentro un bottone porta con sé
 * `mb-4`, `text-sm` e `text-muted-foreground`: il testo va a capo, cambia scala
 * e sovrascrive il colore della variante.
 *
 * Da qui la distinzione: la prosa è tale solo nel corpo del documento. Dentro
 * un'anteprima il testo è contenuto del componente, e il `<p>` deve sparire per
 * non interferire — lasciando che sia il componente a decidere tipografia e
 * colore, che è il motivo per cui l'anteprima esiste.
 */
export const InPreviewContext = React.createContext(false)

export function useInPreview() {
  return React.useContext(InPreviewContext)
}

/** Marca il sottoalbero come "dentro un'anteprima". */
export function PreviewBoundary({ children }: { children: React.ReactNode }) {
  return (
    <InPreviewContext.Provider value={true}>
      {children}
    </InPreviewContext.Provider>
  )
}

/**
 * Il `p` della mappa MDX: paragrafo vero nel corpo del documento, contenitore
 * trasparente dentro un'anteprima.
 */
export function MdxParagraph({
  className,
  ...props
}: React.ComponentProps<"p">) {
  const inPreview = useInPreview()

  if (inPreview) {
    return <>{props.children}</>
  }

  return (
    <p
      className={className ?? "mb-4 text-sm leading-relaxed text-muted-foreground"}
      {...props}
    />
  )
}
