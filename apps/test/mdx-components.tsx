import * as React from "react"
import type { MDXComponents } from "mdx/types"
import Link from "next/link"

import { Callout, Danger, Note, Tip, Warning } from "@/components/docs/callout"
import { Code, MdxPre } from "@/components/docs/code"
import { Preview, Variant, Variants } from "@/components/docs/preview"
import { MdxParagraph } from "@/components/docs/prose"
import { cn } from "@/lib/utils"

/**
 * Stile e vocabolario condivisi da tutte le pagine .mdx.
 *
 * Oltre alla tipografia, qui dentro sono registrati i componenti di anteprima:
 * un file di documentazione può scrivere <Preview> o <Variants> senza importare
 * niente. I componenti del design system, invece, l'.mdx se li importa da sé -
 * l'import esplicito dice quale sia il modulo pubblico da usare.
 */

/**
 * Il cast in fondo è l'unico punto in cui serve: `mdx/types` descrive gli
 * elementi HTML con i tipi React 18 presenti nel monorepo (`LegacyRef`, cioè
 * ref anche come stringa), mentre l'app compila con React 19. Le props
 * coincidono ovunque tranne la firma di `ref`, che qui non usiamo: passa da
 * `unknown` per non far discutere i due `@types/react`.
 */
function styled<T extends keyof React.JSX.IntrinsicElements>(
  tag: T,
  className: string
) {
  const Styled = ({
    className: own,
    ...props
  }: React.ComponentProps<T> & { className?: string }) =>
    React.createElement(tag, { ...props, className: cn(className, own) })
  Styled.displayName = `Mdx(${tag})`
  return Styled as unknown as NonNullable<MDXComponents[T]>
}

/** I link interni passano da next/link, quelli esterni si aprono a parte. */
const Anchor = (({ href = "", ...props }: React.ComponentProps<"a">) =>
  href.toString().startsWith("/") ? (
    <Link
      href={href.toString()}
      className="underline underline-offset-4"
      {...props}
    />
  ) : (
    <a
      href={href.toString()}
      target="_blank"
      rel="noreferrer"
      className="underline underline-offset-4"
      {...props}
    />
  )) as unknown as NonNullable<MDXComponents["a"]>

const components: MDXComponents = {
  h1: styled("h1", "mt-2 mb-3 scroll-m-20 text-3xl font-medium"),
  h2: styled(
    "h2",
    "mt-12 mb-3 scroll-m-20 border-b pb-2 text-xl font-medium"
  ),
  h3: styled("h3", "mt-8 mb-2 scroll-m-20 text-base font-medium"),
  // Paragrafo vero nel corpo del documento, contenitore trasparente dentro
  // un'anteprima: vedi components/docs/prose.tsx per il perché.
  p: MdxParagraph as unknown as NonNullable<MDXComponents["p"]>,
  a: Anchor,
  ul: styled(
    "ul",
    "mb-4 ml-6 list-disc space-y-1 text-sm text-muted-foreground"
  ),
  ol: styled(
    "ol",
    "mb-4 ml-6 list-decimal space-y-1 text-sm text-muted-foreground"
  ),
  blockquote: styled(
    "blockquote",
    "mb-4 border-l-2 pl-4 text-sm text-muted-foreground italic"
  ),
  hr: styled("hr", "my-8"),
  /**
   * Lo scorrimento orizzontale sta sul contenitore, non sulla tabella.
   *
   * `display: block` su una <table> - che serviva per far funzionare
   * `overflow-x-auto`, inerte su un elemento tabellare - la toglie dal layout
   * a tabella: le colonne non vengono più calcolate insieme, la prima si
   * prende quasi tutto e le altre vanno a capo. Il wrapper scorre, la tabella
   * resta una tabella.
   *
   * `w-full` riempie la colonna di testo quando c'è spazio; `min-w-max` fa
   * vincere il contenuto quando non ce n'è, ed è ciò che dà al wrapper
   * qualcosa da scorrere invece di comprimere le celle.
   */
  table: ((props: React.ComponentProps<"table">) => (
    <div className="my-6 w-full overflow-x-auto">
      <table
        className="w-full min-w-max border-collapse text-left text-sm"
        {...props}
      />
    </div>
  )) as unknown as NonNullable<MDXComponents["table"]>,
  // Niente `w-full` sul th: lo chiederebbe a OGNI intestazione, e la prima
  // vincerebbe prendendosi tutta la larghezza. La distribuzione la fa la
  // tabella, viste tutte le colonne insieme.
  th: styled(
    "th",
    "border-b bg-muted/40 px-3 py-2 font-medium whitespace-nowrap"
  ),
  // `whitespace-nowrap` sulla prima colonna (i nomi delle prop) e sulle celle
  // di tipo: sono identificatori, spezzarli a metà li rende illeggibili.
  td: styled(
    "td",
    "border-b px-3 py-2 align-top text-muted-foreground [&:first-child]:whitespace-nowrap"
  ),
  // Solo il `code` inline: quello dentro i blocchi ``` non passa di qui, se lo
  // costruisce Shiki dentro <Code>.
  code: styled("code", "rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em]"),
  // I blocchi ``` diventano il CodeBlock di kibo-ui (evidenziazione al build,
  // pulsante copia). Vedi components/docs/code.tsx per cambiarne l'aspetto.
  pre: MdxPre as unknown as NonNullable<MDXComponents["pre"]>,
  Preview,
  Variants,
  Variant,
  // Riquadri di richiamo: <Note>, <Tip>, <Warning>, <Danger>, o <Callout tone>.
  Callout,
  Note,
  Tip,
  Warning,
  Danger,
  // Disponibile anche esplicitamente, per intestare uno snippet col nome del
  // file: <Code filename="next.config.ts" language="ts" code={`...`} />
  Code,
}

export function useMDXComponents(): MDXComponents {
  return components
}
