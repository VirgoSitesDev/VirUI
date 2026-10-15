import * as React from "react"

import { Highlighted } from "@/components/docs/code"
import { PreviewBoundary } from "@/components/docs/prose"
import {
  REPLAY_PERIOD_MS,
  ReplayBeat,
  ReplayableStage,
  ReplayButton,
  ReplayScope,
} from "@/components/docs/replay"
import {
  CodeBlock,
  CodeBlockCopyButton,
  CodeBlockFilename,
} from "@/components/kibo-ui/code-block"
import { cn } from "@/lib/utils"
import {
  SandboxCodeEditor,
  SandboxConsole,
  SandboxLayout,
  SandboxPreview,
  SandboxProvider,
  SandboxTabs,
  SandboxTabsContent,
  SandboxTabsList,
  SandboxTabsTrigger,
} from "@/components/kibo-ui/sandbox";
import { AppWindowIcon, CodeIcon, TerminalIcon } from "lucide-react";

/**
 * I mattoni che le pagine .mdx usano per mostrare un componente "dal vivo".
 * Sono Server Component: dentro ci si può mettere qualunque componente del
 * design system, anche client, e nessuno dei tre spedisce JS al browser.
 *
 * Sono registrati globalmente in `mdx-components.tsx`, quindi nell'.mdx si
 * usano senza importarli.
 */

/**
 * Una tela su cui il componente è renderizzato davvero. Con `code` compare
 * sotto lo snippet corrispondente, in un `<details>`: niente stato, niente
 * client component solo per aprire e chiudere.
 */
export function Preview({
  children,
  code,
  className,
  showReplay = false,
  replayOnHover = false,
}: {
  children: React.ReactNode
  code?: string
  className?: string
  /**
   * Aggiunge un tasto replay a destra nell'header. Serve per i componenti che
   * si vedono solo mentre si muovono (animazioni e simili): senza, l'anteprima
   * mostra il risultato finale e l'animazione si è già persa al primo render.
   */
  showReplay?: boolean
  /**
   * Rianima al passaggio del puntatore. Si combina con `showReplay`, che resta
   * il modo di rivedere l'animazione da touch e da tastiera.
   */
  replayOnHover?: boolean
}) {
  // Lo scope serve sia al tasto sia all'hover: basta uno dei due.
  const replayable = showReplay || replayOnHover

  // ReplayScope avvolge tutto il riquadro perché il tasto (nell'header) e la
  // tela (nel corpo) devono vedere lo stesso stato.
  // Il CodeBlock avvolge tutti i tab e fa solo da provider di contesto
  // (`display: contents`, nessun riquadro): così etichetta `tsx` e copia
  // vivono nella stessa riga di Preview/Code, in fondo a destra, e leggono
  // lo stesso `code` del tab. Sempre visibili, in entrambi i tab.
  const frame = (
    <SandboxProvider className="mb-6">
      <SandboxLayout>
        <CodeBlock
          className="contents"
          data={[{ language: "tsx", filename: "", code: code ?? "" }]}
          defaultValue="tsx"
        >
          <SandboxTabs defaultValue="preview">
            <SandboxTabsList>
              <SandboxTabsTrigger value="preview">
                <AppWindowIcon size={14} />
                Preview
              </SandboxTabsTrigger>
              <SandboxTabsTrigger value="code">
                <CodeIcon size={14} />
                Code
              </SandboxTabsTrigger>
              {showReplay ? <ReplayButton /> : null}
              <div className="docs-code-actions">
                <CodeBlockFilename
                  className="bg-transparent px-2 py-1"
                  value="tsx"
                >
                  tsx
                </CodeBlockFilename>
                <CodeBlockCopyButton />
              </div>
            </SandboxTabsList>
            <SandboxTabsContent value="code" className="docs-code-tab">
              {code ? (
                <Highlighted code={code} language="tsx" />
              ) : null}
            </SandboxTabsContent>
          <SandboxTabsContent value="preview">
            {/*
              `data-preview-stage` anche senza replay: delimita il perimetro di
              un'anteprima. La regola in app/globals.css ci guarda sopra per
              almeno due motivi: come base di scoping dei demo che si
              riavvolgono, e come confine per la tela - senza, un replay
              potrebbe toccare ciò che sta fuori. Con lo scope attivo il
              marcatore c'è già, ma ripeterlo non cambia nulla.
            */}
            <div
              data-preview-stage=""
              className={cn("h-full flex flex-row items-center justify-center", className)}
            >
              <PreviewBoundary>
                {replayable ? (
                  <ReplayableStage>{children}</ReplayableStage>
                ) : (
                  children
                )}
              </PreviewBoundary>
            </div>
          </SandboxTabsContent>
          </SandboxTabs>
        </CodeBlock>
      </SandboxLayout>
    </SandboxProvider>
  )

  return replayable ? (
    <ReplayScope replayOnHover={replayOnHover}>{frame}</ReplayScope>
  ) : (
    frame
  )
}

