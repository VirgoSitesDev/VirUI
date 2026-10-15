import * as React from "react"
import {
  transformerNotationDiff,
  transformerNotationErrorLevel,
  transformerNotationFocus,
  transformerNotationHighlight,
  transformerNotationWordHighlight,
} from "@shikijs/transformers"
import { type BundledLanguage, bundledLanguages, codeToHtml } from "shiki"

import {
  CodeBlock,
  CodeBlockCopyButton,
  CodeBlockFilename,
  CodeBlockHeader,
} from "@/components/kibo-ui/code-block"
import { cn } from "@/lib/utils"

/**
 * L'unico posto in cui si decide come si vede il codice nella documentazione:
 * ci passano sia i blocchi ``` dei file .mdx (via `pre` in mdx-components.tsx)
 * sia lo snippet di <Preview code={...}>.
 *
 * Shiki gira QUI, durante il build (le pagine sono tutte statiche): l'HTML
 * arriva già colorato e il browser non scarica Shiki. Di kibo-ui restano la
 * cornice e il pulsante copia, che il JS ce l'hanno per forza.
 *
 * @review
 * `CodeBlockItem` non si usa più, e non è un dettaglio estetico: mostra i figli
 * solo se `value === activeValue`, e `activeValue` nasce da uno stato client.
 * Nel prerender statico quello stato non esiste, quindi l'item non renderizzava
 * il figlio - che essendo un Server Component async restava una promise mai
 * risolta nel payload ("$L15"), e del blocco si vedeva solo il guscio: header e
 * pulsante copia, corpo vuoto. Serviva a commutare fra più file in tab, cosa
 * che qui non facciamo mai: un blocco, un linguaggio.
 *
 * Per cambiare aspetto: `THEMES` per i colori, `CLASS_NAMES` per il resto.
 */

/** I temi Shiki, uno per modalità: il `.dark` commuta via CSS, senza JS. */
const THEMES = {
  light: "github-light",
  dark: "github-dark-default",
}

/**
 * Le classi che kibo-ui applicava tramite `CodeBlockItem`, tenute qui perché
 * l'item non è più in mezzo: normalizzano il markup di Shiki (che porta con sé
 * un `<pre>` e uno sfondo suoi) e implementano i transformer di notazione
 * (`// [!code highlight]`, `// [!code ++]`, ...).
 */
const CLASS_NAMES = cn(
  "mt-0 bg-background text-sm docs-code-body",
  "flex-1 min-h-0 overflow-auto",
  "[&_pre]:py-4",
  "[&_.shiki]:!bg-transparent",
  "[&_code]:w-full [&_code]:grid [&_code]:overflow-visible [&_code]:bg-transparent",
  "[&_.line]:px-4 [&_.line]:w-full [&_.line]:relative",
  // Una riga vuota è uno <span class="line"> senza figli: dentro il grid del
  // <code> avrebbe altezza 0 e le righe vuote sparirebbero, incollando fra loro
  // blocchi che nel sorgente sono separati. `min-h` glielo impedisce.
  "[&_.line]:min-h-[1lh]",
  // Tema scuro: Shiki emette entrambi i temi come variabili CSS sullo stesso
  // markup, qui si sceglie quale far vincere.
  "dark:[&_.shiki]:!text-[var(--shiki-dark)]",
  "dark:[&_.shiki]:![font-style:var(--shiki-dark-font-style)]",
  "dark:[&_.shiki]:![font-weight:var(--shiki-dark-font-weight)]",
  "dark:[&_.shiki]:![text-decoration:var(--shiki-dark-text-decoration)]",
  "dark:[&_.shiki_span]:!text-[var(--shiki-dark)]",
  "dark:[&_.shiki_span]:![font-style:var(--shiki-dark-font-style)]",
  "dark:[&_.shiki_span]:![font-weight:var(--shiki-dark-font-weight)]",
  "dark:[&_.shiki_span]:![text-decoration:var(--shiki-dark-text-decoration)]",
  // Notazioni: righe evidenziate, diff, focus, parole.
  "[&_.line.highlighted]:bg-blue-50 dark:[&_.line.highlighted]:!bg-blue-500/10",
  "[&_.line.highlighted]:after:absolute [&_.line.highlighted]:after:inset-y-0 [&_.line.highlighted]:after:left-0 [&_.line.highlighted]:after:w-0.5 [&_.line.highlighted]:after:bg-blue-500",
  "[&_.line.diff]:after:absolute [&_.line.diff]:after:inset-y-0 [&_.line.diff]:after:left-0 [&_.line.diff]:after:w-0.5",
  "[&_.line.diff.add]:bg-emerald-50 [&_.line.diff.add]:after:bg-emerald-500 dark:[&_.line.diff.add]:!bg-emerald-500/10",
  "[&_.line.diff.remove]:bg-rose-50 [&_.line.diff.remove]:after:bg-rose-500 dark:[&_.line.diff.remove]:!bg-rose-500/10",
  "[&_code:has(.focused)_.line]:blur-[2px] [&_code:has(.focused)_.line.focused]:blur-none",
  "[&_.highlighted-word]:bg-blue-50 dark:[&_.highlighted-word]:!bg-blue-500/10"
)