/**
 * La griglia delle varianti: una cella per forma del componente, con
 * l'etichetta sotto. `columns` si adatta a mano quando le celle sono larghe
 * (es. una card) invece che piccole come un bottone.
 */
export function Variants({
  children,
  columns = 3,
  className,
  autoReplay = 0,
}: {
  children: React.ReactNode
  columns?: 1 | 2 | 3 | 4
  className?: string
/**
   * Pausa in millisecondi fra un giro e il successivo; `0` (default) = nessun
   * loop. Messo qui invece che su ogni cella, tutte le celle si rianimano sullo
   * STESSO battito: un timer per cella non le terrebbe allineate, perché
   * ognuna partirebbe con un piccolo scarto e deriverebbe per conto suo,
   * lasciando la griglia sfilacciata dopo qualche giro.
   */
  autoReplay?: number
}) {
  const grid = {
    1: "grid-cols-1",
    2: "grid-cols-1 sm:grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
    4: "grid-cols-2 lg:grid-cols-4",
  }[columns]

  const gridElement = (
    <div
      className={cn(
        "not-prose my-6 grid gap-px overflow-hidden rounded-xl border bg-border",
        grid,
        className
      )}
    >
      {children}
    </div>
  )

  // Il periodo somma la durata dell'animazione alla pausa richiesta: `autoReplay`
  // è il respiro FRA un giro e l'altro, non il periodo totale.
  return autoReplay ? (
    <ReplayBeat interval={REPLAY_PERIOD_MS + autoReplay}>
      {gridElement}
    </ReplayBeat>
  ) : (
    gridElement
  )
}

/** Una cella di `Variants`: il componente sopra, il nome della forma sotto. */
export function Variant({
  label,
  children,
  className,
  replayOnHover = false,
  autoReplay = 0,
}: {
  label: string
  children: React.ReactNode
  className?: string
  /**
   * Rianima al passaggio del puntatore. Il puntatore è uno solo, quindi non
   * fa mai partire due animazioni insieme (vedi ReplayScope).
   */
  replayOnHover?: boolean
  /**
   * Pausa in millisecondi fra un giro e il successivo, per questa cella sola;
   * `0` (default) = nessun loop.
   *
   * Per sincronizzare un'intera griglia si passa `autoReplay` a `<Variants>`
   * invece che qui: un timer per cella non le terrebbe allineate.
   */
  autoReplay?: number
}) {
  /**
   * Lo scope si monta sempre: costa un contesto e nulla più, e non può essere
   * condizionato al battito perché quello si legge solo lato client - mentre
   * questo è un Server Component (ci passa `Code`, che evidenzia al build).
   * E' `ReplayScope`, già client, a decidere se c'è davvero qualcosa da fare.
   */

  return (
    <div
      className={cn(
        "flex min-h-32 flex-col items-center justify-center gap-4 bg-background p-4",
        className
      )}
    >
      <ReplayScope autoReplay={autoReplay} replayOnHover={replayOnHover}>
        {/*
          `w-full` e non solo `flex-1`: il genitore e una colonna con
          `items-center`, quindi senza una larghezza esplicita questo div
          sarebbe largo quanto il contenuto (shrink-to-fit) e i figli con
          `w-full` - come il Carousel, che misura il contenitore per
          calcolare le celle - collasserebbero sul min-content.
        */}
        <div className="flex w-full flex-1 flex-wrap items-center justify-center gap-3">
          <PreviewBoundary>
            <ReplayableStage>{children}</ReplayableStage>
          </PreviewBoundary>
        </div>
      </ReplayScope>
      <span className="font-mono text-[11px] text-muted-foreground">
        {label}
      </span>
    </div>
  )
}