/**
 * Nomi che si scrivono dopo i backtick ma che Shiki chiama in un altro modo.
 * Senza questa mappa ```env finiva sul fallback, spento.
 */
const ALIASES: Record<string, string> = {
  env: "dotenv",
  npmrc: "ini",
  conf: "ini",
  text: "plaintext",
  txt: "plaintext",
  "": "plaintext",
}

/**
 * Il nome del linguaggio arriva da una stringa scritta a mano, e `codeToHtml`
 * solleva se non la conosce. Il controllo è contro `bundledLanguages` di Shiki
 * - i 346 id e alias veri, non una lista da tenere aggiornata a mano - più
 * `plaintext`, che è uno special language e in quell'elenco non compare.
 */
function toLanguage(input?: string): BundledLanguage {
  const requested = (input ?? "").toLowerCase().trim()
  const language = ALIASES[requested] ?? requested

  if (language === "plaintext") return language as BundledLanguage

  return (
    language in bundledLanguages ? language : "plaintext"
  ) as BundledLanguage
}

export function Code({
  code,
  language,
  filename,
  className,
}: {
  /** Assente o vuoto: non si disegna niente, così `<Preview>` senza snippet
      può passarlo dritto senza doverlo prima verificare. */
  code?: string
  /** Il nome dopo i backtick (`tsx`, `bash`, `env`, ...); default: plaintext. */
  language?: string
  /** Se c'è, intesta il blocco col nome del file e la sua icona. */
  filename?: string
  className?: string
}) {
  if (!code) return null

  const lang = toLanguage(language)

  return (
    <CodeBlock
      className={cn("flex flex-col", className ?? "my-4")}
      data={[{ language: lang, filename: filename ?? "", code }]}
      defaultValue={lang}
    >
      <CodeBlockHeader className="shrink-0">
        <CodeBlockFilename className="grow" value={lang}>
          {filename ?? lang}
        </CodeBlockFilename>
        <CodeBlockCopyButton className="ml-auto" />
      </CodeBlockHeader>
      <Highlighted code={code} language={lang} />
    </CodeBlock>
  )
}

/**
 * L'evidenziazione vera. E' un Server Component async ma stavolta figlio
 * diretto di `CodeBlock`, non di un componente client che decide se
 * renderizzarlo: la promise viene risolta durante il prerender e nell'HTML
 * finisce il markup già colorato.
 */
export async function Highlighted({
  code,
  language,
}: {
  code: string
  language: BundledLanguage
}) {
  const html = await codeToHtml(code, {
    lang: language,
    themes: THEMES,
    transformers: [
      transformerNotationDiff({ matchAlgorithm: "v3" }),
      transformerNotationHighlight({ matchAlgorithm: "v3" }),
      transformerNotationWordHighlight({ matchAlgorithm: "v3" }),
      transformerNotationFocus({ matchAlgorithm: "v3" }),
      transformerNotationErrorLevel({ matchAlgorithm: "v3" }),
    ],
  })

  return (
    <div
      className={CLASS_NAMES}
      // Il markup è generato da Shiki a partire da sorgenti che stanno nel
      // repo: nessun input di terze parti passa di qui.
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}

/**
 * L'adattatore per i blocchi ``` di MDX: il markdown li consegna come
 * <pre><code className="language-tsx">...</code></pre>, qui si estraggono
 * linguaggio e sorgente e si passa la palla a <Code>. Se la forma non è quella
 * attesa (un <pre> scritto a mano nell'.mdx) si lascia passare com'è.
 */
export function MdxPre({ children, ...props }: React.ComponentProps<"pre">) {
  const child = React.isValidElement<{ className?: string; children?: string }>(
    children
  )
    ? children
    : null

  if (!child || typeof child.props.children !== "string") {
    return <pre {...props}>{children}</pre>
  }

  return (
    <Code
      code={child.props.children.replace(/\n$/, "")}
      language={child.props.className?.replace(/^language-/, "")}
    />
  )
}
